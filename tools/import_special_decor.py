"""Fill the "available" column of tools/decor-checklist.csv from Pikipedia's Special Decor Pikmin page.

    python3 tools/import_special_decor.py              # fetches the page once
    python3 tools/import_special_decor.py page.txt     # or reads a saved copy of ?action=raw
    python3 tools/import_decor_checklist.py            # then rebuild the data file

Each event category (an event row's "place", named as the wiki heading names it) gets one
line per time it was offered, lines separated by " / ", kept on the category's first row:

    <event name> [<Mon YYYY>] · <seedling kind and source> · <colors, when only some>

The bracket is added when the event name has no month in it. An offer with no event name
uses its dates as the title; a "Permanently available" bullet becomes "Permanent: ...".

A category the script cannot read keeps whatever its row already holds (fill those by
hand from the page) and is printed, as are categories found on only one side.
"""
import csv
import pathlib
import re
import sys
import urllib.request

URL = 'https://www.pikminwiki.com/Special_Decor_Pikmin?action=raw'
CSV = pathlib.Path(__file__).resolve().parent / 'decor-checklist.csv'
COLOURS = ['Red', 'Yellow', 'Blue', 'Purple', 'White', 'Winged', 'Rock', 'Ice']
MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August',
          'September', 'October', 'November', 'December']
SEP = ' / '


def read_page(arg):
    if arg and not arg.startswith('http'):
        return pathlib.Path(arg).read_text(encoding='utf-8')
    req = urllib.request.Request(arg or URL, headers={'User-Agent': 'decor-checklist-import'})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode('utf-8')


def clean(s):
    """Wiki markup -> plain text."""
    s = re.sub(r'\{\{date\|(\d+)\|(\w+)(?:\|(\d{4}))?\}\}', lambda m: ' '.join(filter(None, m.groups())), s)
    s = re.sub(r'\{\{cite web[^{}]*\}\}', '', s)
    s = re.sub(r'\{\{icon\|[^{}]*\}\}\s*', '', s)
    s = re.sub(r'\{\{w\|(?:[^{}|]*\|)?([^{}|]*)\}\}', r'\1', s)
    s = s.replace('{{p4}}', 'Pikmin 4').replace('{{pb}}', 'Pikmin Bloom')
    s = re.sub(r'\{\{[^{}]*\}\}', '', s)
    s = re.sub(r'\[\[(?:[^\]|]*\|)?([^\]|]*)\]\]', r'\1', s)
    s = re.sub(r'\[https?://\S+ ([^\]]*)\]', r'\1', s)
    s = s.replace("'''", '').replace("''", '').replace('&ndash;', '–')
    return re.sub(r'\s+', ' ', s).strip()


def sections(text):
    """[(level, heading, parent level-2 heading, body)]"""
    out, parent = [], ''
    parts = re.split(r'^(=+)\s*(.*?)\s*=+\s*$', text, flags=re.M)
    for i in range(1, len(parts), 3):
        level, head, body = len(parts[i]), parts[i + 1], parts[i + 2]
        if level == 2:
            parent = head
        out.append((level, head, parent, body))
    return out


def design_labels(body):
    """File number -> design label, from the "Decor Pikmin design(s)" table's row headers."""
    table = body[body.index("'''Decor Pikmin design"):]
    labels, label, row = {}, '', 0
    for line in table.splitlines():
        if line.startswith('|-'):
            row += 1
        h = re.match(r'!.*\|\s*([^|]+?)\s*$', line)
        if h and h.group(1) not in COLOURS:
            label = labels[h.group(1)] = h.group(1)  # also kept by name, for designs named in a bullet
        f = re.search(r'File:Decor (\w+) .*?(?: (\d+))?\.png', line)
        if f:
            n = int(f.group(2) or 0)
            labels.setdefault(n, label or f'Card {n}' if n else label)
    return labels


def month_span(text):
    """'From 1 September to 30 September 2026' -> ('Sep 2026', 'Sep 2026')."""
    m = re.search(r'(From|Since) (\d+) (\w+)(?: (\d{4}))?(?: to (\d+) (\w+) (\d{4}))?', text)
    if not m:
        return None
    _, _, m1, y1, _, m2, y2 = m.groups()
    if not y1:
        y1 = y2 if MONTHS.index(m1) <= MONTHS.index(m2) else str(int(y2) - 1)
    a, b = (m1[:3], y1), ((m2[:3], y2) if m2 else None)
    if not b or a == b:
        return f'{a[0]} {a[1]}'
    if a[1] == b[1]:
        return f'{a[0]}–{b[0]} {b[1]}'
    return f'{a[0]} {a[1]}–{b[0]} {b[1]}'


def source(part):
    p = re.sub(r'^(?:and )?(?:from |by |through the completion of )', '', part.strip(' ,.'))
    p = re.sub(r'^a set of limited time missions? to collect (.+)$', r'limited-time missions (\1)', p)
    p = re.sub(r'^(?:a set|two sets) of limited time missions?$', 'limited-time missions', p)
    p = re.sub(r"^limited time missions that could be unlocked through the purchase of matching (.+?) for the player's Mii$",
               r'limited-time missions (with Mii \1)', p)
    p = re.sub(r'^(?:clearing|completing) ', '', p)
    p = re.sub(r'^an? ', '', p)
    if 'opening the game' in p:
        return 'opening the game'
    if 'Nintendo Account' in p:
        return 'linking a Nintendo Account'
    p = re.sub(r'^visiting the event venue and interacting with a set amount of Special Spots$',
               'Special Spots at the event venue', p)
    return p


def how(text):
    """'They could be obtained from X, which could be earned from A, from B, and from C.'
    -> 'X from A, B, C'."""
    m = re.search(r'(?:could|can) be obtained from (.*?)\.(?: (.*))?$', text)
    if not m:
        return ''
    first, rest = m.group(1), m.group(2) or ''
    first = re.sub(r' marked with the Special Decor icon', '', first)
    m2 = re.search(r', which (?:could|can) be earned (.*)$', first)
    seeds = re.sub(r'^an? ', '', first.split(', which')[0])
    if ', which were discovered while walking' in first:
        return f'{seeds} found while walking'
    if m2:
        parts = [source(p) for p in re.split(r',? (?:and )?(?=from |by )', m2.group(1)) if p.strip(' ,')]
        if 'Pikmin 4' in m2.group(1):
            parts = ['linking Pikmin 4']
        joiner = ' for ' if parts == ['opening the game'] else ' from '
        return seeds + joiner + ', '.join(parts)
    # Seedlings explained in the following sentences.
    bits = []
    if re.search(r'Huge Seedlings,? (?:marked [^,]*, )?were discovered while walking', rest):
        bits.append('Huge Seedlings found while walking')
    for who, where, seed, src in re.findall(
            r'(?:For players (outside of|in) ([^,]+), )?(\w+ Seedlings?) could (?:instead )?(?:only )?be earned '
            r'((?:from|by|through the completion of) [^.]+)', rest):
        where_note = f' ({"outside " if who == "outside of" else "in "}{where})' if who else ''
        bits.append(f'{seed} from ' + ', '.join(source(p) for p in re.split(r',? (?:and )?(?=from |by )', src)
                                                if p.strip(' ,')) + where_note)
    return '; '.join(bits)


def colours(text, gallery, labels):
    """Colors (or designs) offered, when the bullet names only some; '' when all."""
    if gallery:
        by = {}
        for colour, n in sorted(gallery, key=lambda g: g[1]):
            by.setdefault(colour, []).append(labels.get(n, f'{n}'))
        return ', '.join(f'{c} ({", ".join(d)})' if any(d) else c
                         for c in COLOURS if c in by for d in [by[c]])
    if re.search(r'all (?:other )?types', text):
        return ''
    sets = re.findall(r'((?:(?:Red|Yellow|Blue|Purple|White|Winged|Rock|Ice)(?:,? and |, )?)+) Pikmin from the "(\w+)" set', text)
    if sets:
        return '; '.join(f'{", ".join(re.findall(r"[A-Z]\w+", cs))} ({name})' for cs, name in sets)
    offered = text.split(' They ')[0]
    designs = [d for d in re.findall(r'"([^"]+)"', offered) if d in labels.values()]
    if designs and 'these Decor Pikmin were available' not in offered:
        return ', '.join(designs)
    m = re.search(r'((?:(?:Red|Yellow|Blue|Purple|White|Winged|Rock|Ice)(?:,? and |, )?)+) Pikmin with this decor', text)
    return ', '.join(re.findall(r'[A-Z]\w+', m.group(1))) if m else ''


def offers(body):
    """Bullets of one category: [(permanent, cleaned text, gallery [(colour, n)])]."""
    out, perm, gal = [], False, None
    for line in body.split("'''Decor Pikmin design")[0].splitlines():
        if line.startswith("'''Permanently available"):
            perm = True
        elif line.startswith("'''Available from events"):
            perm = False
        elif line.startswith('* '):
            out.append([perm, clean(line[2:]), []])
        elif out and '<gallery>' in line:
            gal = out[-1][2]
        elif '</gallery>' in line:
            gal = None
        elif gal is not None:
            f = re.match(r'Decor (\w+) .*?(?: (\d+))?\.png', line)
            if f:
                gal.append((f.group(1), int(f.group(2) or 0)))
    return out


def line_for(perm, text, gallery, labels):
    span = month_span(text)
    what = how(text)
    if not what or 'could be obtained' in what or 'Decor Pikmin' in what or (not span and not perm):
        return None
    cols = colours(text, gallery, labels)
    if perm:
        head = 'Permanent:' + (f' since {span}' if span else '')
        return ' · '.join(filter(None, [head, what, cols])).replace(': · ', ': ')
    m = re.search(r'during (?:the )?(.+?(?:Event|Campaign))[,.]', text)
    title = m.group(1) if m else ''
    if title and not any(mo in title for mo in MONTHS):
        title += f' [{span}]'
    return ' · '.join(filter(None, [title or span, what, cols]))


def categories(text):
    """{category name: (lines, problems)}"""
    found = {}
    for level, head, parent, body in sections(text):
        if "'''Decor Pikmin design" not in body:
            continue
        name = parent if head.endswith('Decor Pikmin availability') else head
        labels = design_labels(body)
        lines, problems = [], []
        for perm, t, gallery in offers(body):
            ln = line_for(perm, t, gallery, labels)
            if ln:
                lines.append(ln)
            else:
                problems.append(t[:90])
        if not lines:
            problems.append('no availability bullets')
        found[name] = (lines, problems)
    return found


def main():
    page = read_page(sys.argv[1] if len(sys.argv) > 1 else '')
    found = categories(page)
    with open(CSV, encoding='utf-8-sig', newline='') as f:
        reader = csv.DictReader(f)
        fields, rows = reader.fieldnames, list(reader)
    if 'available' not in fields:
        fields.append('available')
    event_rows = [r for r in rows if r['id'].startswith('events/')]
    kept = {}
    for r in event_rows:
        if r.get('available'):
            kept.setdefault(r['place'], r['available'])
        r['available'] = ''
    done, seen = set(), []
    for r in event_rows:
        cat = r['place']
        if cat in done:
            continue
        done.add(cat)
        seen.append(cat)
        lines, problems = found.get(cat, ([], ['not on the wiki page']))
        if problems:
            print(f'could not read: {cat}: ' + ' | '.join(problems) +
                  (' (kept what the CSV had)' if kept.get(cat) else ' (nothing kept; fill by hand)'))
        r['available'] = SEP.join(lines) if lines and not problems else kept.get(cat, SEP.join(lines))
    for cat in found:
        if cat not in done:
            print(f'on the wiki but not in the checklist: {cat}')
    with open(CSV, 'w', encoding='utf-8', newline='') as f:
        w = csv.DictWriter(f, fieldnames=fields, lineterminator='\n')
        w.writeheader()
        w.writerows(rows)
    print(f'{len(seen)} event categories, {sum(1 for c in seen if found.get(c, [0, 1])[1] == [])} read from the page')


if __name__ == '__main__':
    main()
