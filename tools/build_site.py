"""Build the GitHub Pages site into _site/.

    python3 tools/build_site.py

Pages (all relative links, so the site works under /pikmin-bloom-guide/):
    /                     index.html          written below
    /big-flower-helper/   tools/bloom-planner.html
    /planting-calculator/ tools/planting-calculator.html
    /event-challenge/     tools/event-challenge.html + tools/event-challenge-{data,days}.js
    /expedition-planner/  tools/expedition-planner.html + tools/expedition-solver.js
    /decor-checklist/     tools/decor-checklist.html + tools/decor-checklist-data.json
    /decor-map/           tools/decor-map.html (a full page: copied as is, with its own link back)
    /handbook/            guide/handbook-skeleton.md via raw/build_handbook_html.py
    /overview/            guide/overview.md via tools/build_overview_html.py

To add a page: write its HTML or build step in main(), add a card to CARDS. Every
page gets a link row to the index and the other cards at the top.

The Big Flower helper and the planting calculator share tools/bloom-engine.js and
tools/planting-setup.js through <script src="..."></script> tags (so the raw files
work when opened from tools/); inline_scripts() copies those files into each built
page, which stays a single file. The event challenge helper inlines tools/event-challenge-data.js
and tools/event-challenge-days.js the same way, and the gift expedition planner tools/expedition-solver.js.
The .github/workflows/pages.yml workflow runs this on every push to main.
"""
import datetime
import html
import json
import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / '_site'
REPO_URL = 'https://github.com/lizzb/pikmin-bloom-guide'

# In-game icons from Pikipedia's image host, as on the other pages.
ICON_BASE = 'https://pikmin.wiki.gallery/images/'

# (href, title, description, icon)
CARDS = [
    ('event-challenge/', 'Event challenge helper',
     "This month's event stages and steps: tap the one you are on to see the fewest days left and how far you can get by the month's end. Also shows past months and an estimate for the next.",
     'b/b2/Gold_Seedling_icon.png'),
    ('big-flower-helper/', 'Big Flower helper',
     'Pick a flower and color, enter your petals and nectar, and get a visit-by-visit planting guide.',
     'a/a6/Red_wood_sorrel_Big_Flower_icon.png'),
    ('planting-calculator/', 'Planting calculator',
     'How many petals and how long a walk it takes to plant a number of flowers, for your squad, speed and efficiency.',
     '7/7d/White_petals_icon.png'),
    ('expedition-planner/', 'Gift expedition planner',
     'Going on a trip? See the route a Pikmin takes to fetch its decor gift and catch up with you, and the best time to send it.',
     '7/7a/Postcard_icon.png'),
    ('decor-checklist/', 'Decor checklist',
     'Tick off every decor Pikmin you have, by place, color and rarity. Your ticks stay in your own browser.',
     'a/a7/Decor_Red_Chef_Hat.png'),
    ('decor-map/', 'Decor map',
     'Which decor categories the map data predicts within 10 km of a point, from OpenStreetMap and Foursquare, plus your own detector finds.',
     '0/0d/Detector_icon.png'),
    ('overview/', 'Notes (overview)',
     'My running notes on the game, in collapsible sections. Edited on GitHub from a phone; the page rebuilds after each save.',
     '7/7a/Postcard_icon.png'),
    ('handbook/', 'Handbook (work in progress)',
     'Searchable free-to-play notes. Every claim is tagged confirmed, probable, unconfirmed or possibly outdated.',
     '9/99/Pikmin_Bloom_app_icon.png'),
]

INDEX = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="apple-mobile-web-app-title" content="Pikmin Bloom guide">
<title>Pikmin Bloom guide</title>
<style>
:root { --bg:#f4f6f5; --fg:#17211c; --muted:#5a6a62; --card:#fff; --line:#d6ded9; --accent:#1d7a53; }
@media (prefers-color-scheme: dark) {
  :root { --bg:#111815; --fg:#e8efeb; --muted:#9bada2; --card:#1a2420; --line:#2c3a34; --accent:#5cc79a; }
}
* { box-sizing: border-box; }
body { margin:0; background:var(--bg); color:var(--fg);
  font:400 17px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif; }
main { max-width:640px; margin:0 auto;
  padding:max(28px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) 40px max(16px,env(safe-area-inset-left)); }
.eyebrow { margin:0 0 4px; font-size:13px; font-weight:600; letter-spacing:.08em; text-transform:uppercase; color:var(--accent); }
h1 { margin:0 0 8px; font-size:32px; line-height:1.15; }
.lede { margin:0 0 24px; color:var(--muted); }
.cards { display:grid; gap:12px; padding:0; margin:0; list-style:none; }
.card { display:block; padding:16px 18px; background:var(--card); border:1px solid var(--line);
  border-radius:14px; color:inherit; text-decoration:none; }
.card:active, .card:hover { border-color:var(--accent); }
.card h2 { display:flex; align-items:center; gap:10px; margin:0 0 4px; font-size:19px; line-height:1.25; }
.card h2 img { flex:0 0 36px; width:36px; height:36px; object-fit:contain; }
.card p { margin:0; font-size:15px; color:var(--muted); }
footer { margin-top:28px; font-size:13px; color:var(--muted); }
footer a { color:inherit; }
</style>
</head>
<body>
<main>
<p class="eyebrow">Free to play</p>
<h1>Pikmin Bloom guide</h1>
<p class="lede">Personal notes and tools for playing Pikmin Bloom without spending money. Unofficial: not affiliated with Niantic or Nintendo.</p>
<ul class="cards">
%(cards)s</ul>
<footer>Updated %(date)s &middot; <a href="%(repo)s">Source on GitHub</a></footer>
</main>
</body>
</html>
"""


def site_links(current):
    """Link row for the top of a page: the index, then every other card."""
    links = [('../', '&larr; Guide')]
    links += [(f'../{href}', html.escape(title.partition(' (')[0]))
              for href, title, *_ in CARDS if href != current]
    return ('<nav aria-label="Site" style="display:flex;flex-wrap:wrap;gap:0 18px;'
            'padding:0 max(16px,env(safe-area-inset-left));font:500 14px/1.2 system-ui,sans-serif">'
            + ''.join(f'<a href="{href}" style="color:inherit;opacity:.8;padding:12px 0">{text}</a>'
                      for href, text in links)
            + '</nav>\n')


def as_document(fragment, current):
    """Wrap a head-and-body fragment (no doctype) in a full document.

    current is the page's own href in CARDS, left out of its link row.

    Everything up to the first </style> is the head; the rest is the body.
    """
    if fragment.lstrip().lower().startswith('<!doctype'):
        return fragment
    head, sep, body = fragment.partition('</style>')
    if not sep:
        sys.exit('no </style> found; cannot split head from body')
    meta = ''
    if 'charset' not in head:
        meta += '<meta charset="utf-8">\n'
    if 'name="viewport"' not in head:
        meta += '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
    return ('<!doctype html>\n<html lang="en">\n<head>\n' + meta + head + sep + '\n</head>\n<body>\n'
            + site_links(current) + body + '\n</body>\n</html>\n')


def inline_scripts(page, name):
    """Replace each <script src="x.js"></script> (a file in tools/) with the file's contents."""
    def put(m):
        src = (ROOT / 'tools' / m.group(1)).read_text(encoding='utf-8')
        if re.search(r'</script|</style', src, re.I):
            sys.exit(f'{m.group(1)} contains </script or </style; it cannot be inlined into {name}')
        return '<script>\n' + src + '</script>'
    page, n = re.subn(r'<script src="([\w-]+\.js)"></script>', put, page)
    if n == 0:
        sys.exit(f'{name}: no <script src> to inline')
    return page


def write(rel, text):
    path = OUT / rel
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding='utf-8')
    print(f'wrote {rel} ({len(text.encode()):,} bytes)')


def main():
    OUT.mkdir(exist_ok=True)

    cards = ''.join(
        f'<li><a class="card" href="{html.escape(href)}"><h2><img src="{ICON_BASE}{icon}" alt="" width="36" height="36">{html.escape(title)}</h2>'
        f'<p>{html.escape(desc)}</p></a></li>\n'
        for href, title, desc, icon in CARDS)
    write('index.html', INDEX % {'cards': cards, 'repo': REPO_URL,
                                  'date': datetime.date.today().isoformat()})

    for src, href in [('bloom-planner.html', 'big-flower-helper/'),
                      ('planting-calculator.html', 'planting-calculator/'),
                      ('event-challenge.html', 'event-challenge/'),
                      ('expedition-planner.html', 'expedition-planner/')]:
        page = inline_scripts((ROOT / 'tools' / src).read_text(encoding='utf-8'), src)
        write(href + 'index.html', as_document(page, href))

    # Parsed and re-dumped so bad JSON fails the build; "<" escaped so data cannot end the script.
    data = json.loads((ROOT / 'tools/decor-checklist-data.json').read_text(encoding='utf-8'))
    page = (ROOT / 'tools/decor-checklist.html').read_text(encoding='utf-8')
    if page.count('/*DATA*/null') != 1:
        sys.exit('decor-checklist.html needs exactly one /*DATA*/null')
    write('decor-checklist/index.html', as_document(
        page.replace('/*DATA*/null', json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')),
        'decor-checklist/'))

    # A full-screen map with its own doctype and its own link back to the index, so it is copied as is.
    decor_map = (ROOT / 'tools/decor-map.html').read_text(encoding='utf-8')
    if not decor_map.lstrip().lower().startswith('<!doctype') or 'href="../"' not in decor_map:
        sys.exit('decor-map.html must be a full document with a link back to ../')
    write('decor-map/index.html', decor_map)

    handbook = OUT / '.handbook-fragment.html'
    subprocess.run([sys.executable, str(ROOT / 'raw/build_handbook_html.py'),
                    str(ROOT / 'guide/handbook-skeleton.md'), str(handbook)], check=True)
    write('handbook/index.html', as_document(handbook.read_text(encoding='utf-8'), 'handbook/'))
    handbook.unlink()

    sys.path.insert(0, str(ROOT / 'tools'))
    import build_overview_html
    try:
        notes = build_overview_html.convert(
            (ROOT / 'guide/overview.md').read_text(encoding='utf-8'), title='Pikmin Bloom notes',
            updated=datetime.date.today().isoformat(),
            edit_url=REPO_URL + '/edit/main/guide/overview.md')
    except Exception as e:  # a bad note must never block the deploy of everything else
        print(f'overview.md could not be rendered: {e!r}', file=sys.stderr)
        notes = ('<style>body{font:16px system-ui;padding:16px}</style>'
                 '<p>The notes page could not be built. <a href="%s/edit/main/guide/overview.md">Edit on GitHub</a></p>' % REPO_URL)
    write('overview/index.html', as_document(notes, 'overview/'))

    write('.nojekyll', '')


if __name__ == '__main__':
    main()
