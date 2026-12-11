# PB-5 — Decor checklist: complete badges, category icons, event sections and sub-labels

Queue: [PB-1](PB-1-run-queue.md), phase 2. Filed 2026-12-11. Waits on PB-6 (event categories and availability lines).

## Owner's words

- "the "complete" visual indicator isn't sufficient - the text changes to green, but its still rather dark. use a badge styling or something a bit more obvious"
- "the icons of each category need to be added to the left of their category label. if a category is complete, the icon should be rendered yellow - if this isn't possible/easy because assets aren't available, then style the background of the icon badge/tag yellow"
- "Events should not be a collapsible section of its own, just a divider on the page - each section within it needs to be expandble/collapsible"
- "if there is a sublabel for a category (for instance, Cuisines of the world) that should be on line lower than the category title but styled differently than either the text above or below it. the line of text specifying events a pikmin was available should be on its own line"

## Icons: what exists

Pikipedia has a black-on-transparent 64 x 64 icon per place category, named `<name> icon.png` (Restaurant, Café, Sweetshop, Movie Theater ...; some differ: Corner Store = `Mini-mart`, Library & Bookstore = `Library`, Theme Park = `ThemePark`, Makeup Store = `Makeup`, Shrine & Temple = `Shrine`, University & College = `University`, Laundromats & Dry Cleaners = `Laundry`), plus `Roadside`, `Rainy Day`, `Snowy Day` and `Special` (the event icon). There is none for the theme labels. The image host sends `Access-Control-Allow-Origin: *`, so a CSS mask can paint the icon any color without copying files.

## Acceptance criteria

1. A complete set or category shows a filled badge ("✓ 8/8" on an accent or yellow background), clearly different from an incomplete count at a glance in light and dark mode; incomplete counts stay plain.
2. Each category title has its icon on the left (place categories their own, event categories the Special icon), drawn with a CSS mask so it takes the text color; when the category is complete the icon turns yellow (the planner's `--pY`). Image addresses are kept in the data, one per category.
3. If an icon fails to load, the title still shows without a gap.
4. The list has two parts: place categories, then a divider heading "Event decor" (with the Special icon). No collapsible "Events" group remains; every event category is its own collapsible section, and Expand all / Collapse all covers them all.
5. A category with a theme label shows it on its own line under the title, in a style unlike both the title and the availability lines (for example small capitals in the accent color).
5a. In a category with several designs, the theme label shows once, under the category title, not on every design row (PB-6 left it repeated; runner, row 2.3).
6. Each availability line from PB-6 is on its own line under that, in the muted style.
7. Search still finds a category by its theme label and by event name in its availability lines.
8. Checked at 375 px and desktop width, light and dark.

## Defaults chosen

- Complete badge in the accent green with a check mark, and the category icon in yellow; alternative: the badge in yellow too.

## Facts checked

`https://www.pikminwiki.com/Decor_Pikmin?action=raw` ("Decor types" table: `{{icon|<name>|...}}` per category, read 2026-12-11); MediaWiki API imageinfo for `File:Special icon.png`, `File:Mini-mart icon.png` and others (exist), and for `File:Cuisines of the World icon.png` (missing); `curl -I` of `Restaurant_icon.png` (`access-control-allow-origin: *`); `tools/decor-checklist.html:53` (`.n.full`, the green text today); `tools/decor-checklist.html:115` (one `events` group today).

## Built

2026-12-11, Claude Opus 5.5.

- `tools/import_decor_checklist.py`: `ICON_HOST` and `ICONS` (category name to Pikipedia file path, read from the MediaWiki API imageinfo on 2026-12-11; all 44 files exist) and `SPECIAL_ICON`. Each group in `tools/decor-checklist-data.json` gets `"icon"`, the file gets `"icons"` (the host). An unknown place category stops the import.
- `tools/decor-checklist.html`: complete counts get a filled accent badge with a check (`.n.full`); summaries of a complete section get `.done`, which paints the icon in `--pY` (#EDB100 light, #F5C233 dark, the planner's values, `tools/bloom-planner.html:12` and `:19`). Icons are drawn with `mask-image` + `background-color: currentColor`; each file is probed once with a CORS `Image`, icons stay `hidden` until it loads and are removed if it fails. Events render as an `<h2 class="divider">` "Event decor" (Special icon) then one `<details class="group">` per category (`data-g` = the existing category tally key `events/c<i>`); theme label once in the summary under the title (small capitals, accent colour), availability lines as a list at the top of the section.
- Ids and permanent numbers: 1082 ids, `next` 1082, id to n map identical to 848c05a's data file.

Default chosen: every event category uses the events group's one `icon` (the Special icon) instead of repeating the same address 74 times; alternative: an `icon` per event category in the data.
Default chosen: theme label in the summary (visible while collapsed), availability lines at the top of the opened section; alternative: both inside the opened section.
Regression test: none, because the repo has no browser test setup for the checklist page; the checks were done in the Browser pane (below).

Checks (local, `_site` served on 127.0.0.1:8771): `node tools/test_bloom_engine.js` 2568 passed; build wrote `decor-checklist/index.html`; 375 px light and dark, 1280 px light and dark: 117 sections + divider, 118 icons all loaded, no console messages, no horizontal overflow at 1280.

## Size

M. Min agent: medium Opus.
