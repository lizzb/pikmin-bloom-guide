"""Turn the spreadsheet's "wiki gallery" tab into tools/decor-checklist-data.json.

    python3 tools/import_decor_checklist.py path/to/wiki-gallery.csv

Export the tab with File > Download > CSV. Only the list of Pikmin is read: the
"checklist" column is one person's progress, so it never goes into the data file.

Ids come from the names (location/set/colour), not the row order, so rows can be
added or moved without losing anyone's saved ticks. Renaming a location, set or
colour does change its id, and ticks saved under the old name stop showing.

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


def main(path):
    with open(path, encoding='utf-8-sig', newline='') as f:
        rows = list(csv.DictReader(f))
    old = json.loads(OUT.read_text(encoding='utf-8')) if OUT.exists() else {'next': 0, 'groups': []}
    numbers = {i['id']: i['n'] for g in old['groups'] for s in g['sets'] for i in s['items'] if 'n' in i}
    next_n = old.get('next', 0)
    groups, ids = {}, set()
    for row in rows:
        loc, rare, name, special, colour, source, image = (
            (row[k] or '').strip()
            for k in ('location/icon', 'rare', 'set', 'special', 'color', 'source', 'image'))
        if not loc:
            continue
        # Place decor has a set name; event decor has only its own name in the location column.
        event = not name
        key = 'events' if event else slug(loc)
        group = groups.setdefault(key, {'id': key, 'name': 'events' if event else loc, 'sets': {}})
        name = loc if event else name
        s = group['sets'].setdefault(slug(name), {'name': re.sub(r' \(rare\)$', '', name), 'items': []})
        if rare:
            s['rare'] = True
        if special:
            s.setdefault('special', special)
        if source and not s['items']:
            s['note'] = note_text(source)
        # "7" or "8" means that many Pikmin, one of each colour, not listed row by row yet.
        # No colour at all: one tick for the whole set.
        for c in COLOURS[:int(colour)] if colour.isdigit() else [colour]:
            item = {'id': f'{key}/{slug(name)}/{slug(c) or "any"}', 'colour': c}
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
        out.append(f' {{"id": {json.dumps(g["id"])}, "name": {json.dumps(g["name"], ensure_ascii=False)}, "sets": [')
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
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
