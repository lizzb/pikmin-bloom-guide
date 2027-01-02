// Tests for the event challenge helper's day count. Run: node tools/test_event_challenge.js
// Reads tools/event-challenge-days.js, the one copy used by tools/event-challenge.html.
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, 'event-challenge-days.js'), 'utf8');
const { minDays, furthest, daysLeftIn } = new Function(src + '; return {minDays, furthest, daysLeftIn};')();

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

// Rest of the month (furthest). December 2026, mushrooms per step; one lap = 2 + 9 + 12 + 16 = 39.
const DEC = [S(0, 0, 0, 2), S(0, 2, 3, 4), S(0, 3, 4, 5), S(3, 4, 4, 5)];
r = minDays(DEC.flat());
t('one lap = 13 days (39 mushrooms / 3)', r.total === 13, r);
t('one lap = 39 mushrooms', r.steps.reduce((a, s) => a + s.mushrooms, 0) === 39, r);
t('12 to 31 Dec = 20 days', daysLeftIn('2026-12-12', '2026-12-31') === 20);
t('31 Dec = 1 day', daysLeftIn('2026-12-31', '2026-12-31') === 1);
t('1 Jan = ended (0)', daysLeftIn('2027-01-01', '2026-12-31') === 0);
// From Stage 1 Step 1, 20 days, 60 tickets. Stages end at tickets 2, 11, 23, 39 (lap 1), 41, 50 (lap 2):
// days ceil(n/3) = 1, 4, 8, 13, 14, 17. Stage 7 (lap 2, Stage 3) steps end at 50, 53, 57; step 4
// needs 62, so 3 of its 5 mushrooms are done when the tickets run out.
r = furthest(DEC, 1, 1, 20);
t('S1S1 20d: at lap 2, Stage 3, Step 4 (stage 7)', eq(r.at, { lap: 2, stage: 3, step: 4, overall: 7, mushroomsDone: 3, mushroomsNeed: 5 }), r);
t('S1S1 20d: 6 stages finished on days 1,4,8,13,14,17', eq(r.stagesDone.map(s => s.day), [1, 4, 8, 13, 14, 17]) && eq(r.stagesDone.map(s => s.overall), [1, 2, 3, 4, 5, 6]), r);
t('S1S1 20d: one multiple of 4, 27 steps, 60 tickets', r.fourths === 1 && r.stepsDone === 27 && r.mushrooms === 60, r);
// 1 day: 3 tickets; Stage 1 (2) done, Stage 2 Step 1 done, Step 2 has 1 of 2.
r = furthest(DEC, 1, 1, 1);
t('S1S1 1d: at Stage 2 Step 2, 1 of 2', eq(r.at, { lap: 1, stage: 2, step: 2, overall: 2, mushroomsDone: 1, mushroomsNeed: 2 }), r);
t('S1S1 1d: Stage 1 done day 1, 5 steps', eq(r.stagesDone, [{ lap: 1, stage: 1, overall: 1, day: 1 }]) && r.stepsDone === 5 && r.fourths === 0, r);
// From Stage 4 Step 4, 20 days: stage ends at tickets 5, 7, 16, 28, 44, 46, 55 -> days 2,3,6,10,15,16,19;
// stage 11 (lap 3, Stage 3): Step 2 ends at 58, Step 3 has 2 of 4.
r = furthest(DEC, 4, 4, 20);
t('S4S4 20d: at lap 3, Stage 3, Step 3 (stage 11)', eq(r.at, { lap: 3, stage: 3, step: 3, overall: 11, mushroomsDone: 2, mushroomsNeed: 4 }), r);
t('S4S4 20d: stages 4..10 on days 2,3,6,10,15,16,19', eq(r.stagesDone.map(s => s.overall), [4, 5, 6, 7, 8, 9, 10]) && eq(r.stagesDone.map(s => s.day), [2, 3, 6, 10, 15, 16, 19]), r);
t('S4S4 20d: multiples of 4 = 2 (4 and 8), 27 steps', r.fourths === 2 && r.stepsDone === 27, r);
// Reward wheels: one per mission (task) in the steps done. With S(), a step with mushrooms has 2 tasks
// and one without has 1, so a lap is 5 + 7 + 7 + 8 = 27; lap 2's Stages 1, 2 and Stage 3 Steps 1-3 add 12 + 5.
t('S1S1 20d: 44 missions (27 + 12 + 5)', furthest(DEC, 1, 1, 20).missionsDone === 44);
t('S1S1 1d: 6 missions (Stage 1 = 5, Stage 2 Step 1 = 1)', furthest(DEC, 1, 1, 1).missionsDone === 6);
t('0 days: no missions', furthest(DEC, 1, 1, 0).missionsDone === 0);
// Already on lap 2: overall numbers move up by 4.
r = furthest(DEC, 1, 1, 1, 3, 2);
t('lap 2 S1S1 1d: stage 6 overall', r.at.overall === 6 && r.stagesDone[0].overall === 5, r);
// Event ended: nothing done, still where you are.
r = furthest(DEC, 2, 3, 0);
t('0 days: nothing done', r.stepsDone === 0 && r.mushrooms === 0 && eq(r.at, { lap: 1, stage: 2, step: 3, overall: 2, mushroomsDone: 0, mushroomsNeed: 3 }), r);
let threw = false; try { furthest([S(0, 0)], 1, 1, 5); } catch (e) { threw = true; }
t('no mushrooms in a lap throws', threw);

// Months (tools/event-challenge-data.js).
const D=new Function(fs.readFileSync(path.join(__dirname,'event-challenge-data.js'),'utf8')+'; return {eventFor,shiftMonth,monthChoices,REWARDS,FLOWERS};')();
const plants=id=>D.eventFor(id).stages.flat(2).filter(t=>t.kind==='plant'&&t.flower).map(t=>[t.count,t.color||(t.noColor?'no '+t.noColor:''),t.flower].filter(Boolean).join(' '));
const mushrooms=id=>D.eventFor(id).stages.map(st=>st.map(s=>s.filter(x=>x.kind==='mushroom').reduce((a,x)=>a+x.count,0)));
// Typed from the official mission images, not from the pattern.
t('Dec 2026 flowers as in the official image',eq(plants('2026-12'),['500 wood sorrel','1500 white primrose','1500 red primrose','1500 yellow primrose','2000 red wood sorrel','2000 white wood sorrel','2000 yellow wood sorrel','1000 blue primrose','2000 blue wood sorrel','2500 primrose']),plants('2026-12'));
t('Nov 2026 flowers as in the official image',eq(plants('2026-11'),['500 geranium','1500 white salvia','1500 red salvia','1500 yellow salvia','2000 red geranium','2000 white geranium','2000 yellow geranium','1000 blue salvia','2000 blue geranium','2500 salvia']),plants('2026-11'));
t('mushrooms as in the official images',eq(mushrooms('2026-12'),[[0,0,0,2],[0,2,3,4],[0,3,4,5],[3,4,4,5]]));
t('Jan 2027 flowers as in the official image',eq(plants('2027-01'),['500 crocus','1500 white moth orchid','1500 red moth orchid','1500 yellow moth orchid','2000 yellow crocus','2000 white crocus','2000 yellow crocus','1000 blue moth orchid','2000 blue crocus','2500 moth orchid'])&&!D.eventFor('2027-01').estimate,plants('2027-01'));
t('Jan 2027 mushrooms as in the official image',eq(mushrooms('2027-01'),mushrooms('2026-12')));
t('Feb 2027 is an estimate',D.eventFor('2027-02').estimate&&D.eventFor('2027-02').notes.length===0);
t('Dec 2026 is not an estimate',!D.eventFor('2026-12').estimate);
t('month ends',D.eventFor('2027-02').end==='2027-02-28'&&D.eventFor('2026-11').end==='2026-11-30');
t('months offered in December 2026',eq(D.monthChoices('2026-12'),['2026-11','2026-12','2027-01']));
t('shiftMonth over new year',D.shiftMonth('2026-12',1)==='2027-01'&&D.shiftMonth('2027-01',-12)==='2026-01');
t('an unknown month still has 31 missions',D.eventFor('2029-05').stages.flat(2).length===31);
t('reward pools match the usual missions',eq(D.REWARDS.steps.map(st=>st.map(s=>s.map(([k,c])=>[k,c]))),D.eventFor('2026-12').stages.map(st=>st.map(s=>s.map(x=>[x.kind,x.count])))));

console.log(`${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
