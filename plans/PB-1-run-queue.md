# PB-1 — Run queue: everything in this repo

The one run queue for this project (owner, 2026-12-11). A sequencing pass, never built itself. Send `NEXT PB-1` (or just `NEXT`) to run the next ready row. This repo is public, so nothing private goes in here.

No rows to run; waiting on owner checks C2 and C3 (filed 2026-12-12) C4 and C5 (filed 2026-12-19), and C6, C7 and C8 (filed 2027-01-02). New work: add rows and set the roadmap status back to QUEUE OPEN.

## Open items

### Owner checklist steps

| ID | Pass | Step | Status |
|---|------|------|--------|
| C1 | PB-2 | On your phone, open the decor checklist, tap **Copy my checklist**, then paste into Notes. You should get a link ending in a long code after `#have=`. | done 2026-12-11 (owner: "that link worked, i was able to open it in my laptop browser ... and import the progress") |
| C2 | PB-1 | At your next Big Flower, open the Big Flower helper, put the game's own flower estimate under **Calibrate with the game's own estimate**, then plant by the Schedule. Note whether the circle ran out of fresh ground when it said (about 2 min with 40 Pikmin at 5 km/h). |  |
| C3 | PB-10 | On your phone, open the guide, tap the **Notes (overview)** card, then **Edit on GitHub**. Change one word in overview.md (e.g. a heading under "Seedlings"), commit it, wait about half a minute and reload the Notes page. The word should show the change, and the sections should open and close when tapped. | |
| C4 | PB-12 | On your phone, open the guide, tap the **Decor map** card, move the map to where you play and tap **Set area here & load OpenStreetMap**. All three parts should end with a tick, and coloured dots and park outlines should appear. Then tap **+**, pin a find, pick its category and save; it should show in **Finds**. | |
| C5 | PB-12 | In the Decor map, open **Data**, paste your Foursquare Places service key and tap **Scan Foursquare**. Note whether it lists a count per category or says the browser could not reach Foursquare (then it needs a small proxy). | |
| C6 | PB-7 | While the 10% growth promo runs, plant over 2,000 flowers in one session and read the boost on the seedling page. The calculator's unverified formula predicts 43.0%; anything else means the formula needs changing. | |
| C7 | PB-13 | On your phone, open the guide, tap the **Event challenge helper** card and look over January: the steps, **Community Day, January 9 and 10** and **Wagashi Event dates**. Say whether PB-13 is approved. | |
| C8 | PB-15 | In the game, open a decor gift expedition without sending it and note the time shown for one kind of Pikmin. In the [gift expedition planner](https://lizzb.github.io/pikmin-bloom-guide/expedition-planner/), pick that kind, enter where you are and the gift's town, and compare with "the game should show about". Repeat with a second kind. A large difference means a speed is wrong. | |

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
| 3.5 | PB-10 | BUILD (as Q5, Q6 answer) | Q5, Q6 | 38cb94a: VERIFIED by builder (runner re-checked live /overview/ 200, 86 sections, Discord part shown); C3 |

### Phase 4: event challenge helper, round 2

Owner's messages 2026-12-12 (day column, tap to pick, three styles, laps to month end; rewards per step and stage).

| # | Pass | Action | Waits on | Done |
|---|---|---|---|---|
| 4.1 | PB-11 | BUILD (stage A) | | cb5ffac: stage A built, NOT VERIFIED until 4.3 (runner re-checked 38 tests and the 12 Dec numbers by hand) |
| 4.2 | PB-11 | BUILD (stage B) | 4.1 | ef059f7: VERIFIED by builder, whole pass (runner re-ran 41 tests; live page has the reward lines) |
| 4.3 | PB-11 | VERIFY | 4.2 | skipped: builder-verified (plans/PB-11-event-challenge-redesign.md, Built) |

### Phase 5: decor map

Owner's messages 2026-12-19 (a map like Pikimap and Sprotter from OpenStreetMap and Foursquare, with detector finds; 10 km; "push it now").

| # | Pass | Action | Waits on | Done |
|---|---|---|---|---|
| 5.1 | PB-12 | BUILD | | baae333..7b7ad13: VERIFIED by builder except Foursquare; C4, C5 |
| 5.2 | PB-12 | VERIFY (live page, OpenStreetMap load, a find saved) | 5.1 | skipped: builder-verified on the live page (roadmap PB-12) |

### Phase 6: event challenge helper, January

Owner's OK 2026-12-22 ("ok all").

| # | Pass | Action | Waits on | Done |
|---|---|---|---|---|
| 6.1 | PB-13 | BUILD | 2027-01-01 | 172e873: VERIFIED by builder |
| 6.2 | PB-13 | VERIFY | 6.1 | skipped: builder verified |
| 6.3 | PB-14 | BUILD (owner's message 2026-12-24) |  | built and VERIFIED by builder (roadmap PB-14) |

### Phase 7: gift expedition planner

Owner's message 2027-01-02.

| # | Pass | Action | Waits on | Done |
|---|---|---|---|---|
| 7.1 | PB-15 | BUILD | | built and VERIFIED by builder (roadmap PB-15); C8 |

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

### PB-12

- Built: `/decor-map/`, a full-screen map. Set a centre; it loads the decor-category places within 10 km from OpenStreetMap in four parts, and from Foursquare with the visitor's own key. Tap the map for the categories the data predicts there; + logs a detector find, which is compared with the data.
- Checked 2026-12-19 on the live page (see roadmap). The public OpenStreetMap query servers were unreliable from the test browser: the main one could not be reached at all, one mirror was down and one answered about half the time. So the loader pauses between parts, makes three rounds across the servers, names each server's error, remembers which parts loaded, and "Load" fetches only the missing ones. It also shows which server answered and how old its copy of the map is.
- Not checked: Foursquare (no key in the test browser; C5 also settles whether it allows calls straight from a browser).
- ❓ 10 km is the owner's recollection of the game's value; the game's detection radius and its Foursquare mapping are not published.

## History: answered questions

| Q | Pass | Question and options offered | Answer | Date |
|---|---|---|---|---|
| Q1 | PB-2 | How should ticks be saved without an account? a. this browser only; b. this browser, plus a "copy my checklist" link (recommended); c. automatic sync with a secret link | b. This browser, plus a "copy my checklist" link | 2026-12-11 |
| Q2 | PB-3 | Is there an Ice Pikmin for the 4th Anniversary Snack? Offered: Your spreadsheet lists 8 colours for this set, Ice included. The wiki shows 7 and no Ice. Until you answer, the app keeps the Ice tick, without a picture. a) Remove Ice from the app and the spreadsheet rows **Pros:** matches the wiki; the Events total can reach 100%. **Cons:** if the wiki is missing it, you would have nowhere to tick it. b) Keep Ice, without a picture **Pros:** right if you have seen it in the game. **Cons:** if it does not exist, one Events tick can never be filled. Recommendation: a, because the 5th Anniversary Snack also has no Ice on the wiki. Answer: Facts checked: raw/wiki-gallery-event-rows.tsv:449 (the 4th anniversary snack Ice row, the only one with no picture); https://www.pikminwiki.com/Special_Decor_Pikmin, sections "4th Anniversary Snack" and "5th Anniversary Snack" (7 pictures each, read 2026-12-11) | b, and more: yes, there is an ice 4th anniversary, and an ice 5th anniversary | 2026-12-11 |
| Q3 | PB-1 | Delete the old private Big Flower planner artifact (replaced by the live site; its last version is in git, de1cffd)? a. delete it (recommended); b. keep it | a. Delete it (owner: "ok all"). Deleted 2026-12-12 | 2026-12-12 |
| Q4 | PB-1 | Make the Big Flower helper installable (manifest, service worker, icons)? a. not now, saved entries already persist without it (recommended); b. add them | a. Not now (owner: "ok all") | 2026-12-12 |
| Q5 | PB-10 | How should overview.md become a page on the site that you can edit from your phone? Offered: You edit guide/overview.md in the GitHub app or github.com (pencil icon) and commit. Every push to main rebuilds the site (.github/workflows/pages.yml:6-7, on: push: branches main); the last five deploys took 20 to 35 seconds each (gh run list, 2026-12-12). a) Build it with the site: tools/build_site.py turns overview.md into /overview/ with a new small converter (collapsible sections, styled tables) **Pros:** the page is plain HTML, loads fast and works without JavaScript; same deploy path as every other page; shows your edit about half a minute after you commit. **Cons:** a commit with a build error would stop the deploy (the old page stays up); a little more code in the repo. b) A page that fetches overview.md from GitHub each time it opens and formats it in the browser **Pros:** your edit shows without waiting for a deploy. **Cons:** GitHub's raw file copy is cached for a few minutes, so it is not faster than a; the page is blank without a connection or if GitHub is slow; text is not in the page for browser search until it loads. c) Reuse the handbook's converter (raw/build_handbook_html.py) **Pros:** least new code; same look as the handbook. **Cons:** it reads only # to #### headings (raw/build_handbook_html.py:34, HEAD_RE), and overview.md uses ##### 16 times; it has no collapsible sections and adds handbook-only parts (confidence pills, open-question counts at :592). d) No new page: link GitHub's own view of overview.md from the index **Pros:** no build work; the edit button is on the same screen. **Cons:** GitHub's styling only, no collapsible sections, which you asked for. Recommendation: a, because it is the way every other page is published (tools/build_site.py:171-174, the handbook build) and the deploy is already quick. Answer: Facts checked: .github/workflows/pages.yml:6-7 (deploy on every push to main); gh run list --workflow pages.yml -L 5 (20-35 s runs, 2026-12-12); raw/build_handbook_html.py:34 (HEAD_RE, heading levels 1-4); grep -c '^#####' guide/overview.md (16); raw/build_handbook_html.py:592 (handbook meta line with open-question counts); tools/build_site.py:171-174 (handbook page built from Markdown at deploy) | a. Build it with the site | 2026-12-12 |
| Q6 | PB-10 | Should the new page show the verbatim Discord #faq part of overview.md? Offered: overview.md holds a section titled 'Pikmin Bloom Discord #faq (verbatim)' (guide/overview.md:233), text copied unedited from the Discord's #faq forum (guide/overview.md:235), running to the next top heading at guide/overview.md:629. The file itself stays tracked in the public repo either way: this was set by commit 7e2e5da (2026-11-16, 'Track overview.md') and is written in CLAUDE.md:5 ('guide/overview.md is tracked and published'); neither option changes that. The handbook already carries those facts, tagged D (raw/build_handbook_html.py:17). a) Leave that section off the page; the page notes it is in the file on GitHub **Pros:** the site does not republish other people's Discord posts word for word as a formatted page; the page is about 400 lines shorter. **Cons:** if you edit that section from your phone, you see the change only on GitHub, not on the page. b) Show the whole file, that section included **Pros:** everything you edit shows on the page; no special case in the converter. **Cons:** copied Discord text becomes a page that search engines can index. Recommendation: a, because the Discord files are kept off GitHub on purpose (CLAUDE.md:5) and the facts are already in the handbook. Answer: Facts checked: guide/overview.md:233 (the 'Discord #faq (verbatim)' heading); guide/overview.md:235 ('Copied 2026-11-01 ... Text is unedited'); guide/overview.md:629 (next top heading, 'Pikmin Bloom Daily Guide'); CLAUDE.md:5 (Discord files local, overview.md tracked and published); git log -S'is tracked and published' (7e2e5da 2026-11-16, d474b98 2026-12-11); raw/build_handbook_html.py:17 (source D = Discord #faq) | b. Show the whole file, that section included | 2026-12-12 |

## History: owner actions done

| A | Pass | Action | Done |
|---|---|---|---|
| A1 | PB-3 | paste the finished event rows into the "wiki gallery" tab | dropped, not done: the owner is abandoning the spreadsheet ("don't bother updating the sheet") (2026-12-11) |
