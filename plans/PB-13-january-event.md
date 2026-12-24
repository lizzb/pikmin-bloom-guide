# PB-13 — Event challenge helper: January 2027 event

Queue: [PB-1](PB-1-run-queue.md), phase 6. Filed 2026-12-22 at the owner's OK ("ok all", close-out). Not before 2027-01-01: the December missions were only published on the event's first day.

## Changed by PB-14 (2026-12-24)

The event data moved to `tools/event-challenge-data.js`, and January already shows as an estimate (crocus, with moth orchid as the second flower). What is left for this pass, once the missions are out: compare them with the estimate, add `'2027-01': {name, source}` to `EVENTS` (with its own `stages` if they differ from the usual pattern; at least the "2000 red" mission of Stage 3 Step 4 must, as there is no red crocus), and remove January from `FORECASTS`. Criteria 3 (December stays selectable) and 4 (a saved step per month) are already met.

## Why

The owner asked for the current month's tasks "for now" (PB-8). The page holds December only, so from 1 January it says the event has ended.

## Acceptance criteria

1. `EVENT` in `tools/event-challenge.html` holds the January event: name, dates, source link and every stage, step and task, as on its page at `https://pikminbloom.com/en/news` and in its mission image. No task is guessed; if the missions are not out yet, stop and say so.
2. `REWARDS` in the same file is checked against January's missions; any step that differs from Pikipedia's table shows the page's existing "may differ" note.
3. December's event data is kept in `archive/` (repo rule: archive, never delete).
4. A saved December stage and step does not carry over to January (`eventChallenge.v1` holds the event name).
5. "Rest of the month" counts to January's end date, and no visible text still names December.
6. `node tools/test_event_challenge.js` passes; a test that reads December's data is updated with hand-worked numbers. The live page is checked at 375 px.

## Facts checked

`tools/event-challenge.html:5` (comment on the `EVENT` block: "Next month: edit this block only"); `https://pikminbloom.com/en/news/dec26-holidayevent` ("Missions for the event will be published here on the day the event starts", read 2026-12-11).

## Size

S. Min agent: medium Sonnet.
