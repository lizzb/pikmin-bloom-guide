// Tests for the event challenge helper's day count. Run: node tools/test_event_challenge.js
// Reads tools/event-challenge-days.js, the one copy used by tools/event-challenge.html.
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, 'event-challenge-days.js'), 'utf8');
const { minDays } = new Function(src + '; return {minDays};')();

let pass = 0, fail = 0;
const t = (name, ok, extra) => { if (ok) pass++; else { fail++; console.log('FAIL', name, JSON.stringify(extra ?? '')); } };
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// Steps from mushroom counts; 0 means a step with only other tasks (a walk).
const S = (...ms) => ms.map(m => m ? [{ kind: 'walk', count: 1000 }, { kind: 'mushroom', count: m }] : [{ kind: 'walk', count: 1000 }]);
const ends = r => r.steps.map(s => s.end), adds = r => r.steps.map(s => s.adds);

// No mushrooms: everything fits in today.
let r = minDays(S(0, 0, 0));
t('no mushrooms = 1 day', r.total === 1, r);
t('no mushrooms: all done day 1', eq(ends(r), [1, 1, 1]), r);
t('no mushrooms: adds 1,0,0', eq(adds(r), [1, 0, 0]), r);

// One step with 5 mushrooms: 3 today, 2 tomorrow.
r = minDays(S(5));
t('5 mushrooms = 2 days', r.total === 2, r);
t('exactly 3 = 1 day', minDays(S(3)).total === 1);
t('6 = 2 days', minDays(S(6)).total === 2);
t('7 = 3 days', minDays(S(7)).total === 3);

// Consecutive steps share a day's tickets.
r = minDays(S(1, 2));
t('1 then 2 = 1 day (2 tickets left go to the next step)', r.total === 1 && eq(ends(r), [1, 1]), r);
r = minDays(S(4, 2));
t('4 then 2 = 2 days, not 3', r.total === 2 && eq(ends(r), [2, 2]) && eq(adds(r), [2, 0]), r);
r = minDays(S(2, 2));
t('2 then 2 = 2 days', r.total === 2 && eq(ends(r), [1, 2]), r);
// A later step's mushrooms cannot be done early: 0,0 then 4 still needs 2 days.
t('walks then 4 = 2 days', minDays(S(0, 0, 4)).total === 2);

// December 2026 stages from step 1 (mushrooms per step).
r = minDays(S(3, 4, 4, 5));
t('Stage 4 whole = 6 days', r.total === 6, r);
t('Stage 4 ends 1,3,4,6', eq(ends(r), [1, 3, 4, 6]), r);
t('Stage 4 starts 1,1,3,4', eq(r.steps.map(s => s.start), [1, 1, 3, 4]), r);
t('Stage 4 adds 1,2,1,2', eq(adds(r), [1, 2, 1, 2]), r);
t('Stage 1 whole = 1 day', minDays(S(0, 0, 0, 2)).total === 1);
r = minDays(S(0, 2, 3, 4));
t('Stage 2 whole = 3 days, ends 1,1,2,3', r.total === 3 && eq(ends(r), [1, 1, 2, 3]), r);
r = minDays(S(0, 3, 4, 5));
t('Stage 3 whole = 4 days, ends 1,1,3,4', r.total === 4 && eq(ends(r), [1, 1, 3, 4]), r);
t('Stage 4 from step 3 = 3 days', minDays(S(4, 5)).total === 3);

// Mushrooms in a step add up; other kinds are ignored; other ticket counts.
t('two mushroom tasks in one step add', minDays([[{ kind: 'mushroom', count: 2 }, { kind: 'mushroom', count: 2 }]]).total === 2);
t('5 tickets a day: 16 = 4 days', minDays(S(3, 4, 4, 5), 5).total === 4);
t('no steps = 0', minDays([]).total === 0);

console.log(`${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
