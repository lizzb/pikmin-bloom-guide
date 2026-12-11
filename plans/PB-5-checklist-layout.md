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

## Size

M. Min agent: medium Opus.
