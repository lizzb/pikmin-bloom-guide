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
ICON_HOST = 'https://pikmin.wiki.gallery/images/'
# Pikipedia's location icons (black on transparent, 64 x 64; the host allows any origin, so the
# page paints them with a CSS mask). Addresses from the MediaWiki API, 2026-12-11:
# api.php?action=query&prop=imageinfo&iiprop=url&titles=File:<name> icon.png. Every event
# category, and the "Event decor" divider, use the Special icon.
ICONS = {
    "Airport": '8/81/Airport_icon.png',
    "Appliances Store": '6/67/Appliances_Store_icon.png',
    "Art Gallery": 'd/de/Art_Gallery_icon.png',
    "Bakery": 'a/ac/Bakery_icon.png',
    "Beach": '5/55/Beach_icon.png',
    "Bridge": '4/4e/Bridge_icon.png',
    "Burger Place": '8/83/Burger_Place_icon.png',
    "Bus Stop": '8/8e/Bus_Stop_icon.png',
    "Café": '5/59/Caf%C3%A9_icon.png',
    "Clothes Store": '2/2e/Clothes_Store_icon.png',
    "Corner Store": '1/15/Mini-mart_icon.png',
    "Curry Restaurant": 'd/d3/Curry_Restaurant_icon.png',
    "DIY Store": 'a/ac/DIY_Store_icon.png',
    "Forest": '2/20/Forest_icon.png',
    "Hair Salon": 'b/b7/Hair_Salon_icon.png',
    "Hotel": '2/2d/Hotel_icon.png',
    "Italian Restaurant": 'd/d5/Italian_Restaurant_icon.png',
    "Korean Restaurant": '6/60/Korean_Restaurant_icon.png',
    "Laundromats & Dry Cleaners": '3/35/Laundry_icon.png',
    "Library & Bookstore": '1/1f/Library_icon.png',
    "Makeup Store": '5/50/Makeup_icon.png',
    "Mexican Restaurant": '8/80/Mexican_Restaurant_icon.png',
    "Mountain": '1/19/Mountain_icon.png',
    "Movie Theater": '9/9d/Movie_Theater_icon.png',
    "Park": '0/0d/Park_icon.png',
    "Pharmacy": '7/79/Pharmacy_icon.png',
    "Post Office": '7/7e/Post_Office_icon.png',
    "Rainy Day": '7/7f/Rainy_Day_icon.png',
    "Ramen Restaurant": '3/3d/Ramen_Restaurant_icon.png',
    "Restaurant": '1/13/Restaurant_icon.png',
    "Roadside": '2/25/Roadside_icon.png',
    "Shrine & Temple": '3/3d/Shrine_icon.png',
    "Snowy Day": 'c/ca/Snowy_Day_icon.png',
    "Stadium": 'c/cc/Stadium_icon.png',
    "Station": '9/9a/Station_icon.png',
    "Stationery Store": '8/8d/Stationery_Store_icon.png',
    "Supermarket": '6/61/Supermarket_icon.png',
    "Sushi Restaurant": '7/77/Sushi_Restaurant_icon.png',
    "Sweet Shop": '3/37/Sweetshop_icon.png',
    "Theme Park": '9/90/ThemePark_icon.png',
    "University & College": '6/64/University_icon.png',
    "Waterside": '3/3e/Waterside_icon.png',
    "Zoo": '5/5e/Zoo_icon.png',
}
SPECIAL_ICON = '0/01/Special_icon.png'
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
        if key not in groups:
            icon = SPECIAL_ICON if event else ICONS.get(loc)
            if not icon:
                sys.exit(f'no icon for {loc}: add it to ICONS')
            groups[key] = {'id': key, 'name': 'Events' if event else loc, 'icon': icon, 'sets': {}}
        group = groups[key]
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
    data = {'img': IMG, 'icons': ICON_HOST, 'next': next_n, 'groups': [{**g, 'sets': list(g['sets'].values())} for g in groups.values()]}
    # One set per line keeps diffs readable.
    out = ['{"img": ' + json.dumps(IMG) + ', "icons": ' + json.dumps(ICON_HOST) + f', "next": {next_n}, "groups": [']
    for gi, g in enumerate(data['groups']):
        avail = f', "avail": {json.dumps(g["avail"], ensure_ascii=False)}' if 'avail' in g else ''
        out.append(f' {{"id": {json.dumps(g["id"])}, "name": {json.dumps(g["name"], ensure_ascii=False)}, '
                   f'"icon": {json.dumps(g["icon"])}{avail}, "sets": [')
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
