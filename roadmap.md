# Pikmin Bloom guide — roadmap

One block per pass. Statuses: BACKLOG, IMPLEMENTED (NOT VERIFIED), VERIFIED, RETIRED, and for the
run queue QUEUE OPEN / QUEUE WAITING ON OWNER / QUEUE CLOSED. This repo has one run queue, PB-1;
new work gets the next PB number here and a row there.

#### PB-1 — Run queue: everything in this repo — S / Conf:H

Status: QUEUE OPEN
Approval: APPROVED 2026-12-11 (owner: "i think only 1 run queue is probably sufficient for this project")
Min agent: n/a (each row runs at its pass's Min agent)
Plan: plans/PB-1-run-queue.md
Filed: 2026-12-11

Sequencing pass, never built itself.

#### PB-2 — Decor checklist page with saving and a "copy my checklist" link — M / Conf:H

Status: VERIFIED
Min agent: medium Opus
Plan: plans/PB-1-run-queue.md, "Pass notes"
Filed: 2026-12-11

#### PB-3 — Every event Pikmin in the checklist, with wiki pictures — M / Conf:H

Status: VERIFIED
Min agent: medium Opus
Plan: plans/PB-1-run-queue.md, "Pass notes"
Filed: 2026-12-11

#### PB-4 — Decor checklist: in-game names and wording — S / Conf:H

Status: VERIFIED 2026-12-11 (375 px local, builder; live Pages deploy succeeded and the live checklist shows Sweet Shop, Expand all and the Pikipedia link)
Approval: PENDING
Built by: Claude Sonnet 5.5, 2026-12-11. Added an `id` column to the CSV (ids unchanged, id-to-n map proved identical), renamed places, decor and themes to in-game Title Case, "Expand all"/"Collapse all", "color" in all visible text, Pikipedia link in the intro. See the plan's Built section.
Dependencies: none
Min agent: medium Sonnet
Plan: plans/PB-4-checklist-names-and-wording.md
Filed: 2026-12-11

#### PB-6 — Decor checklist: event categories as in the game, with how and when each was available — M / Conf:H

Status: VERIFIED 2026-12-11 (375 px local, builder; live Pages deploy succeeded and the live checklist shows Wurst's "2026 Autumn Festival Event [Sep 2026]" line)
Approval: PENDING
Built by: Claude Opus 5.5, 2026-12-11. Event Pikmin regrouped into Pikipedia's 74 categories (Chess Piece "White"/"Black", Mahjong "Tile Set 1" to 4, Hanafuda "Card 1" onward, Playing Card suits, one category per Rosette) with each category's availability lines; new `tools/import_special_decor.py` fills the CSV's `available` column from the wiki page. Ids and permanent numbers unchanged. Mahjong Tile and Winter Sticker filled by hand. See the plan's Built section.
Dependencies: PB-4
Min agent: medium Opus
Plan: plans/PB-6-event-categories-and-availability.md
Filed: 2026-12-11

#### PB-5 — Decor checklist: complete badges, category icons, event sections and sub-labels — M / Conf:H

Status: VERIFIED 2026-12-11 (375 px and 1280 px, light and dark, local, builder; Pages deploy of 127e38d succeeded and the live checklist shows the "Event decor" divider, 74 event sections and 118 icons)
Approval: PENDING
Built by: Claude Opus 5.5, 2026-12-11. Complete counts are a filled green "✓ n/n" badge; every category title has its Pikipedia icon (CSS mask, yellow when complete; shown only once loaded, so a missing file leaves no gap); the "Events" group is now an "Event decor" divider with each of the 74 event categories its own collapsible section, theme label once under the title and availability lines one per line. Icon addresses live in the importer and the data file. Ids and permanent numbers unchanged (1082 ids, next 1082, identical to 848c05a). See the plan's Built section.
Dependencies: PB-6
Min agent: medium Opus
Plan: plans/PB-5-checklist-layout.md
Filed: 2026-12-11

#### PB-7 — Flower planting calculator, sharing the Big Flower helper's setup — M / Conf:H

Status: VERIFIED 2026-12-11 (375 px and 1024 px (the pane's widest), local, builder; the helper matched the live site step for step; Pages deploy of b33857e succeeded with 2581 tests and both live pages load the inlined files)
Approval: PENDING
Built by: Claude Opus 5.5, 2026-12-11. The engine is now `tools/bloom-engine.js` and step 2 "Your setup" is one component, `tools/planting-setup.js` (markup, look, controls, units, calibration, saved setup fields), used by the Big Flower helper and the new `/planting-calculator/`; the build inlines both into each page. The calculator turns a flower count (or `?flowers=N`) into petals, walking time, distance and nectar, with the fresh-ground caveat linking to the handbook's section 8 and the helper's notes. Both pages share the setup in `bloomPlanner.v1`. The helper matched the live site step for step at 375 px and 1024 px. See the plan's Built section.
Dependencies: none
Min agent: high Opus
Plan: plans/PB-7-planting-calculator.md
Filed: 2026-12-11

#### PB-8 — Event challenge helper: this month's stages, your stage saved, fewest days left — M / Conf:H

Status: VERIFIED 2026-12-12 (375 px and 1280 px, light and dark, local, builder; Pages deploy of d37d2c9 succeeded with 2581 + 22 tests and the live page shows 16 steps, 31 icons and stage days 1, 3, 4, 6)
Approval: PENDING
Built by: Claude Opus 5.5, 2026-12-12. New page `/event-challenge/` (`tools/event-challenge.html`, card on the index and in every link row) lists the December 2026 Holiday Event's 16 steps as data at the top of the page, as stage cards with a pink-to-red ribbon, alternating rows and a round colored icon per task. The stage and step picker is saved in `eventChallenge.v1` with the event name. `minDays` lives in `tools/event-challenge-days.js` (inlined at build), tested by `node tools/test_event_challenge.js`, which the deploy now runs; the page shows each step's days and the rest of the stage, and flower tasks link to the planting calculator with the count filled in. See the plan's Built section.
Dependencies: PB-7
Min agent: medium Opus
Plan: plans/PB-8-event-challenge-helper.md
Filed: 2026-12-11

#### PB-9 — Big Flower helper: full solver for the planting mix — M / Conf:M

Status: BACKLOG
Filed: 2026-12-12
The helper follows the Pikipedia flowchart's branches in order, with sliders to fine-tune. The owner asked for that
"for now/first, full solver later" (2026-11-10): a search over every mix the stock allows, not only the chart's branches.
Where it goes: `tools/bloom-engine.js` (the rules are `check()`, the branches `makePlans()`); tests in
`tools/test_bloom_engine.js`. Not designed and not approved to build.


#### PB-10 — Notes page: overview.md shown on the site, editable from a phone — M / Conf:H

Status: VERIFIED 2026-12-12 (375 px light and dark, desktop, live /overview/ 200 after Pages run on 38cb94a; builder; eyes-only look by owner welcome)
Plan: plans/PB-10-notes-page.md
Built by: Claude Sonnet 5.5, 2026-12-12
Filed: 2026-12-12
Owner (2026-12-12): "while i am away from my computer, i want to be able to manually edit the content from overview.md
and have it update and display live and formatted as a link off of my guide ... appropriate styling ... including
collapsible sections."
Q5 a (owner, 2026-12-12): built with the site — `tools/build_site.py` renders `guide/overview.md` to `/overview/`
with a new small converter, because every other page is published that way and a deploy takes 20–35 s.
Q6 b (owner, 2026-12-12): the whole file shows, the verbatim Discord #faq section (overview.md:233) included.
Defaults chosen (any option): each `#` heading is a collapsible section, closed on first load, with its `##`–`#####`
headings nested and collapsible inside; tables scroll in their own box; light and dark follow the phone; an
"Edit on GitHub" link at the top opens `guide/overview.md` in GitHub's editor; a card on the index and the link row.
Alternative: sections open by default.
Min agent: medium Sonnet

#### PB-11 — Event challenge helper: tap to pick your step, day column, three styles, laps to month end, rewards — L / Conf:H

Status: VERIFIED 2026-12-12 (375 and 1280 px, light and dark, all four styles, local `_site`; tests and build pass; Pages deploy succeeded and the live page shows the rewards)
Verified by: Claude Opus 5.5, 2026-12-12 (builder)
Approval: PENDING
Built by: Claude Opus 5.5, 2026-12-12 (stage A: criteria 1 to 5 and 8; stage B: rewards, criteria 6 and 7; criteria renumbered, there was no 6). Stage B: under each step a tap-to-open "Rewards" line shows each mission's six-prize wheel (Pikipedia's usual pools, with its icons), each stage shows what everyone gets for finishing it and the Premium Event Pass extras, and the pity rule and source link appear once. December's 31 missions all match the wiki table. "Rest of the month" adds the reward wheels and the sure rewards by 31 Dec (everyone, and Premium separately). Stage A: The pickers are gone: each step row is a button that marks where you are (saved in `eventChallenge.v1`, which now also keeps a lap number, set with − / +). Each stage has a slender day column at the right with the stage total at its foot. A saved "Style" switch offers Event card, Compact list, Checklist and Timeline. A "Rest of the month" panel shows the furthest lap, stage and step by 31 Dec, stages finished, multiples of 4 and the date each stage finishes, from `furthest()` in `tools/event-challenge-days.js` (16 new tests). See the plan's "Built, stage A" section.
Dependencies: PB-8
Min agent: medium Opus
Plan: plans/PB-11-event-challenge-redesign.md
Filed: 2026-12-12

#### PB-12 — Decor map: decor categories within 10 km of a point, from OpenStreetMap and Foursquare, plus detector finds — L / Conf:M

Status: VERIFIED 2026-12-19 except Foursquare (live /decor-map/ at 500 px after Pages run on 7b7ad13: Ithaca NY loaded all four OpenStreetMap parts, 1,513 places, with outlines; tap gave "what's here"; a find was saved and survived a reload; Manhattan's first part gave 20,230 places. Not checked: Foursquare, which needs the owner's key (C5); the phone's own location button; a full load of a city as dense as Manhattan)
Verified by: Claude Fable 5.2, 2026-12-19 (builder)
Approval: PENDING
Built by: Claude Fable 5.2, 2026-12-19
Min agent: medium Opus
Filed: 2026-12-19
Owner (2026-12-19): "Build a web app for me similar to pikimap and Sprotter that allows me to ingest the same data
That Pigpen bloom uses in order to detect categories for seedling types, which is from OpenMap and Foursquare, allow
me to also indicate manually by using my detector things that appear in a given area ... only focus on ingesting
within a 10-mile radius of a given point at any time. This will be a tool just for me at first." Then: "Change it
from within 10 miles to within 10km, which I think is the value used in game. Add it as another subpage from my
Pikmin bloom guide repo/live guide and push it now".
Built: `tools/decor-map.html`, served at `/decor-map/`, with a card on the index; `tools/test_decor_map.js`.
Sources: OpenStreetMap tags per category from https://www.pikminwiki.com/Decor (read 2026-12-19), which also names
OpenStreetMap and Foursquare as the game's data sources. ❓ The 10 km radius is the owner's recollection of the game's
value; no source found. ❓ The game's Foursquare category mapping and its detection radius are not published.
Defaults chosen: Foursquare places are matched by category name (approximate); tags not in the wiki table (museum,
gallery, cosmetics, confectionery, coffee_shop, burger) are guesses, off by default; "what's here" radius 40 m,
a setting; finds and the Foursquare key stay in the visitor's browser; the page is a full document copied as is,
with its own link back instead of the shared link row. Alternative: a proxy for Foursquare if it refuses browser
calls (C5).

#### PB-13 — Event challenge helper: January 2027 event — S / Conf:H

Status: VERIFIED 2027-01-01 (53 event tests and the build pass; the January page viewed at 375 px on local `_site`, no sideways overflow; the live page holds the January text after the deploy)
Verified by: Claude Sonnet 5.6, 2027-01-01 (builder)
Built by: Claude Sonnet 5.6, 2027-01-01 (owner's message; also adds the Community Day and event dates)
Dependencies: PB-11
Min agent: medium Sonnet
Plan: plans/PB-13-january-event.md
Filed: 2026-12-22

#### PB-14 — Event challenge helper: months, petal icons, narrow card, clearer rewards; index icons — M / Conf:H

Status: VERIFIED 2026-12-24 (all five styles viewed in dark mode at 375 px: the event card on local `_site`, the other four on the live page; in light mode the narrow card viewed at 375 px and the event card at 1000 px; no sideways overflow in any style at 375 px; 51 event tests and the build pass)
Verified by: Claude Opus 5.6, 2026-12-24 (builder)
Approval: APPROVED 2026-12-24 (owner, after a phone look: "at a glance the PB-14 changes seem fine")
Built by: Claude Opus 5.6, 2026-12-24
Dependencies: PB-11
Min agent: medium Opus
Filed: 2026-12-24
Owner (2026-12-24): check last month's data against Pikipedia and use its table as the estimate for upcoming months;
always open on the running month, with a control for a previous or the upcoming one; the Detector / Weekly Challenge
Ticket / Planting Accelerator / Single-Use Slot reward as one row each under "One of the following:"; in-game petal and
nectar icons with a switch; a narrow event card with the stage as a wide first row; the Premium Event Pass always on
its own line; on the index, this helper first and an icon by each header.
Checked: November and December 2026, all 31 missions each, against their official images on Pikipedia
(`File:PB 5th Anniversary Event Challenge missions.png`, `File:PB 2026 Holiday Event Challenge missions.png`), and the
reward table re-read: no discrepancy.
Built: `tools/event-challenge-data.js` (months, flowers, usual missions, rewards) used by the page and the tests.
Defaults chosen: phones open in the narrow card until a style is picked (alternative: the event card); any month
without published missions shows the estimate with a note; a mission in a color the flower does not have says "color not
known yet" (June and August 2026 swapped colors, with no fixed rule); any-color missions show every color's bottle;
seasonal nectar shows the plain nectar icon, as no source names the flower.

#### PB-15 — Gift expedition planner: route, catch-up time and best send time while you travel — L / Conf:M

Status: VERIFIED 2027-01-02 (55 solver tests and the build pass; local `_site` used at 375 px light and 1280 px dark: example, place search, same-name towns, the game's time, added stops, error messages, slider and buttons; no sideways overflow at 375 px. Not checked: the phone's own location button, and the speeds against the game, C8)
Verified by: Claude Opus 5.6, 2027-01-02 (builder)
Approval: PENDING
Built by: Claude Opus 5.6, 2027-01-02
Dependencies: none
Min agent: medium Opus
Filed: 2027-01-02
Owner (2027-01-02): a calculator for decor gift expeditions while travelling: a tested solver, place search, trip builder,
route map, send-time slider and a comparison of send times; "check the existing codebase first to match our UI framework".
Built: `tools/expedition-planner.html` at `/expedition-planner/`, `tools/expedition-solver.js`, `tools/test_expedition_solver.js`.
❓ The Pikmin speeds are the owner's figures; no published source was looked for.
Changed from the request:
1. Plain JavaScript with JSDoc types, not TypeScript and React: the site has neither, and no build tool for them.
2. Place search runs on Find, not while typing: OpenStreetMap's public search service does not allow autocomplete.
3. Trips take landing times only, no departure times: the model moves you when you land.
4. A stop under 24 hours counts as a layover (purple, skipped by "On landing in").
5. The game's time also moves the gift's pin to the exact distance, so the way back agrees with it. A time that is off
   by more than 10% of the distance (and more than 80 km) is not used, and the page says so.
6. The run out is a dark dashed line, drawn over the way back, so it shows where both follow the same path.
