# PB-7 — Flower planting calculator, sharing the Big Flower helper's setup

Queue: [PB-1](PB-1-run-queue.md), phase 3. Filed 2026-12-11.

## Owner's words

"create a small side page/mini app that enables you to roughly calculate how long/fast you need to walk and how many petals you need based on your squad size in order to get a specified number of flowers planted. leverage the content that is already implemented on the Big Flower Bloom Planner in section 2 "your setup" - do not reimplement anything, reuse the exact set of functionality so that if it later code changes/improvements are made, they impact both tools. allow the user to adjust squad size, walking speed (in either metric or imperial), planting efficiency - and allow them to input the number of flowers needed. the output should be the number of petals needed and how long they will need to walk (assuming they are always covering new ground/not walking over areas they have walked on <5m prior, make sure that caveat is listed and linked to any relevant help text)"

## What exists

- Section 2 markup: `tools/bloom-planner.html:168-190` (units, squad, speed, efficiency, petals per nectar, readout, ground picture, calibration).
- Its logic: `renderSetup` (`:736`), `renderViz` (`:749`), the units helpers (`:708-715`), the event handlers (`:950`, `:977`).
- The model: `plantingModel` (`:284`), `tierRows` and `pickTier` (`:487`, `:501`), all between the `/*ENGINE-START*/` and `/*ENGINE-END*/` markers (`:214`, `:669`), which `tools/test_bloom_engine.js:4-6` reads.
- Saved under `bloomPlanner.v1` (`:675`).

## Design

1. Move the engine out of the page into `tools/bloom-engine.js`, and section 2 (markup, CSS, render and handlers) into `tools/planting-setup.js`, a component with `mount(element, state, onChange)`. `tools/build_site.py` inlines both into each page that uses them, so pages stay single files. The test reads `tools/bloom-engine.js` directly.
2. The Big Flower helper uses the component for its section 2 and behaves exactly as now (same tests pass, same saved data).
3. New page `/planting-calculator/` (`tools/planting-calculator.html`, a card on the index and in every page's link row): the same setup component, plus "Flowers to plant" (number; prefilled from `?flowers=` so PB-8 can link to it). The calculator leaves out the Big Flower circle, which only the helper needs.
4. Output: petals needed (`ceil(flowers / flowers per petal)` from `plantingModel`), time walking (petals × seconds per petal for the squad), distance at the chosen speed, and nectar for those petals at the chosen petals-per-nectar. When `pickTier` finds that a smaller squad uses fewer petals, one line says so.
5. Caveat under the result: "Assumes you always walk on fresh ground. A spot you planted in the last 5 minutes grows nothing new, so out-and-back routes need more petals." It links to the handbook's planting section (`/handbook/#s8`, which says one flower per 5 x 5 m cell and no replanting for 5 minutes) and to the helper's own notes.

## Acceptance criteria

1. One copy of the setup code: `grep` finds `renderSetup` and `plantingModel` defined once in `tools/`, and both pages' built HTML contain them.
2. `node tools/test_bloom_engine.js` passes, and the deploy workflow still runs it.
3. The Big Flower helper looks and works as before at 375 px (setup, plan, schedule, picture, calibration).
4. The calculator: changing squad, speed (metric and imperial), efficiency or flowers updates petals, time and distance at once. Example to check by hand: 40 Pikmin, 5 km/h, 85%, 1000 flowers.
5. Setup values are shared: change squad size on one page and the other shows the same value after reload.
6. The caveat and both links show under the result.

## Defaults chosen

- The two pages share one saved setup (squad, speed, units, efficiency, calibration); alternative: each page saves its own.
- Units choice is shared too.

## Facts checked

`tools/bloom-planner.html:168-190` (section 2 markup), `:214` and `:669` (engine markers), `:284` (`plantingModel`), `:487` and `:501` (`tierRows`, `pickTier`), `:675` (saved key), `:736` (`renderSetup`); `tools/test_bloom_engine.js:4-6` (engine read from the page); `guide/handbook-skeleton.md:363` (5 x 5 m cells, no replanting for 5 minutes) and `:376` (don't return within 5 minutes).

## Size

M. Min agent: high Opus (shared code across two pages).
