// Event challenge data: one event a month, and the reward pools. No DOM.
// One copy, used by tools/event-challenge.html (/event-challenge/) and tools/test_event_challenge.js.
// tools/build_site.py inlines it into the built page.
//
// Each month: when the real missions are published (the event's first day), add the month to EVENTS
// and its Flower of the Month to FOTM. A month that is not in EVENTS is shown as an estimate.
//
// The missions follow one pattern (Pikipedia's general table "for January 2025 onward",
// https://www.pikminwiki.com/Event/Event_Challenges, read 2026-12-24). Only two flowers change: the
// Flower of the Month and the secondary flower, which is the same month's Flower of the Month a year before.

// Flower of the Month by month: https://www.pikminwiki.com/Pikmin_Bloom_flower_types, read 2026-12-24;
// January 2027: https://pikminbloom.com/news/jan27-flowerforecast.
const FOTM={
  '2025-11':'salvia','2025-12':'primrose',
  '2026-01':'moth orchid','2026-02':'snapdragon','2026-03':'petunia','2026-04':'parrot tulip',
  '2026-05':'forget-me-not','2026-06':'bellflower','2026-07':'orchid cactus','2026-08':'canna lily',
  '2026-09':'prairie gentian','2026-10':'thistle','2026-11':'geranium','2026-12':'wood sorrel',
  '2027-01':'crocus',
};
// Published events. The missions of these two were checked against their official images on Pikipedia
// (PB_5th_Anniversary_Event_Challenge_missions.png, PB_2026_Holiday_Event_Challenge_missions.png) on
// 2026-12-24: both follow the pattern exactly. An event that does not follow it needs its own stages: [...]
// (as usualStages returns).
const EVENTS={
  '2026-11':{name:'5th Anniversary Event',source:'https://pikminbloom.com/news/nov26-5thanniv'},
  '2026-12':{name:'2026 Holiday Event',source:'https://pikminbloom.com/en/news/dec26-holidayevent'},
  // Missions read from the image on the news page, 2027-01-01. Stage 3 Step 4 differs from the pattern
  // (set below, after usualStages). notes: other dates from the news pages, shown above the steps.
  '2027-01':{name:'Wagashi Event',source:'https://pikminbloom.com/en/news/jan27-wagashi',notes:[
    {title:'Community Day, January 9 and 10',source:'https://pikminbloom.com/en/news/jan27-communityday',items:[
      'Big Flowers bloom into crocuses when you plant regular white, yellow, red or blue petals around them. Each blooms for 3 hours only.',
      'Walk 10,000 steps on the 9th or on the 10th for the Crocus Flower Badge. Steps do not carry from one day to the next. Open the app that day.',
      'Seedlings in your planter pack grow 1.5 times as fast, and faster still while flower planting.',
      'The bundle pack and the special mission ticket are sold on the 9th and 10th only. The mission must be done before January 11 at 23:59.',
    ]},
    {title:'Wagashi Event dates',source:'https://pikminbloom.com/en/news/jan27-wagashi',items:[
      'Premium Event Pass (level 20 and up): bought by January 7 at 23:59, it comes with 500 Plum Blossom Knots.',
      'Giant Magnificent Mushrooms: January 2 to 3, 9 to 10, 16 to 17, 23 to 24, and 28 to 31.',
      'Special mission tickets (Wagashi, Osechi, Party Popper 2025): sold January 13 to February 7; finish the mission by March 31.',
      'Each 600 Plum Blossom Knots lets you choose a reward, including Osechi or Party Popper 2025 seedlings. Knots are no use after the event.',
    ]},
  ]},
};
// Announced, missions not out yet: shown with the estimate.
const FORECASTS={};
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];

// Petal icons: the colors each flower comes in, and the folder of its icon on Pikipedia's image host.
// File name: <Color>_<flower>_petals_icon.png. The crocus files are not uploaded yet (checked
// 2026-12-24); the page shows the plain petal bottle until they are.
const FLOWERS={
  'geranium':{white:'9/9a/',yellow:'d/d8/',red:'3/30/',blue:'1/1e/'},
  'salvia':{white:'7/7e/',yellow:'9/90/',red:'4/41/',blue:'e/e9/'},
  'wood sorrel':{white:'1/1d/',yellow:'c/c5/',red:'e/e6/',blue:'8/8e/'},
  'primrose':{white:'b/b0/',yellow:'1/16/',red:'d/d6/',blue:'6/60/'},
  'moth orchid':{white:'4/4c/',yellow:'e/e2/',red:'b/b1/',blue:'2/26/'},
  'crocus':{white:'7/75/',yellow:'6/69/',blue:'6/63/'},
  'snapdragon':{white:'9/9c/',yellow:'8/8f/',red:'4/4a/',blue:'6/6c/'},
  'petunia':{white:'d/d2/',yellow:'c/c2/',red:'9/91/',blue:'a/aa/'},
  'parrot tulip':{white:'f/fb/',yellow:'6/6d/',red:'c/c5/',blue:'d/db/'},
  'forget-me-not':{white:'9/9b/',yellow:'8/80/',red:'1/1b/',blue:'f/f7/'},
  'bellflower':{white:'e/e2/',red:'3/35/',blue:'e/e1/'},
  'orchid cactus':{white:'b/b4/',yellow:'c/cf/',red:'d/de/',blue:'f/ff/'},
  'canna lily':{white:'9/91/',yellow:'0/07/',red:'4/45/'},
  'prairie gentian':{white:'3/3f/',yellow:'e/ef/',red:'9/99/',blue:'8/80/'},
  'thistle':{white:'3/32/',yellow:'2/25/',red:'d/d1/',blue:'c/cb/'},
};
const PLURALS={'crocus':'crocuses','canna lily':'canna lilies','orchid cactus':'orchid cacti',
  'Flower of the Month':'flowers of the month','secondary flower':'secondary flowers'};
const flowerPlural=f=>PLURALS[f]||f+'s';

// The usual missions with two flowers filled in. Tasks have a kind (walk, grow, expedition, plant,
// mushroom) and a count; plant tasks may name a flower and a color. Where the flower does not come in
// the usual color, the task has noColor instead of color: the game then asks for another color
// (June and August 2026 did), and which one is not known before the event starts.
function usualStages(main,second){
  const plant=(count,flower,color)=>{
    const t={kind:'plant',count,flower};
    if(color&&FLOWERS[flower]&&!FLOWERS[flower][color])t.noColor=color;
    else if(color)t.color=color;
    return t;
  };
  const any=count=>({kind:'plant',count}),mush=count=>({kind:'mushroom',count});
  const walk=count=>({kind:'walk',count}),grow=count=>({kind:'grow',count}),exp=count=>({kind:'expedition',count});
  return [
    [[walk(1000)],[grow(2)],[exp(2)],[any(1000),mush(2)]],
    [[walk(2000)],[any(1000),mush(2)],[grow(3),mush(3)],[plant(500,main),mush(4)]],
    [[walk(2000),exp(2)],[plant(1500,second,'white'),mush(3)],[plant(1500,second,'red'),mush(4)],
      [plant(1500,second,'yellow'),plant(2000,main,'red'),mush(5)]],
    [[exp(3),mush(3)],[plant(2000,main,'white'),mush(4)],[plant(2000,main,'yellow'),plant(1000,second,'blue'),mush(4)],
      [plant(2000,main,'blue'),plant(2500,second),mush(5)]],
  ];
}
// January 2027 has no red crocus: its official image asks for yellow crocuses in Stage 3 Step 4.
EVENTS['2027-01'].stages=usualStages('crocus','moth orchid');
EVENTS['2027-01'].stages[2][3][1]={kind:'plant',count:2000,flower:'crocus',color:'yellow'};
// Month ids are 'YYYY-MM'. shiftMonth('2026-12',1) = '2027-01'.
function shiftMonth(id,by){
  const [y,m]=id.split('-').map(Number),n=y*12+m-1+by;
  return `${Math.floor(n/12)}-${String(n%12+1).padStart(2,'0')}`;
}
// The event of a month: published missions, or an estimate (estimate: true) from the usual pattern.
function eventFor(id){
  const [y,m]=id.split('-').map(Number),known=EVENTS[id];
  const main=FOTM[id]||'Flower of the Month',second=FOTM[shiftMonth(id,-12)]||'secondary flower';
  return {id,label:`${MONTHS[m-1]} ${y}`,name:known?known.name:`${MONTHS[m-1]} ${y} event`,
    start:`${id}-01`,end:`${id}-${String(new Date(y,m,0).getDate()).padStart(2,'0')}`,
    source:known?known.source:FORECASTS[id]||null,notes:known&&known.notes||[],estimate:!known,main,second,
    stages:known&&known.stages||usualStages(main,second)};
}
// Months to offer: from the first one here (or this month, if earlier) to next month.
function monthChoices(currentId){
  let id=Object.keys(EVENTS).sort()[0];
  if(currentId<id)id=currentId;
  const out=[],last=shiftMonth(currentId,1);
  for(;id<=last;id=shiftMonth(id,1))out.push(id);
  return out;
}

// Rewards. Each finished mission spins a wheel of six prizes (random, one of them); finishing a stage
// gives everyone a Gold Seedling for the event decor Pikmin and seasonal nectar. Pools are Pikipedia's
// general table (re-read 2026-12-24, no change), by stage, step and mission: [kind, count, pool]. The
// page checks each against the month's tasks and says so where they differ. Prize codes: c<n> = n event
// currency, p<n> = n petals of the Flower of the Month or the secondary flower, any color, gold / huge =
// Gold / Huge Seedling, tool = one of Detector, Weekly Challenge Ticket, Flower Planting Accelerator and
// Single-Use Slot, mrt = Mushroom Recharge Ticket.
const REWARDS={
  source:'https://www.pikminwiki.com/Event/Event_Challenges#Event_wheel_rewards',
  pools:{
    A:['c50','c50','c50','c50','gold','p20'],
    B:['c100','c100','c100','huge','huge','tool'],
    C:['c20','c20','c20','c20','c20','mrt'],
    D:['c20','c20','c20','c20','p35','p35'],
    E:['c120','c120','gold','gold','huge','huge'],
  },
  steps:[
    [[['walk',1000,'A']],[['grow',2,'B']],[['expedition',2,'C']],[['plant',1000,'A'],['mushroom',2,'D']]],
    [[['walk',2000,'A']],[['plant',1000,'B'],['mushroom',2,'D']],[['grow',3,'C'],['mushroom',3,'A']],[['plant',500,'E'],['mushroom',4,'A']]],
    [[['walk',2000,'D'],['expedition',2,'A']],[['plant',1500,'B'],['mushroom',3,'A']],[['plant',1500,'E'],['mushroom',4,'A']],[['plant',1500,'B'],['plant',2000,'B'],['mushroom',5,'A']]],
    [[['expedition',3,'A'],['mushroom',3,'C']],[['plant',2000,'B'],['mushroom',4,'D']],[['plant',2000,'B'],['plant',1000,'E'],['mushroom',4,'A']],[['plant',2000,'E'],['plant',2500,'B'],['mushroom',5,'A']]],
  ],
};
