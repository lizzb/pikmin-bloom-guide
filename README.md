# Pikmin Bloom Guide

Personal notes and guides for Pikmin Bloom, kept as plain Markdown.

**Live site:** https://lizzb.github.io/pikmin-bloom-guide/ (index, [Big Flower helper](https://lizzb.github.io/pikmin-bloom-guide/big-flower-helper/), [decor checklist](https://lizzb.github.io/pikmin-bloom-guide/decor-checklist/), [handbook](https://lizzb.github.io/pikmin-bloom-guide/handbook/)). Unofficial; not affiliated with Niantic or Nintendo.

## Contents

- [Handbook skeleton](guide/handbook-skeleton.md) — restructure of overview.md with confidence tags (✅ confirmed / 🟡 probable / ❓ unconfirmed / 🕰️ outdated); §1 covers storage and what to release
- [Raw notes](guide/overview.md) — the working notes the handbook is drawn from

## Big Flower bloom planner

[tools/bloom-planner.html](tools/bloom-planner.html) is a single-file, phone-friendly page. Pick a flower and colour, enter your petals and nectar, and it writes a short planting guide from the Pikipedia blooming flowchart, with sliders to fine-tune the mix. The guide includes a schedule of visits: which squad size to use, which petals to select, how long to stay, and when to wait 5 minutes because the circle has run out of fresh ground. An optional picture shows the ground your squad covers. Units switch between metric and imperial, entries are saved in the browser between visits, and nectar and petal pictures are linked from the Pikmin wiki's image host. Open it in a browser, or serve it with `python3 -m http.server --directory tools`. Logic tests: `node tools/test_bloom_engine.js`.

## Decor checklist

[tools/decor-checklist.html](tools/decor-checklist.html) is a tap-to-tick list of every decor Pikmin, grouped by place, with filters for missing, colour, rare and event decor. Ticks are saved in each visitor's own browser; none are stored in this repo. The list itself is [tools/decor-checklist-data.json](tools/decor-checklist-data.json), made from the spreadsheet's "wiki gallery" tab: download the tab as CSV and run `python3 tools/import_decor_checklist.py <file.csv>`. Event rows with no colour in the spreadsheet get one tick for the whole set. Pictures are linked from the Pikmin wiki's image host.

## Publishing

Everything on the site is built from this repo by `tools/build_site.py` and deployed by `.github/workflows/pages.yml` on every push to `main`. Edit the source, commit, push; the site updates in about a minute.

| Site page | Source |
| --- | --- |
| `/` (index) | written in `tools/build_site.py` (add a card to `CARDS` for a new page) |
| `/big-flower-helper/` | `tools/bloom-planner.html` |
| `/decor-checklist/` | `tools/decor-checklist.html` and `tools/decor-checklist-data.json` |
| `/handbook/` | `guide/handbook-skeleton.md`, rendered by `raw/build_handbook_html.py` |

Preview locally: `python3 tools/build_site.py && python3 -m http.server --directory _site`. The handbook header (title, key-number tiles, tag legend, section index) is written in `raw/build_handbook_html.py`; the sections come from the Markdown, and its confidence tags and source letters become the page's pills and Highlight filter.

## Conventions

- Each guide notes its sources and which claims are community opinion versus official.
- Discord and Reddit advice is marked "to verify" until someone has read those threads directly.
