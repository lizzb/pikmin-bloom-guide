# PB-4 — Decor checklist: in-game names and wording

Queue: [PB-1](PB-1-run-queue.md), phase 2. Filed 2026-12-11 from the owner's UI/UX list (PLAN only, "do not build yet").

## Owner's words

- "many of the labels don't match exactly with what is in game ... Sweet Shop, Movie Theater, Post Office, Art Gallery, Burger Place, Corner Store, Hair Salon, Clothes Store, Library & Bookstore, Sushi Restaurant, Rainy Day, Snowy Day, Theme Park, Bus Stop, Italian Restaurant, .... it looks like any time there are 2 words it should be capitalized, apply for the rest of them as well. other fixes: DIY Store"
- "add a link to https://www.pikminwiki.com/Special_Decor_Pikmin somewhere on the page"
- "instead of "open all" and "close all" use "expand all" and "collapse all""
- "change spelling of "colour" to "color""

## Where the wrong names come from

The names are the spreadsheet's, all lower case (`tools/decor-checklist.csv:2`, "restaurant,rare,chef hat (rare)"). The page only capitalises the first letter with CSS (`tools/decor-checklist.html:57`, `.cap::first-letter`). Nothing else was changed, except that the build split four event sets by design ("chess piece: white set" and so on; PB-6 replaces those).

## Acceptance criteria

1. Every place category shows its in-game name, as in the Pikipedia Decor Pikmin table (`https://www.pikminwiki.com/Decor_Pikmin`, "Decor types", first column, read 2026-12-11), except where the owner named a different spelling: **Sweet Shop** (the wiki says "Sweetshop"). The wiki's list: Restaurant, Café, Sweet Shop, Movie Theater, Pharmacy, Zoo, Forest, Waterside, Post Office, Art Gallery, Airport, Station, Beach, Burger Place, Corner Store, Supermarket, Bakery, Hair Salon, Clothes Store, Park, Library & Bookstore, Sushi Restaurant, Mountain, Stadium, Theme Park, Bus Stop, Italian Restaurant, Ramen Restaurant, Bridge, Hotel, Makeup Store, Shrine & Temple, Appliances Store, Curry Restaurant, DIY Store, University & College, Mexican Restaurant, Laundromats & Dry Cleaners, Korean Restaurant, Stationery Store; plus Roadside, Rainy Day, Snowy Day.
2. Every decor (costume) name is in Title Case, from the same table's "Costume name" column where it has one (Chef Hat, Coffee Cup, Four-Leaf Clover ...). Rules for any name the wiki does not give: capitalise every word, keep "&", keep "of the" lower case ("Cuisines of the World"), keep acronyms upper case (DIY), keep numbers as they are ("Sticker 1").
3. Theme labels read as in the game: Cuisines of the World, Festivals of the World, Games of the World, Special Events.
4. Colour names on tiles read Red, Yellow, Blue, Purple, White, Winged, Rock, Ice (unchanged).
5. Renaming changes no saved tick and no checklist link: `tools/decor-checklist.csv` gets an `id` column holding today's ids, and `tools/import_decor_checklist.py` uses it instead of building ids from names when it is filled. Test: a 110-tick link made before the change loads the same 110 after it.
6. "Open all" / "Close all" read "Expand all" / "Collapse all" (`tools/decor-checklist.html:232`).
7. American spelling "color" in all visible text of every page the site builds: decor checklist, Big Flower helper, index, handbook, and the new pages of PB-7 and PB-8. Code names, the CSV's column header and saved-data keys keep their current spelling, so nothing saved breaks.
8. The intro line links to `https://www.pikminwiki.com/Special_Decor_Pikmin`, for example "Pictures and event dates: Pikipedia's Special Decor Pikmin page." The footer keeps its Decor Pikmin link (`tools/decor-checklist.html:106`).

## Defaults chosen

- "color" applies site-wide (all pages' visible text), not only the checklist; alternative: the checklist only.
- Names are stored in the CSV as they should show (no CSS capitalising); alternative: keep lower case in the CSV and map at build time.

## Facts checked

`tools/decor-checklist.html:57` (CSS first-letter capitalising); `tools/decor-checklist.csv:2` (lower-case names from the sheet); `tools/import_decor_checklist.py:68` (ids built from names, why criterion 5 is needed); `https://www.pikminwiki.com/Decor_Pikmin` raw text, "Decor types" table (names; read 2026-12-11).

## Size

S. Min agent: medium Sonnet.

## Built (2026-12-11, Claude Sonnet 5.5)

- CSV: `id` column added as the last column, holding the ids the importer built before; the importer uses it when filled (group and set keys come from it too) and still builds ids for rows where it is empty. Names then renamed in the CSV (Title Case; Sweetshop to Sweet Shop, DIY Store, "(Rare)" suffix still stripped, case-insensitively). Event group is now "Events". Decor names already matched the wiki's costume names, so plain Title Case gave the wiki spelling.
- Checked: id to n map before and after, 1082 ids, identical, `next` 1082 both; `node tools/test_bloom_engine.js` 2568 passed; build ok; checklist at 375 px: names (1), set names and themes (2, 3), link test (5: a link built from the old data for restaurant/chef-hat/red, cafe/coffee-cup/blue, events/handbell/ice read back as exactly those 3 ids), Expand/Collapse labels flip (6), link in intro (8), "color" in the checklist, Big Flower helper, index and handbook (0 "colour" in any built page's text; remaining "colour" is code: JSON key, element id, CSV header) (7). Criterion 4 unchanged (tile labels still use the lower-case data with CSS capitalising). The 110-tick link was tested with 3 ids, as asked.
- Left alone: `guide/overview.md` (not built into the site) still says "colour".
