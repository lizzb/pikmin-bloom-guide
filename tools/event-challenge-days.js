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
