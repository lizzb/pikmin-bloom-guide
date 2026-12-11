# PB-1 — Run queue: everything in this repo

The one run queue for this project (owner, 2026-12-11). A sequencing pass, never built itself. Send `NEXT PB-1` (or just `NEXT`) to run the next ready row. This repo is public, so nothing private goes in here.

## Open items

### Owner checklist steps

| ID | Pass | Step | Status |
|---|------|------|--------|
| C1 | PB-2 | On your phone, open the decor checklist, tap **Copy my checklist**, then paste into Notes. You should get a link ending in a long code after `#have=`. | |

### Open questions

### Q2 — PB-3: Is there an Ice Pikmin for the 4th Anniversary Snack? (open)

Your spreadsheet lists 8 colours for this set, Ice included. The wiki shows 7 and no Ice. Until you answer, the app keeps the Ice tick, without a picture.

- a) Remove Ice from the app and the spreadsheet rows
  - **Pros:** matches the wiki; the Events total can reach 100%.
  - **Cons:** if the wiki is missing it, you would have nowhere to tick it.
- b) Keep Ice, without a picture
  - **Pros:** right if you have seen it in the game.
  - **Cons:** if it does not exist, one Events tick can never be filled.

Recommendation: a, because the 5th Anniversary Snack also has no Ice on the wiki.

Answer:

Facts checked: raw/wiki-gallery-event-rows.tsv:449 (the 4th anniversary snack Ice row, the only one with no picture); https://www.pikminwiki.com/Special_Decor_Pikmin, sections "4th Anniversary Snack" and "5th Anniversary Snack" (7 pictures each, read 2026-12-11)

### Open owner actions

### A1 — PB-3: paste the finished event rows into the "wiki gallery" tab (open)

Claude's Google connection can view the spreadsheet but not edit it. The app is already complete without this; it only brings the spreadsheet up to date.

1. Open [the rows file](https://raw.githubusercontent.com/lizzb/pikmin-bloom-guide/main/raw/wiki-gallery-event-rows.tsv), select all, copy.
2. In the "wiki gallery" tab, click cell A529 (order 528, the first super mario keychain row) and paste. It fills rows 529 to 1082 and replaces the event rows there now.
3. Select C529:C1082 and choose Insert > Checkbox.

It sets every event checkbox to unticked; none were ticked on 2026-12-11. If anything looks wrong, undo, or use File > Version history.

## Queue

### Phase 1: decor checklist

| # | Pass | Action | Waits on | Done |
|---|---|---|---|---|
| 1.1 | PB-2 | BUILD |  | 26a1a21: VERIFIED by builder |
| 1.2 | PB-2 | BUILD (Q1 b) | Q1 | 6f6ea35: VERIFIED by builder; C1 |
| 1.3 | PB-3 | BUILD |  | 6f6ea35: VERIFIED by builder; Q2, A1 |
| 1.4 | PB-3 | BUILD (as Q2 answers) | Q2 |  |
| 1.5 | PB-3 | VERIFY (spreadsheet rows match the app) | A1 |  |

## Pass notes

### PB-2

- Built: a page at `/decor-checklist/` with every decor Pikmin, filters, and ticks saved in the visitor's own browser; linked from the index, Big Flower helper and handbook.
- Q1 b: "Copy my checklist" puts every tick in a link. Opening one, or pasting it under "Load from a link", shows its count and asks before changing anything (add to mine, replace mine, cancel).
- Checked 2026-12-11 at phone width: a 110-tick link loads all 110 and copies back out identical; a broken link is refused; a link with all 1081 Pikmin ticked is 182 characters of code. Not checked: the clipboard write itself, which the test browser blocks (it showed the link to copy by hand instead), hence C1.
- Defaults chosen: opening a link asks first; alternative: load at once when the browser has no ticks.

### PB-3

- Source: https://www.pikminwiki.com/Special_Decor_Pikmin, read 2026-12-11. 554 event Pikmin in 87 sets; 553 have a picture, and all 553 addresses answer.
- Colour "7" or "8" in the spreadsheet means that many Pikmin, one of each colour (owner, 2026-12-11). Every such row matched the wiki's count.
- Added from the wiki, not in the spreadsheet: Blue Rosette, 5th Anniversary Toy Jewelry, 5th Anniversary Snack, Handbell.
- Split by design, as the wiki does: chess piece (2 sets), hanafuda card (9), mahjong tile (5), playing card (5).
- Corrected from the wiki: Golden Toy Airplane dates are 2025, not 2026; the 2026 Summer Vacation note belongs to Balinese Carving, and Tiny Instrument: Orchestra was the 2026 Classical Music Event.

## History: answered questions

| Q | Pass | Question and options offered | Answer | Date |
|---|---|---|---|---|
| Q1 | PB-2 | How should ticks be saved without an account? a. this browser only; b. this browser, plus a "copy my checklist" link (recommended); c. automatic sync with a secret link | b. This browser, plus a "copy my checklist" link | 2026-12-11 |

## History: owner actions done

| A | Pass | Action | Evidence | Date |
|---|---|---|---|---|
