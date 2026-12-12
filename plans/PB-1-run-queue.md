# PB-1 — Run queue: everything in this repo

The one run queue for this project (owner, 2026-12-11). A sequencing pass, never built itself. Send `NEXT PB-1` (or just `NEXT`) to run the next ready row. This repo is public, so nothing private goes in here.

No rows to run; waiting on owner check C2 (filed 2026-12-12). New work: add rows and set the roadmap status back to QUEUE OPEN.

## Open items

### Owner checklist steps

| ID | Pass | Step | Status |
|---|------|------|--------|
| C1 | PB-2 | On your phone, open the decor checklist, tap **Copy my checklist**, then paste into Notes. You should get a link ending in a long code after `#have=`. | done 2026-12-11 (owner: "that link worked, i was able to open it in my laptop browser ... and import the progress") |
| C2 | PB-1 | At your next Big Flower, open the Big Flower helper, put the game's own flower estimate under **Calibrate with the game's own estimate**, then plant by the Schedule. Note whether the circle ran out of fresh ground when it said (about 2 min with 40 Pikmin at 5 km/h). |  |

### Open questions

### Open owner actions

## Queue

### Phase 1: decor checklist

| # | Pass | Action | Waits on | Done |
|---|---|---|---|---|
| 1.1 | PB-2 | BUILD |  | 26a1a21: VERIFIED by builder |
| 1.2 | PB-2 | BUILD (Q1 b) | Q1 | 6f6ea35: VERIFIED by builder; C1 |
| 1.3 | PB-3 | BUILD |  | 6f6ea35: VERIFIED by builder; Q2, A1 |
| 1.4 | PB-3 | BUILD (as Q2 answers) | Q2 | a76b91e: VERIFIED by builder (Q2: Ice kept, 5th anniversary Ice added) |
| 1.5 | PB-3 | VERIFY (spreadsheet rows match the app) | A1 | skipped: owner abandoned the spreadsheet |

### Phase 2: decor checklist look and names

Planned 2026-12-11 from the owner's list; not built yet (owner: "PLAN all of the following and add to a run queue, do not build yet").

| # | Pass | Action | Waits on | Done |
|---|---|---|---|---|
| 2.1 | PB-4 | BUILD | | bd5fcf6: VERIFIED by builder (runner re-checked id→n: 1082 same) |
| 2.2 | PB-4 | VERIFY | 2.1 | skipped: builder-verified (plans/PB-4-checklist-names-and-wording.md, Built) |
| 2.3 | PB-6 | BUILD | 2.2 | 224ca0d: VERIFIED by builder (runner re-checked id→n and Wurst live); theme note repeats per design row, left to PB-5 |
| 2.4 | PB-6 | VERIFY | 2.3 | skipped: builder-verified (plans/PB-6-event-categories-and-availability.md, Built) |
| 2.5 | PB-5 | BUILD | 2.4 | 127e38d: VERIFIED by builder (runner re-checked id→n and the live divider) |
| 2.6 | PB-5 | VERIFY | 2.5 | skipped: builder-verified (plans/PB-5-checklist-layout.md, Built) |

### Phase 3: helper pages

| # | Pass | Action | Waits on | Done |
|---|---|---|---|---|
| 3.1 | PB-7 | BUILD | | b33857e: VERIFIED by builder (runner re-ran tests 2581 passed, one copy of engine/setup, live page 200) |
| 3.2 | PB-7 | VERIFY | 3.1 | skipped: builder-verified (plans/PB-7-planting-calculator.md, Built) |
| 3.3 | PB-8 | BUILD | 3.2 | d37d2c9: VERIFIED by builder (runner re-ran 22 tests, live page 200) |
| 3.4 | PB-8 | VERIFY | 3.3 | skipped: builder-verified (plans/PB-8-event-challenge-helper.md, Built) |

## Pass notes

### PB-2

- Built: a page at `/decor-checklist/` with every decor Pikmin, filters, and ticks saved in the visitor's own browser; linked from the index, Big Flower helper and handbook.
- Q1 b: "Copy my checklist" puts every tick in a link. Opening one, or pasting it under "Load from a link", shows its count and asks before changing anything (add to mine, replace mine, cancel).
- Checked 2026-12-11 at phone width: a 110-tick link loads all 110 and copies back out identical; a broken link is refused; a link with all 1081 Pikmin ticked is 182 characters of code. Not checked: the clipboard write itself, which the test browser blocks (it showed the link to copy by hand instead), hence C1.
- Defaults chosen: opening a link asks first; alternative: load at once when the browser has no ticks.

### PB-3

- Since 2026-12-11 the list lives in `tools/decor-checklist.csv`; the spreadsheet is abandoned (owner). Its paste rows are in `archive/wiki-gallery-event-rows.tsv`.
- Q2: Ice exists for both the 4th and the 5th Anniversary Snack (owner). The wiki has no picture of either (checked 2026-12-11), so both show without one. Events total: 555.
- Source: https://www.pikminwiki.com/Special_Decor_Pikmin, read 2026-12-11. 554 event Pikmin in 87 sets; 553 have a picture, and all 553 addresses answer.
- Colour "7" or "8" in the spreadsheet means that many Pikmin, one of each colour (owner, 2026-12-11). Every such row matched the wiki's count.
- Added from the wiki, not in the spreadsheet: Blue Rosette, 5th Anniversary Toy Jewelry, 5th Anniversary Snack, Handbell.
- Split by design, as the wiki does: chess piece (2 sets), hanafuda card (9), mahjong tile (5), playing card (5).
- Corrected from the wiki: Golden Toy Airplane dates are 2025, not 2026; the 2026 Summer Vacation note belongs to Balinese Carving, and Tiny Instrument: Orchestra was the 2026 Classical Music Event.

## History: answered questions

| Q | Pass | Question and options offered | Answer | Date |
|---|---|---|---|---|
| Q1 | PB-2 | How should ticks be saved without an account? a. this browser only; b. this browser, plus a "copy my checklist" link (recommended); c. automatic sync with a secret link | b. This browser, plus a "copy my checklist" link | 2026-12-11 |
| Q2 | PB-3 | Is there an Ice Pikmin for the 4th Anniversary Snack? Offered: Your spreadsheet lists 8 colours for this set, Ice included. The wiki shows 7 and no Ice. Until you answer, the app keeps the Ice tick, without a picture. a) Remove Ice from the app and the spreadsheet rows **Pros:** matches the wiki; the Events total can reach 100%. **Cons:** if the wiki is missing it, you would have nowhere to tick it. b) Keep Ice, without a picture **Pros:** right if you have seen it in the game. **Cons:** if it does not exist, one Events tick can never be filled. Recommendation: a, because the 5th Anniversary Snack also has no Ice on the wiki. Answer: Facts checked: raw/wiki-gallery-event-rows.tsv:449 (the 4th anniversary snack Ice row, the only one with no picture); https://www.pikminwiki.com/Special_Decor_Pikmin, sections "4th Anniversary Snack" and "5th Anniversary Snack" (7 pictures each, read 2026-12-11) | b, and more: yes, there is an ice 4th anniversary, and an ice 5th anniversary | 2026-12-11 |
| Q3 | PB-1 | Delete the old private Big Flower planner artifact (replaced by the live site; its last version is in git, de1cffd)? a. delete it (recommended); b. keep it | a. Delete it (owner: "ok all"). Deleted 2026-12-12 | 2026-12-12 |
| Q4 | PB-1 | Make the Big Flower helper installable (manifest, service worker, icons)? a. not now, saved entries already persist without it (recommended); b. add them | a. Not now (owner: "ok all") | 2026-12-12 |

## History: owner actions done

| A | Pass | Action | Done |
|---|---|---|---|
| A1 | PB-3 | paste the finished event rows into the "wiki gallery" tab | dropped, not done: the owner is abandoning the spreadsheet ("don't bother updating the sheet") (2026-12-11) |
