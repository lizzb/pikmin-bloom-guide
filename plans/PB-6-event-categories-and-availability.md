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
