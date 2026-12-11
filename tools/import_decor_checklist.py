"""Turn tools/decor-checklist.csv into tools/decor-checklist-data.json.

    python3 tools/import_decor_checklist.py

The CSV is the list itself (one row per Pikmin); edit it, then run this. It never holds
anyone's ticks. Event decor rows have an id starting "events/", their in-game category in
"place" (named as Pikipedia's Special Decor Pikmin page heads it) and the design's label in
"decor" when the category has more than one design (Chess Piece: "White", "Black"). A
category's "available" lines (from tools/import_special_decor.py) sit on its first row.

Each row's "id" column (location/set/colour, lower case) is what saved ticks and checklist
links use, so names can be changed freely without losing anyone's ticks. Leave "id" empty
on a new row and it is built from the names; copy it from the data file's ids only if you
must keep one. Never edit a filled "id".

Each Pikmin also has a permanent number "n", used by the "copy my checklist" link.
Numbers already in the data file are kept, new Pikmin get the next ones, and a
removed Pikmin's number is never reused, so old links keep working.
"""
import csv
import json
import pathlib
import re
import sys
import unicodedata

SRC = pathlib.Path(__file__).resolve().parent / 'decor-checklist.csv'
OUT = pathlib.Path(__file__).resolve().parent / 'decor-checklist-data.json'
IMG = 'https://www.pikminwiki.com/images/'
COLOURS = ['red', 'yellow', 'blue', 'purple', 'white', 'winged', 'rock', 'ice']


def slug(s):
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')


def note_text(source):
    """'(2026.05) = 2026 Game Pak Event' -> '2026 Game Pak Event', one per line."""
    lines = [ln.strip() for ln in re.split(r'[\n;]', source) if ln.strip()]
    return ', '.join(ln.split(' = ', 1)[1] if ' = ' in ln else ln.strip('()') for ln in lines)


def main():
    with open(SRC, encoding='utf-8-sig', newline='') as f:
        rows = list(csv.DictReader(f))
    old = json.loads(OUT.read_text(encoding='utf-8')) if OUT.exists() else {'next': 0, 'groups': []}
    numbers = {i['id']: i['n'] for g in old['groups'] for s in g['sets'] for i in s['items'] if 'n' in i}
    next_n = old.get('next', 0)
    groups, ids = {}, set()
    for row in rows:
        loc, rare, name, special, colour, source, image, fixed_id, available = (
            (row.get(k) or '').strip()
            for k in ('place', 'rare', 'decor', 'theme', 'colour', 'dates', 'image', 'id', 'available'))
        if not loc:
            continue
        # Event decor: category in "place", design label (if any) in "decor".
        event = fixed_id.startswith('events/') or not name
        key = 'events' if event else slug(loc)
        set_key = slug(loc + ' ' + name) if event else slug(name)
        if fixed_id:
            parts = fixed_id.split('/')
            if len(parts) != 3:
                sys.exit(f'bad id: {fixed_id}')
            key = parts[0]
            if not event:
                set_key = parts[1]
        group = groups.setdefault(key, {'id': key, 'name': 'Events' if event else loc, 'sets': {}})
        if event:
            s = group['sets'].setdefault(set_key, {'name': name or loc, 'cat': loc, 'items': []})
            if available:
                group.setdefault('avail', {}).setdefault(loc, available.split(' / '))
        else:
            s = group['sets'].setdefault(set_key, {'name': re.sub(r' \(rare\)$', '', name, flags=re.I), 'items': []})
        if rare:
            s['rare'] = True
        if special:
            s.setdefault('special', special)
        if source and not s['items']:
            s['note'] = note_text(source)
        # "7" or "8" means that many Pikmin, one of each colour, not listed row by row yet.
        # No colour at all: one tick for the whole set.
        if fixed_id and colour.isdigit():
            sys.exit(f'a filled id needs one row per Pikmin: {fixed_id}')
        for c in COLOURS[:int(colour)] if colour.isdigit() else [colour]:
            item = {'id': fixed_id or f'{key}/{set_key}/{slug(c) or "any"}', 'colour': c}
            if item['id'] in ids:
                sys.exit(f'duplicate row: {item["id"]}')
            ids.add(item['id'])
            if item['id'] not in numbers:
                numbers[item['id']] = next_n
                next_n += 1
            item['n'] = numbers[item['id']]
            if image:
                if not image.startswith(IMG):
                    sys.exit(f'unexpected image host: {image}')
                item['img'] = image[len(IMG):]
            s['items'].append(item)
    for gone in sorted(set(numbers) - ids):
        print('no longer in the list:', gone)
    data = {'img': IMG, 'next': next_n, 'groups': [{**g, 'sets': list(g['sets'].values())} for g in groups.values()]}
    # One set per line keeps diffs readable.
    out = ['{"img": ' + json.dumps(IMG) + f', "next": {next_n}, "groups": [']
    for gi, g in enumerate(data['groups']):
        avail = f', "avail": {json.dumps(g["avail"], ensure_ascii=False)}' if 'avail' in g else ''
        out.append(f' {{"id": {json.dumps(g["id"])}, "name": {json.dumps(g["name"], ensure_ascii=False)}{avail}, "sets": [')
        out += ['  ' + json.dumps(s, ensure_ascii=False) + (',' if i < len(g['sets']) - 1 else '')
                for i, s in enumerate(g['sets'])]
        out.append(' ]}' + (',' if gi < len(data['groups']) - 1 else ''))
    out.append(']}')
    text = '\n'.join(out) + '\n'
    assert json.loads(text) == data
    OUT.write_text(text, encoding='utf-8')
    print(f'{len(ids)} Pikmin in {sum(len(g["sets"]) for g in data["groups"])} sets, '
          f'{len(data["groups"])} groups -> {OUT.name}')


if __name__ == '__main__':
    main()
