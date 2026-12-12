# PB-11 — Event challenge helper: tap to pick your step, day column, three styles, laps to month end, rewards

Queue: [PB-1](PB-1-run-queue.md), phase 4. Filed 2026-12-12 from the owner's message. Builds on PB-8 (PB-9 and PB-10 are other work) (`tools/event-challenge.html`, `tools/event-challenge-days.js`).

## Owner's words

- "restructure the event challenge helper so that the day count is its own slender column at the right of each section"
- "allow the user to choose which stage/step they are on by selecting it, not awkwardly choosing from dropdowns"
- "i realize you likely took the formatting as inspiration from the blog post/image but it looks awkward, give 3 other styles that i can toggle between for this page"
- "if you can find it, also include information about rewards from each step/stage - some of them are random from a pool, but some of them are the same for all players"
- "note that these stages are not limited to 1 per month, you can complete them as many times as possible (and you should) - include extra information about how far you can possibly get from today's date until the last date of the month"

## Fact

After stage 4 the player goes back to stage 1 and starts again: Pikipedia, Event Challenges, "Upon completing the fourth stage, the player will reset to the first stage and restart the process." The official page also mentions rewards at the 8th, 12th and 16th stages (`https://pikminbloom.com/en/news/dec26-holidayevent`).

## Rewards: what Pikipedia says

`https://www.pikminwiki.com/Event/Event_Challenges?action=raw`, read 2026-12-12:
- "The following table shows the general event challenge structure and the reward pools for each mission for January 2025 onward": per stage, step and mission, a pool of six rewards (Event Currency amounts, Gold Seedling, Huge Seedling, seasonal petals, Detector / Weekly Challenge Ticket / Flower Planting Accelerator / Single-Use Slot, Mushroom Recharge Ticket, Fruit Syrup Bottle). Each finished mission spins a wheel over its pool; "each prize is predetermined".
- Pity: "If seven spins of the roulette wheel are done without receiving a Seedling, the next wheel opened is guaranteed to be a pity wheel, with the only possible reward being a Gold Seedling."
- Every player, each stage: "Upon completion, the challenge stage will advance, awarding the player a Gold Seedling for the event's Special Decor Pikmin and some seasonal nectar." The December news page: "when the Big Flower at the center of the stage blooms, you're guaranteed to receive a Gold Seedling on top of the random rewards."
- Premium Event Pass holders: extra seasonal nectar per stage, and a Gold Seedling of a chosen color at stage 4 and every multiple of 4 (news page).
- "Reward doubling" table: most rewards can be doubled for coins (Gold Seedling 480, Huge Seedling 399 ...).

## Acceptance criteria

1. Each stage card has a slender right-hand column, one cell per step row, holding that step's day count (for example "day 1", "days 1–3"); the stage total sits at the foot or head of that column. No day text is mixed into the task cells.
2. The stage and step pickers (dropdowns) are gone. Tapping a step row makes it "where I am": it is highlighted, earlier steps fade, and the choice is saved as before (`eventChallenge.v1`). The row is a real button (keyboard and screen reader can use it, `aria-pressed` or `aria-current`).
3. A style switch with four choices: the current one ("Event card") plus three new styles, each clearly different in layout and look, not only color. The choice is saved in the browser. All four keep the icons, work in light and dark mode, and fit at 375 px.
4. A "Rest of the month" panel: from the chosen step today until the event's last day (31 Dec 2026, 23:59 local), how far you can get at most, given at most 3 mushroom tickets a day and stages looping 1 → 4 → 1. It shows: the furthest stage and step you can reach by the end date (counting laps, e.g. "lap 3, Stage 2, Step 3", and the overall stage number, e.g. "stage 10"), how many full stages you can complete (Gold Seedlings), how many stages that are multiples of 4 you can reach (the extra Premium Event Pass Gold Seedling), and the date each stage would finish at the fastest pace. Mushrooms are the only limit counted; the panel says so and notes that big planting steps can take longer than a day.
5. A pure function for criterion 4 in `tools/event-challenge-days.js` (for example `furthest(steps, fromStage, fromStep, daysLeft, ticketsPerDay)`), with tests in `tools/test_event_challenge.js`: from Stage 1 Step 1 with 20 days left (12 to 31 Dec); with 1 day left; from Stage 4 Step 4; and one lap's day count (the four stages need 2 + 9 + 12 + 16 = 39 mushrooms).
6. Rewards: each step shows its reward pool (the six items, with icons or short names; for a step with two or three missions, one pool per mission), marked "random, one of these". Each stage shows what every player gets for finishing it (Gold Seedling for the event decor and seasonal nectar), and the Premium Event Pass extras, marked "same for everyone" / "Premium pass". The pity rule shows once. Pools come from the wiki's general table (January 2025 onward), matched to December's missions by stage, step and mission order; where December's mission list differs from the table (count or kind), the page says the pool is the usual one and may differ, and the plan's Built section lists those steps. Pools are data at the top of the page next to the tasks. A source line links the wiki section. Rewards fit in the chosen style without crowding the task text (for example a tap-to-open line under each step).
7. "Rest of the month" (criterion 4) also counts the rewards every player is sure to get by the end date: Gold Seedlings from stages finished, plus Premium extras shown separately.
8. Today's date comes from the device clock; after the event's end date the panel says the event has ended.

## Defaults chosen

- The current look stays as one of the four styles ("Event card"); alternative: drop it and keep only three.
- The three new styles: "Compact list" (plain rows, no cards, thin dividers), "Checklist" (each step a row with a tick-style marker, stages as headings) and "Timeline" (a vertical line with stages as points and steps along it); alternative: owner names others after seeing them.
- Mushrooms are the only limit in "Rest of the month"; alternative: let the user enter a daily flower budget.

## Facts checked

`https://www.pikminwiki.com/Event/Event_Challenges?action=raw` line 6 ("Upon completing the fourth stage, the player will reset to the first stage and restart the process", read 2026-12-12); `https://pikminbloom.com/en/news/dec26-holidayevent` (1 to 31 Dec 2026; extra Gold Seedling at stage 4 "and any subsequent stages that are a multiple of 4"); `https://www.pikminwiki.com/Event/Event_Challenges?action=raw` reward table and "Reward doubling" (lines 12 to 372, read 2026-12-12); `plans/PB-8-event-challenge-helper.md` (the 16 steps; mushroom counts 2; 2, 3, 4; 3, 4, 5; 3, 4, 4, 5).

## Size

L in one stage would be too big, so two stages: Stage A = criteria 1 to 5 and 8 (layout, tap to pick, styles, rest of the month); Stage B = criteria 6 and 7 (rewards). Min agent: medium Opus.

## Built, stage A

2026-12-12, Claude Opus 5.5. Criteria 1 to 5 and 8 (numbered 9 until stage B closed the gap at 6). Rewards (6, 7) are stage B: each row has an empty line under the button (`.xtra`, which holds the planting links today) for the rewards line.

- `tools/event-challenge-days.js`: `furthest(stages, fromStage, fromStep, daysLeft, ticketsPerDay = 3, fromLap = 1)` (same ticket rules as `minDays`, stages loop 1 → 4 → 1) and `daysLeftIn(todayISO, endISO)`.
- `tools/test_event_challenge.js`: 38 tests (22 before), numbers worked by hand in the comments.
- `tools/event-challenge.html`: tap-to-pick rows (buttons with `aria-pressed`, focus kept after a tap), day column, four styles saved as `eventChallenge.style`, the Rest of the month panel.

Rest of the month from Stage 1 Step 1 on 12 Dec (20 days, 60 tickets): by 31 Dec lap 2, Stage 3, Step 4 (stage 7), with 3 of its 5 mushrooms done; 6 stages finished (6 Gold Seedlings), 1 of them a multiple of 4 (stage 4); 27 steps done. Stages finish on 12 Dec (stage 1, today), 15 Dec (2), 19 Dec (3), 24 Dec (4), 25 Dec (5) and 28 Dec (6). One lap is 39 mushrooms, 13 days.

Other checked cases: 1 day left from Stage 1 Step 1 reaches Stage 2 Step 2 (1 of 2 mushrooms); from Stage 4 Step 4 with 20 days, lap 3, Stage 3, Step 3 (stage 11), stages 4 to 10 finished, 2 multiples of 4.

Defaults chosen:
- A lap number (− / +, saved with the step, older saves read as lap 1) so the overall stage number and the multiples of 4 are right for players already past stage 4; alternative: always assume lap 1.
- In the day column, your stage counts from your step with today as day 1 and earlier steps say "done"; other stages count as if started fresh; alternative: count every later stage on from today.
- `?today=YYYY-MM-DD` in the address overrides the device date, for checking the page on other dates; alternative: no override.
- Before 1 Dec the panel counts from the first day of the event.

## Built, stage B

2026-12-12, Claude Opus 5.5. Criteria 6 and 7; the criteria were renumbered (old 7, 8, 9 are now 6, 7, 8).

- `tools/event-challenge.html`: a `REWARDS` block under `EVENT` (five pools A to E and, per stage, step and mission, `[kind, count, pool]`, from Pikipedia's general table read 2026-12-12). Under each step a closed "Rewards: random, one of these" line opens to one pool per mission as chips (same prizes grouped, "×4"), with Pikipedia's icons from `pikmin.wiki.gallery` (addresses from one MediaWiki `action=parse` call). Under each stage a "same for everyone" line and the Premium Event Pass extras (Stage 4: also the chosen-color Gold Seedling at stages 4, 8, 12 …). The pity rule and the source link (Pikipedia, Event wheel rewards) sit once above the stages. Open reward lines stay open when you tap a step.
- The page checks each step's pools against this month's tasks (number of missions, kind and count in order); where they differ the line says "usual pools; this month may differ" with a note inside. December 2026 matches the table at every step (all 31 missions, including the three-mission steps 3-4, 4-3 and 4-4, with wood sorrel as the Flower of the Month and primrose as the secondary flower), so no December step shows the note. Checked in the browser by changing a task count and removing a mission: the note showed on those two steps only.
- Rest of the month: a "reward wheels" count (one per mission in the steps done; `missionsDone` added to `furthest()`, 3 new tests, 41 in all) and "Sure rewards by Dec 31": everyone's Gold Seedlings and nectar per stage finished, and the Premium extras separately.

Steps whose pools differ from the wiki table this month: none.

Defaults chosen:
- Event currency is called "event currency" with a plain coin mark, since its name and icon change each month; alternative: name this month's currency in `EVENT`.
- Nectar amounts are not given (no source found); alternative: add them when a source has them.
- Rewards are closed by default; alternative: open.

