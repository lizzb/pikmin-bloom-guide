# PB-6 — Decor checklist: event categories as in the game, with how and when each was available

Queue: [PB-1](PB-1-run-queue.md), phase 2. Filed 2026-12-11. Waits on PB-4 (the `id` column).

## Owner's words

"i had started populating how/when each type of pikmin could be obtained in the sheet, but i didn't follow through - use the pikipedia page you pulled all the images from to also include how/when each could be obtained for all events. if an event specifies only the title/year but not the month that it was, specify the month abbrev+year in brackets after the title - for example, youd write 2026 Autumn Festival Event [Sep 2026] for the Wurst event pikmin"

## Source

`https://www.pikminwiki.com/Special_Decor_Pikmin?action=raw`. Each category has bullets of the form "From {{date|1|September}} to {{date|30|September|2026}}, during the [[...|2026 Autumn Festival Event]], these Decor Pikmin were available ... They could be obtained from [[Seedling|Huge and Gold Seedlings]], which could be earned by ...", some under "'''Permanently available:'''". Some categories (Hanafuda Card, Mahjong Tile) list availability in tables instead.

## Acceptance criteria

1. Event Pikmin are grouped by in-game category: one category per wiki section that has its own "Decor Pikmin design(s)" table, named as the wiki heading names it (Lunar New Year Ornament: Red, Lunar New Year Ornament: Gold, Chess Piece, Hanafuda Card (Volume 1), Hanafuda Card (Volume 2), Mahjong Tile, Ice Cream: Classic, Red Rosette, Blue Rosette ...). Designs within a category (Chess Piece "White" and "Black", Mahjong "Tile Set 1" to "Tile Set 4", Playing Card "Club Suit", "Diamond Suit", "Joker", Hanafuda "Card 1" ...) show as labelled rows inside it, as the wiki labels them.
1a. Category and design names keep the wiki's own capitalisation: PB-4 title-cased event names by rule, which gave "Jack-O'-Lantern" where the wiki and game say "Jack-o'-lantern" (runner, row 2.1 check).
2. Ids do not change (PB-4's `id` column), so ticks and links survive the regrouping.
3. Each event category has an "available" list, one line per time it was offered, in this form: `<event name> [<Mon YYYY>]`, then the seedling kind and source when the wiki gives them, then the colors when the bullet names only some (example: `2022 Lunar New Year Event [Feb 2022] · Huge Seedlings found while walking · Red, Yellow, Blue`). The bracket is added when the event name has no month in it; an event across two months writes both (`[Nov–Dec 2025]`). An offer with no event name uses the dates as its title (`Nov–Dec 2025 · Gold Seedling for opening the game`). "Permanently available" bullets become a line starting "Permanent:".
4. The lines are kept in `tools/decor-checklist.csv` in a new `available` column, lines separated by " / ", made by a script `tools/import_special_decor.py` that reads the wiki page and fills that column. The spreadsheet's old `dates` notes are dropped once replaced. Example to check: Wurst shows "2026 Autumn Festival Event [Sep 2026] · ...".
5. Hanafuda Card and Mahjong Tile, whose availability is a table per event: one line per event, naming the colors offered when not all.
6. Every event category has at least one line; the script prints any category it could not read, and the builder fills those by hand from the page, noting them in this plan.

## Defaults chosen

- Availability is per category, with colors named when an offer had only some; alternative: one line per Pikmin tile.
- The "how" part is shortened to seedling kind and source; alternative: the wiki's full sentence.

## Facts checked

`https://www.pikminwiki.com/Special_Decor_Pikmin?action=raw` (section headings, "Decor Pikmin designs" tables, bullet wording and "Permanently available" lists; Wurst "From 1 September to 30 September 2026, during the 2026 Autumn Festival Event"; read 2026-12-11); `tools/decor-checklist.csv:1` (columns today: place, rare, decor, theme, colour, dates, image).

## Size

M. Min agent: medium Opus.

## Built (2026-12-11, Claude Opus 5.5)

- CSV shape: event rows keep their `id` (`events/<old set>/<colour>`), now hold the wiki's category heading in `place` and the design label in `decor` (empty for single-design categories). A new last column `available` holds the category's lines on its first row. The old event `dates` notes are cleared. The importer treats a row as an event when its id starts with `events/` (or, as before, when `decor` is empty) and groups its tiles by category and design label; the data file's events group carries an `avail` map. The page shows, inside the one "Events" collapsible, each category with its tally and availability list, then its design rows (label and tally) and tiles; search also reads category names and availability lines.
- Design labels (default chosen): the wiki's row labels where it has them ("White", "Black", "Tile Set 1" to "Tile Set 4", "Club Suit", "Diamond Suit", "Joker"); a second row under the same wiki label reads "Tile Set 4 (second tile)", "Club Suit (second card)", "Diamond Suit (second card)"; Hanafuda rows, which the wiki leaves unlabelled, read "Card 1" onward (its image numbering). Alternative: one row per wiki label holding both cards.
- Regrouped: "Lunar New Year Ornament" is now "Lunar New Year Ornament: Red"; "Jack-O'-Lantern" is "Jack-o'-lantern"; the one "Rosette" set became "Red Rosette", "Yellow Rosette", "Blue Rosette", "Purple Rosette"; the Chess Piece, Hanafuda Card (Volume 1), Hanafuda Card (Volume 2), Mahjong Tile and Playing Card sets became design rows of one category each. 74 categories, 90 design rows.
- `tools/import_special_decor.py` reads the page (URL by default, or a saved `?action=raw` file) and filled 72 of 74 categories. It could not read, and these were filled by hand from the page (the script keeps a hand-filled value and prints the category each run): **Mahjong Tile** (2023 bullet gives different sources per tile set) and **Winter Sticker** (2021 bullet: then a Roadside decor, from gifts and Roadside Huge Seedlings).
- Hanafuda Card and Mahjong Tile: the page gives their per-event offers as bullets with "Available Decor Pikmin" galleries rather than tables; the script names the colors and designs from those galleries (e.g. "Red (Card 5, Card 6), Yellow (Card 1) ...").
- Ice for the 4th and 5th Anniversary Snack (owner, Q2): tiles kept, no picture; the wiki's lines for those categories do not mention Ice.
- Checked: id to n map at bd5fcf6 and now, 1082 ids each, identical, 0 numbers changed, `next` 1082 both; Wurst reads "2026 Autumn Festival Event [Sep 2026] · Huge and Gold Seedlings from Event Challenge missions, inviting friends, Special Mission Tickets"; Lunar New Year Ornament: Red, Chess Piece, Golden Toy Airplane, Red Rosette, Mahjong Tile and Hanafuda Card (Volume 1) compared by hand with the page; checklist at 375 px from the local build (categories, design rows, lines, search "autumn festival", a link built from the bd5fcf6 numbers for 5 ids incl. `events/chess-piece-white-set/red`, `events/handbell/ice`, `restaurant/chef-hat/red`, `events/rosette/blue` loads exactly those ticks, now under Chess Piece White, Handbell, Chef Hat and Blue Rosette).
