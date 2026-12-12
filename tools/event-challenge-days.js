// Fewest days for event challenge steps. No DOM.
// One copy, used by tools/event-challenge.html (/event-challenge/) and tools/test_event_challenge.js.
// tools/build_site.py inlines it into the built page.
//
// Rules: steps are done in order; a step's tasks run together and its mushrooms can only be
// destroyed once that step is open; each mushroom needs one ticket; up to ticketsPerDay tickets a
// calendar day, and unused tickets do not carry over; any other task fits in the day it starts.
// Today is day 1 with a full day of tickets. Tickets left on a day after a step's mushrooms are done
// go to the next step's mushrooms the same day, so using every ticket as early as possible is the
// true minimum.
//
// steps: array of steps, each an array of tasks {kind, count}; only kind 'mushroom' needs tickets.
// Returns {total, steps: [{mushrooms, start, end, adds}]}: start and end are the days the step is
// open and done (day 1 = today); adds = end minus the previous step's end (0 before the first), so
// the adds sum to total.
function stepMushrooms(step){
  let n=0;
  for(const t of step)if(t.kind==='mushroom')n+=t.count;
  return n;
}
function minDays(steps,ticketsPerDay=3){
  if(!(ticketsPerDay>=1))throw new Error('ticketsPerDay must be at least 1');
  let day=1,left=ticketsPerDay,prevEnd=0;
  const out=[];
  for(const step of steps){
    const m=stepMushrooms(step),start=day;
    let need=m;
    while(need>0){
      if(left===0){day++;left=ticketsPerDay;}
      const use=Math.min(left,need);
      left-=use;need-=use;
    }
    out.push({mushrooms:m,start,end:day,adds:day-prevEnd});
    prevEnd=day;
  }
  return {total:steps.length?day:0,steps:out};
}

// Rest of the month: how far you can get at most before the event ends. Same ticket rules as
// minDays, but stages loop: after the last stage the player starts again at stage 1 of the next lap.
// stages: array of stages, each an array of steps (as for minDays). fromStage, fromStep and fromLap
// are 1-based: the step you are on now, not yet started. daysLeft counts today as day 1 (0 or less
// = the event has ended). Mushrooms are the only limit; any other task fits in the day it opens.
// Returns {daysLeft, mushrooms (tickets used), stepsDone, missionsDone (tasks in the steps done: one
// reward wheel each), stagesDone: [{lap, stage, overall, day}],
// fourths (stages finished whose overall number is a multiple of 4),
// at: {lap, stage, step, overall, mushroomsDone, mushroomsNeed}: the step you are on when time runs
// out, with how many of its mushrooms are done}. overall = (lap - 1) * stages + stage.
function furthest(stages,fromStage,fromStep,daysLeft,ticketsPerDay=3,fromLap=1){
  if(!(ticketsPerDay>=1))throw new Error('ticketsPerDay must be at least 1');
  const n=stages.length;
  let lapM=0;
  for(const st of stages)for(const s of st)lapM+=stepMushrooms(s);
  if(!n||lapM===0)throw new Error('stages must hold at least one mushroom, or the loop never ends');
  const res={daysLeft:Math.max(0,daysLeft|0),mushrooms:0,stepsDone:0,missionsDone:0,stagesDone:[],fourths:0,at:null};
  let lap=fromLap,si=fromStage-1,ti=fromStep-1;
  const here=done=>{const m=stepMushrooms(stages[si][ti]);
    return {lap,stage:si+1,step:ti+1,overall:(lap-1)*n+si+1,mushroomsDone:done,mushroomsNeed:m};};
  if(res.daysLeft<1){res.at=here(0);return res;}
  let day=1,left=ticketsPerDay;
  for(;;){
    const m=stepMushrooms(stages[si][ti]);
    let need=m;
    while(need>0){
      if(left===0){if(day===res.daysLeft)break;day++;left=ticketsPerDay;}
      const use=Math.min(left,need);
      left-=use;need-=use;res.mushrooms+=use;
    }
    if(need>0){res.at=here(m-need);return res;}
    res.stepsDone++;res.missionsDone+=stages[si][ti].length;
    if(++ti===stages[si].length){
      const overall=(lap-1)*n+si+1;
      res.stagesDone.push({lap,stage:si+1,overall,day});
      if(overall%4===0)res.fourths++;
      ti=0;
      if(++si===n){si=0;lap++;}
    }
  }
}

// Days from today to the last day, both counted (12 to 31 Dec = 20). Dates as 'YYYY-MM-DD'.
function daysLeftIn(todayISO,endISO){
  const d=s=>{const [y,m,dd]=s.split('-').map(Number);return Date.UTC(y,m-1,dd);};
  return Math.max(0,Math.round((d(endISO)-d(todayISO))/864e5)+1);
}
