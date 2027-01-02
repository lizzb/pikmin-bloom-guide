# Pikmin Bloom Guide

Personal notes and guides for Pikmin Bloom, kept as plain Markdown.

**Live site:** https://lizzb.github.io/pikmin-bloom-guide/ (index, [Big Flower helper](https://lizzb.github.io/pikmin-bloom-guide/big-flower-helper/), [planting calculator](https://lizzb.github.io/pikmin-bloom-guide/planting-calculator/), [gift expedition planner](https://lizzb.github.io/pikmin-bloom-guide/expedition-planner/), [decor checklist](https://lizzb.github.io/pikmin-bloom-guide/decor-checklist/), [decor map](https://lizzb.github.io/pikmin-bloom-guide/decor-map/), [handbook](https://lizzb.github.io/pikmin-bloom-guide/handbook/)). Unofficial; not affiliated with Niantic or Nintendo.

## Contents

- [Handbook skeleton](guide/handbook-skeleton.md) — restructure of overview.md with confidence tags (✅ confirmed / 🟡 probable / ❓ unconfirmed / 🕰️ outdated); §1 covers storage and what to release
- [Raw notes](guide/overview.md) — the working notes the handbook is drawn from

## Big Flower bloom planner

[tools/bloom-planner.html](tools/bloom-planner.html) is a phone-friendly page. Pick a flower and color, enter your petals and nectar, and it writes a short planting guide from the Pikipedia blooming flowchart, with sliders to fine-tune the mix. The guide includes a schedule of visits: which squad size to use, which petals to select, how long to stay, and when to wait 5 minutes because the circle has run out of fresh ground. An optional picture shows the ground your squad covers. Units switch between metric and imperial, entries are saved in the browser between visits, and nectar and petal pictures are linked from the Pikmin wiki's image host. Open it in a browser, or serve it with `python3 -m http.server --directory tools`. Logic tests: `node tools/test_bloom_engine.js`.

[tools/planting-calculator.html](tools/planting-calculator.html) is a small page for any number of flowers: enter the count (or link to it with `?flowers=N`) and it gives the petals, walking time, distance and nectar for your squad, speed and efficiency, assuming fresh ground.

Both pages share one copy of the logic and of step 2, "Your setup": [tools/bloom-engine.js](tools/bloom-engine.js) (the planting model and plans, which the tests read) and [tools/planting-setup.js](tools/planting-setup.js) (the setup card's markup, look, controls, units and calibration). Change those files once and both pages follow. The pages load them with `<script src>`; `tools/build_site.py` copies them into each built page, so the site pages stay single files. Both pages keep the setup in the same saved entry, so a change on one shows on the other.

## Gift expedition planner

[tools/expedition-planner.html](tools/expedition-planner.html) shows the route of a Pikmin sent to fetch its decor gift while you travel, when it catches up with you, and the best time to send it. The model is [tools/expedition-solver.js](tools/expedition-solver.js), tested by `node tools/test_expedition_solver.js` (the deploy runs it too). The Pikmin speeds in it are estimates with no published source. Places and dates are saved only in the visitor's own browser; searches go to OpenStreetMap.

## Decor checklist

[tools/decor-checklist.html](tools/decor-checklist.html) is a tap-to-tick list of every decor Pikmin, grouped by place, with filters for missing, color, rare and event decor. Ticks are saved in each visitor's own browser; none are stored in this repo. "Copy my checklist" makes a link holding all ticks, for another device or as a backup; opening it asks before changing anything. The list itself is [tools/decor-checklist-data.json](tools/decor-checklist-data.json), built from [tools/decor-checklist.csv](tools/decor-checklist.csv): edit the CSV and run `python3 tools/import_decor_checklist.py`. Each Pikmin keeps a permanent number in that file, so old links still work after the list changes; never delete the JSON before running the script. A color of "7" or "8" becomes that many Pikmin, one of each color. Event sets and pictures come from the wiki's [Special Decor Pikmin](https://www.pikminwiki.com/Special_Decor_Pikmin) page. Pictures are linked from the Pikmin wiki's image host.

## Decor map

[tools/decor-map.html](tools/decor-map.html) is a full-screen map for one area at a time: set a centre and it loads only what lies within 10 km of it. It reads OpenStreetMap through the public Overpass API and, with your own Foursquare Places service key (kept in your browser, never in this repo), Foursquare. Places are sorted into the 40 location decor categories; tapping the map lists the categories the data predicts at that spot. The + button logs what your detector showed and where; each find is compared with the map data. Finds are saved in each visitor's own browser and can be exported and imported as a file. The OpenStreetMap tag rules come from Pikipedia's [Decor Pikmin](https://www.pikminwiki.com/Decor) table (read 2026-12-19); a few extra tags are guesses, marked on the page and off by default. Foursquare matching is by category name and is approximate: the game's own mapping is not published, and neither is its detection radius (the page's "what's here" radius is a setting, 40 m by default). Logic tests: `node tools/test_decor_map.js`.

## Run queue

Work items, open questions and owner actions live in [plans/PB-1-run-queue.md](plans/PB-1-run-queue.md), with one block per pass in [roadmap.md](roadmap.md). `python3 scripts/run_queue.py PB-1` prints where it stands. Open questions about the game itself stay in the handbook.

## Publishing

Everything on the site is built from this repo by `tools/build_site.py` and deployed by `.github/workflows/pages.yml` on every push to `main`. Edit the source, commit, push; the site updates in about a minute.

| Site page | Source |
| --- | --- |
| `/` (index) | written in `tools/build_site.py` (add a card to `CARDS` for a new page) |
| `/big-flower-helper/` | `tools/bloom-planner.html`, with `tools/bloom-engine.js` and `tools/planting-setup.js` inlined |
| `/planting-calculator/` | `tools/planting-calculator.html`, with the same two files inlined |
| `/expedition-planner/` | `tools/expedition-planner.html`, with `tools/expedition-solver.js` inlined |
| `/decor-checklist/` | `tools/decor-checklist.html` and `tools/decor-checklist-data.json` |
| `/decor-map/` | `tools/decor-map.html`, copied as is |
| `/handbook/` | `guide/handbook-skeleton.md`, rendered by `raw/build_handbook_html.py` |

Preview locally: `python3 tools/build_site.py && python3 -m http.server --directory _site`. The handbook header (title, key-number tiles, tag legend, section index) is written in `raw/build_handbook_html.py`; the sections come from the Markdown, and its confidence tags and source letters become the page's pills and Highlight filter.

## Conventions

- Each guide notes its sources and which claims are community opinion versus official.
- Discord and Reddit advice is marked "to verify" until someone has read those threads directly.
