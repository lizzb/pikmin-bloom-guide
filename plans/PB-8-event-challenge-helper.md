# PB-8 — Event challenge helper: this month's stages, your stage saved, fewest days left

Queue: [PB-1](PB-1-run-queue.md), phase 3. Filed 2026-12-11. Waits on PB-7 (links flower tasks to the calculator).

## Owner's words

"add another separate helper page that includes the event list of tasks for the current month (for now) and allows a user to choose which tier they are on and have that value saved in the browser between sessions ... it should be styled somewhat similarly to the image on this page, if possible, but don't try too hard/make it too fancy, just be evocative of the image (eg. don't try to do sizing and shades, but do include icons if possible) ... create a function to calculate the minimum number of days each step can take and the entire tier as a whole can take. the limiting factor is that you only have 3 mushroom tickets per day - any other task can be accomplished within a day, though note also that planting large numbers of flower can take time"

## December 2026 tasks (2026 Holiday Event, 1 to 31 Dec 2026)

As the owner pasted them, matching the official image (`https://pikminbloom.com/en/news/dec26-holidayevent`):

| Stage | Step | Tasks |
|---|---|---|
| 1 | 1 | Walk 1000 steps |
| 1 | 2 | Grow 2 Pikmin |
| 1 | 3 | Complete 2 expeditions |
| 1 | 4 | Plant 1000 flowers; Destroy 2 mushrooms |
| 2 | 1 | Walk 2000 steps |
| 2 | 2 | Plant 1000 flowers; Destroy 2 mushrooms |
| 2 | 3 | Grow 3 Pikmin; Destroy 3 mushrooms |
| 2 | 4 | Plant 500 wood sorrels; Destroy 4 mushrooms |
| 3 | 1 | Walk 2000 steps; Complete 2 expeditions |
| 3 | 2 | Plant 1500 white primroses; Destroy 3 mushrooms |
| 3 | 3 | Plant 1500 red primroses; Destroy 4 mushrooms |
| 3 | 4 | Plant 1500 yellow primroses; Plant 2000 red wood sorrels; Destroy 5 mushrooms |
| 4 | 1 | Complete 3 expeditions; Destroy 3 mushrooms |
| 4 | 2 | Plant 2000 white wood sorrels; Destroy 4 mushrooms |
| 4 | 3 | Plant 2000 yellow wood sorrels; Plant 1000 blue primroses; Destroy 4 mushrooms |
| 4 | 4 | Plant 2000 blue wood sorrels; Plant 2500 primroses; Destroy 5 mushrooms |

## Look (from the official image)

Each stage is a card with a colored ribbon on the left ("Stage 1" ... in white, pinks getting redder from stage 1 to 4), its four steps as numbered rows with alternating pale yellow and white backgrounds, and each task as a small round icon plus text. Icon colors: steps green (footprint), grow orange (sprout), expeditions teal (drone), planting pink (flower), mushrooms red (mushroom). The wiki has no task icons, so these are small inline SVG drawings. No exact sizes or shades.

## Design

1. Page `/event-challenge/` (`tools/event-challenge.html`, card on the index, in the link row). The month's tasks are data at the top of the page (`EVENT = {name, start, end, stages: [[step tasks]]}`), so next month is a data edit; tasks have a kind (`walk`, `grow`, `expedition`, `plant`, `mushroom`) and a count, and plant tasks a flower and color when given.
2. "Where are you?" picks stage and step (default Stage 1, Step 1). Saved in the browser (`eventChallenge.v1`, with the event name, so a new month starts fresh). Done steps fade; the current step is highlighted.
3. Fewest days, as a pure function `minDays(steps, ticketsPerDay = 3)` with tests (`node tools/test_event_challenge.js`, run in the deploy workflow): steps are done in order; a mushroom task needs one ticket per mushroom; any other task fits in the day it starts; a step's tasks run together; up to 3 tickets a day. The page shows, per step, the days it adds, and for the stage as a whole, starting from the chosen step today. Example: Stage 4 from step 1 = 3 + 4 + 4 + 5 = 16 mushrooms, at most 3 a day; the function must give the true minimum given that a step's mushrooms only count once that step is open.
4. Flower tasks link to the planting calculator with the number filled in (`/planting-calculator/?flowers=2000`), and a note says large planting tasks can take longer than a day.
5. Stages after 4: not listed. The page says the shop notes mention stages 8, 12, 16, and that this page covers stages 1 to 4.

## Acceptance criteria

1. All 16 steps and their tasks show exactly as in the table above, with an icon each.
2. The chosen stage and step survive a reload.
3. `minDays` tests cover: no mushrooms (1 day), one step with 5 mushrooms (2 days), consecutive steps sharing a day's tickets, and Stage 4 whole.
4. The page shows days per step and for the rest of the stage.
5. Checked at 375 px and desktop width.

## Defaults chosen

- Unused mushroom tickets do not carry over to the next day; alternative: they build up.
- "Tier" means stage, and the picker also takes the step; alternative: stage only.
- A day is a calendar day starting today, counted as day 1.

## Facts checked

The owner's pasted table (this plan, above) against the official image `https://lh3.googleusercontent.com/xZXnzRIzPO3QPq4bwCneytnVzlOc85IAs-VlmCwBDFTYrYR3-63egc37dgyiJix3z56e89fTuuGr6OhffhJapfKdYZa330zzy7r615DYMA=e365-pa-nu-w1700` (same 16 steps, looked at 2026-12-11); `https://pikminbloom.com/en/news/dec26-holidayevent` (dates 1 to 31 Dec 2026; "4th stage and any subsequent stages that are a multiple of 4"); MediaWiki file search for task icons (none found, 2026-12-11).

## Size

M. Min agent: medium Opus.

## Built

2026-12-12, Claude Opus 5.5.

- Page `tools/event-challenge.html`, served at `/event-challenge/`; `EVENT` (name, dates, source, `stages`) is the first script on the page. Index card and link row from `tools/build_site.py`.
- `minDays(steps, ticketsPerDay = 3)` in `tools/event-challenge-days.js`, inlined by the build like `tools/bloom-engine.js`. It spends every ticket as early as possible (greedy), which is the true minimum under the rules above. It returns, per step, the day it opens, the day it is done and the days it adds (end minus the previous step's end; the adds sum to the total).
- Tests: `node tools/test_event_challenge.js` (22 checks), run by `.github/workflows/pages.yml` before the build.
- Fewest days for each whole stage from step 1, today as day 1 with 3 tickets:

| Stage | Mushrooms per step | Step done on day | Days |
|---|---|---|---|
| 1 | 0, 0, 0, 2 | 1, 1, 1, 1 | 1 |
| 2 | 0, 2, 3, 4 | 1, 1, 2, 3 | 3 |
| 3 | 0, 3, 4, 5 | 1, 1, 3, 4 | 4 |
| 4 | 3, 4, 4, 5 | 1, 3, 4, 6 | 6 |

- Defaults built as listed above. Also: the chosen step counts as not started (no partial progress inside a step); earlier stages and steps fade; a "done by" date shows, with a warning if it falls after 31 Dec. Task counts show as in the table (1000, not 1,000).
- Regression test: none, because this is a new feature, not a fix.
