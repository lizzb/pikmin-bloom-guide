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

## Built

2026-12-11, Claude Opus 5.5.

- `tools/bloom-engine.js`: the engine, moved unchanged out of `tools/bloom-planner.html` (the `/*ENGINE-START*/` and `/*ENGINE-END*/` markers are gone), plus `fmt` (moved from the helper's page script) and `plantingCalc(n, squad, speedKmh, eff, fppOv, ppn)`: petals = `ceil(n / plantingModel(...).fpp)`, time = petals × the squad's seconds per petal, distance = speed × time, nectar = `ceil(petals / ppn)`, and `fewer` = the `pickTier` row when a smaller squad needs fewer petals.
- `tools/planting-setup.js`: step 2 "Your setup" as one component, `PlantingSetup.mount(element, state, onChange, {n, viz})`, holding the markup, the render (`renderSetup`, `renderViz`), the handlers, the unit helpers, the calibration and the saved setup fields (`KEY`, `FIELDS`, `defaults`, `clean`, `pick`, `loadSetup`, `saveSetup`). Its CSS is the shared look (colors, type, cards, controls, ground picture) moved out of the helper's style element; it is added to the head when the script runs, before the page's own style, so the cascade order is the same as before.
- `tools/bloom-planner.html`: loads both files with `<script src>` in the head and mounts the component in step 2 (`{n: 2, viz: true}`); the setup handlers, unit helpers, `renderSetup`, `renderViz` and the setup CSS were removed from the page. "Clear saved data" now resets the saved state in place. If the saved entry has setup fields but no species key (only the calculator has saved), the helper keeps that setup and starts the rest fresh; any entry with a species loads exactly as before.
- `tools/planting-calculator.html` (`/planting-calculator/`): card 1 "Flowers to plant" (prefilled from `?flowers=N`, else 1000; not saved) with the result under it: petals, walking time, distance (km or mi from 1 km / 0.1 mi), nectar at the chosen petals per nectar, the flowers those petals plant, the smaller-squad line, a too-fast warning, and the caveat linking to `../handbook/#s8` (section 8 "Planting flowers and Big Flowers") and `../big-flower-helper/#h-notes` ("Before you go"). Card 2 is the component without the ground picture. A pill at the bottom shows petals and time while the result is scrolled away.
- `tools/build_site.py`: `inline_scripts()` replaces each `<script src="x.js"></script>` with the file from `tools/` (the build stops if a file contains `</script` or `</style`), so both built pages stay single files; the calculator has a card and is in every page's link row. `tools/test_bloom_engine.js` reads `tools/bloom-engine.js`; `.github/workflows/pages.yml` is unchanged and still runs it. README updated.
- Raw files: `tools/bloom-planner.html` and `tools/planting-calculator.html` still work opened from `tools/` (served with `python3 -m http.server --directory tools`, checked), because the two scripts sit next to them.

Example (40 Pikmin, 5 km/h, 85%, 1000 flowers, no calibration): 6 cells × 1.389 m/s ÷ 5 m × 10 s = 16.67 cells per petal (under the squad's 30), × 0.85 = 14.17 flowers per petal; 1000 ÷ 14.17 = 70.6, so **71 petals**; 71 × 10 s = **11 min 50 s**; 710 s × 1.389 m/s = **986 m** (0.61 mi); **71 nectar** for leaf or flower Pikmin, **36** for budded ones; 71 petals plant about 1,006 flowers. The page and the tests give the same numbers.

Default chosen: the flowers box starts at 1000 when there is no `?flowers=`, and is not saved; alternative: remember the last count.
Default chosen: the result sits in card 1 above the setup, with a bottom pill while it is off screen; alternative: the result after the setup card.
Default chosen: the calculator keeps the setup readout, including "flowers per 80 m pass" (the Big Flower circle's width), unchanged, so the component stays one copy; only the ground picture is left out, as the Design says.
Note: with the current model a smaller squad never needs fewer petals (every squad size plants 12 × speed in m/s per petal until it fills its rectangle, and bigger rectangles fill later), so the smaller-squad line is built but does not show today; it will if the model changes.
Regression test: none, because this is a new feature, not a fix; 13 new engine tests cover `plantingCalc` (the example, nectar for buds, calibration, squad intervals, zero and exact multiples).

Checks (local, `_site` served on 127.0.0.1:8791, Browser pane at 375 px and 1024 px, the pane's widest):
1. `grep` in `tools/`: `function renderSetup` and `function renderViz` only in `planting-setup.js`, `function plantingModel` only in `bloom-engine.js`; both built pages contain both. Checked.
2. `node tools/test_bloom_engine.js`: 2581 passed (2568 before + 13). The deploy of b33857e ran it ("2581 passed, 0 failed") and succeeded. Checked.
3. Helper against the live site (before this change), same empty saved data, at 375 px: page text, guide, ground picture and saved data were identical after each of 17 steps (squad buttons and slider, units both ways, speed buttons and slider, efficiency, bud, calibration use and clear, too fast, species, color, fine-tune slider, stock button), and 27 elements' computed styles matched; at 1024 px the default page, 18 elements' styles and sizes and the picture matched. Only change: the link row gains "Planting calculator" (two lines at 375 px). Saved data with a calibration, imperial units and a chosen plan loaded unchanged; "Clear saved data" still resets everything. Checked.
4. Calculator: each of squad (slider and buttons), speed (metric and imperial, slider and buttons), efficiency, petals per nectar, calibration and flowers changed the result at once; the example gave 71 petals, 11 min 50 s, 986 m, 71 nectar (36 for buds). Checked.
5. Squad changed on the calculator showed on the helper after reload, and the reverse; the helper's species, stock and plan were kept; a setup saved only by the calculator loads in the helper. Checked.
6. The caveat and both links show under the result; the handbook link lands on section 8, the helper link on "Before you go". Checked.
No console messages and no sideways scrolling on either page. After the push both live pages load with the files inlined, and the index has the card.

