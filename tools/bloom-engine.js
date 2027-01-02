// Big Flower planner engine: species odds, planting model, plans, schedule, icons. No DOM.
// One copy, used by tools/bloom-planner.html (/big-flower-helper/), tools/planting-calculator.html
// (/planting-calculator/) and tools/test_bloom_engine.js. tools/build_site.py inlines it into the built pages.

const COLORS=['W','R','B','Y'];
const CNAME={W:'White',R:'Red',B:'Blue',Y:'Yellow'};
// name,White,Yellow,Red,Blue (percent chance when the color roll is random; 0 = color does not exist)
// Source: Pikipedia "Big Flower", experimental data table.
const RAW=`Pansy,39.29,14.29,17.86,28.57
Rose,32,21,37,10
Poinsettia,22,36,28,14
Camellia,41.67,16.67,29.17,12.5
Plum Blossom,39.13,30.43,30.43,0
Cherry Blossom,100,0,0,0
Tulip,18,36,22,24
Carnation,37.54,37.68,28.99,5.8
Hydrangea,35.59,0,35.59,28.81
Lily,48.72,15.38,35.9,0
Sunflower,0,100,0,0
Spider Lily,20.87,13.91,65.22,0
Cosmos,33.33,16.67,50,0
Cyclamen,60,0,30,10
Daffodil,43.59,56.41,0,0
Windflower,34.34,22.22,27.27,16.16
Baby Blue Eyes,0,0,0,100
Calla Lily,42.55,31.91,17.02,8.51
Frangipani,25.58,30.23,44.19,0
Hibiscus,11.56,27.17,50.29,10.98
Dianthus,42.31,0,46.15,11.54
Gentian,25.44,0,21.05,53.51
Chrysanthemum,32.26,40.32,16.13,11.29
Helleborus,33.33,14.81,46.3,5.56
Cattleya,38.33,38.33,18.33,5
Hyacinth,13.33,42.22,24.44,20
Sweet Pea,17.74,22.58,41.94,17.74
Lily of the Valley,62.86,0,37.14,0
Peony,26.8,11.34,51.55,10.31
Water Lily,17.02,23.4,27.66,31.91
Morning Glory,22.22,11.11,33.33,33.33
Bougainvillea,26.26,16.16,43.43,14.14
Dahlia,25,25,45.83,4.17
Clematis,35.29,5.88,11.76,47.06
Snowdrop,42.86,38.1,19.05,0
Freesia,12.39,42.48,23.01,22.12
Canola Flower,19.54,67.82,0,12.64
Anniversary Rose,26.53,20.41,37.76,15.31
Iris,21.52,26.58,17.72,34.18
Bird of Paradise,19.64,28.57,51.79,0
Celosia,13.77,27.54,50,8.7
Marigold,16.67,41.98,41.36,0
Salvia,15.79,8.27,56.39,19.55
Primrose,13.04,37.39,26.09,23.48
Moth Orchid,54.55,19.7,13.64,12.12
Snapdragon,21.95,35.77,31.71,10.57
Petunia,20.74,24.88,25.35,29.03
Parrot Tulip,18.14,32.3,23.01,26.55
Forget-Me-Not,25.53,17.73,12.77,43.97
Bellflower,28.68,0,18.38,52.94
Orchid Cactus,17.59,30.56,40.74,11.11
Canna Lily,22.32,29.46,48.21,0
Prairie Gentian,38.77,15.42,20.26,25.55
Thistle,18.67,20.67,18.67,42`;
// The source row for Carnation adds up to 110%, so every row is scaled to 100% (a no-op for the others).
const SPECIES=RAW.split('\n').map(l=>{const p=l.split(',');const o={W:+p[1],Y:+p[2],R:+p[3],B:+p[4]};
  const sum=o.W+o.Y+o.R+o.B;for(const c in o)o[c]=o[c]*100/sum;return{name:p[0],odds:o};});
const speciesByName=n=>SPECIES.find(s=>s.name===n);
const colorsOf=sp=>COLORS.filter(c=>sp.odds[c]>0);
const SLOTS=[...COLORS.map(c=>'S:'+c),...COLORS.map(c=>'O:'+c)]; // S = target species, O = any other species

// Squad size -> planting rectangle (cells ~5 m), seconds per petal. Source: Pikipedia "Flower planting" (community-derived).
const TIERS=[{long:2,short:1,interval:30},{long:3,short:2,interval:20},{long:4,short:3,interval:15},{long:5,short:4,interval:12},{long:6,short:5,interval:10}];
const CELL_M=5, CIRCLE_CHORD_M=80; // Big Flower circle radius 40 m (Pikipedia)

const stillFpp=t=>t.long*t.short*t.interval/COOLDOWN_S;
function plantingModel(squad,speedKmh,eff,fppOv){
  const t=TIERS[Math.min(4,Math.floor(Math.max(1,squad)/10))];
  const cells=t.long*t.short, v=speedKmh/3.6;
  const perSec=v*t.long/CELL_M;                    // new cells covered per second walking across the long side
  const raw=Math.min(cells,perSec*t.interval);     // flowers one petal's worth of time can plant
  // Stationary (speed 0, for example a treadmill): petals keep draining but the ground under you only refills
  // every 5 minutes, so the squad plants one rectangle per 5 minutes. Efficiency and calibration do not apply.
  const still=speedKmh<=0;
  const fpp=still?stillFpp(t):fppOv>0?fppOv:Math.max(1,raw*eff);
  const scale=fppOv>0?fppOv/Math.max(.01,raw*eff):1;
  const passFlowers=still?0:CIRCLE_CHORD_M*t.long/CELL_M*eff*scale;
  const petalsPerMin=60/t.interval;
  return {tier:t,cells,fpp,passFlowers,petalsPerMin,flowersPerMin:fpp*petalsPerMin,calibrated:fppOv>0&&!still,still,tooFast:speedKmh>16};
}
function buildCtx(spName,T,inv,fpp,ppn){
  const sp=speciesByName(spName),colors=colorsOf(sp),cap={};
  for(const s of SLOTS){
    const [k,c]=s.split(':'),e=inv[s]||{p:0,n:0};
    let tot=(+e.p||0)+(+e.n||0)*ppn;
    if(k==='S'&&!colors.includes(c))tot=0;
    cap[s]=Math.floor(tot*fpp+1e-9);
  }
  return {name:spName,sp,colors,T,single:colors.length===1,cap};
}
function tally(alloc){
  const C={W:0,R:0,B:0,Y:0};let ST=0,total=0;
  for(const k in alloc){const n=alloc[k]||0;C[k[2]]+=n;total+=n;if(k[0]==='S')ST+=n;}
  return {C,ST,total};
}
// What the in-game tip shows: top non-white color; every other color counts as white; 70%+ "white" shows ???.
function tipOf(C,total){
  const nw=['R','B','Y'].sort((a,b)=>C[b]-C[a]);
  if(C[nw[0]]===0)return '?';
  const eff=total-C[nw[0]];
  if(eff>=0.7*total)return '?';
  return C[nw[0]]===C[nw[1]]?'tie':nw[0];
}
function check(alloc,ctx){
  const {C,ST,total}=tally(alloc),T=ctx.T,R=[],add=(ok,text)=>R.push({ok,text});
  add(total===300,`300 flowers in total (${total})`);
  add(ST>=156,`At least 156 flowers of ${ctx.name} (${ST})`);
  if(!ctx.single){
    const tip=tipOf(C,total);
    if(T==='W'){
      const m=Math.max(C.R,C.B,C.Y);
      add(m<=100,`No single color above 100 (highest ${m})`);
      add(tip==='?','The in-game tip should read ???');
    }else{
      add(C[T]>=100,`At least 100 ${CNAME[T]} flowers of any species (${C[T]})`);
      const bad=['R','B','Y'].filter(c=>c!==T&&!(C[c]<=99||C[c]<=C[T]-12));
      add(bad.length===0,`Other colors stay under 100, or 12 below ${CNAME[T]}`);
      add(C.W<=199,`White at most 199 (${C.W})`);
      add(tip===T,`The in-game tip should name ${CNAME[T]}`);
    }
  }
  return R;
}
const colorTotal=(a,c)=>Object.keys(a).reduce((s,k)=>k[2]===c?s+a[k]:s,0);

function makePlans(ctx){
  const {T,name,cap,colors}=ctx,S=c=>'S:'+c,O=c=>'O:'+c,nm=c=>CNAME[c]+' '+name,out=[];
  const bySlotCap=cs=>[...cs].sort((a,b)=>cap[S(b)]-cap[S(a)]);
  const fillGreedy=(a,n,pool,lim)=>{
    let need=n;
    for(const s of pool){
      if(need<=0)break;
      const room=Math.min(cap[s]-(a[s]||0),lim?lim(s,a):Infinity,need);
      if(room>0){a[s]=(a[s]||0)+room;need-=room;}
    }
    return need;
  };
  const fillSpread=(a,n,pool,limit)=>{ // add one at a time to the color with the fewest flowers
    let need=n;
    while(need>0){
      let best=null,bv=Infinity;
      for(const s of pool){
        const c=s[2],tot=colorTotal(a,c);
        if((a[s]||0)<cap[s]&&tot<limit&&tot<bv){best=s;bv=tot;}
      }
      if(!best)break;
      a[best]=(a[best]||0)+1;need--;
    }
    return need;
  };
  const none=(id,title,reason)=>out.push({id,title,usable:false,reason});
  const rangeRule=(v,lo,hi,text)=>({ok:v>=lo&&v<=hi,text:`${text} ${lo}-${hi} (${v})`});

  if(ctx.single){
    if(T!==colors[0])return out;
    out.push({id:'SV',title:`Plant 156+ ${name}`,
      why:`${name} only comes in ${CNAME[colors[0]]}, so color never matters here. The species just has to reach 156 flowers.`,
      adj:[{key:'a',slot:S(T),label:nm(T)}],
      init(){const oc=COLORS.reduce((s,c)=>s+cap[O(c)],0);return{a:Math.max(156,300-oc)};},
      build(v){const al={[S(T)]:v.a};const short=fillGreedy(al,300-v.a,COLORS.map(O));return{alloc:al,short,extra:[]};}});
    return out;
  }

  if(T!=='W'){
    const oth=COLORS.filter(c=>c!==T&&c!=='W');
    const limN=(s,a)=>{const c=s[2];if(c===T)return Infinity;const C=colorTotal(a,c);return c==='W'?199-C:99-C;};
    // Branch 1 of the chart: plenty of the exact color + species.
    if(cap[S(T)]<156)none('N1',`Plant 156+ ${nm(T)}`,`Needs 156 flowers of ${nm(T)}. Your stock covers about ${cap[S(T)]}.`);
    else out.push({id:'N1',title:`Plant 156+ ${nm(T)}`,
      why:`You can plant 156 or more of the exact color and species, so that alone locks both. Finish with anything you like.`,
      adj:[{key:'a',slot:S(T),label:nm(T)}],
      init(){return{a:156};},
      build(v){const al={[S(T)]:v.a};
        const short=fillGreedy(al,300-v.a,[O(T),O('W'),S('W'),...oth.map(O),...oth.map(S)],limN);
        return{alloc:al,short,extra:[{ok:v.a>=156,text:`${nm(T)} at least 156 (${v.a})`}]};}});
    // Branch 2: some of the color + species, plus one other color of the species.
    const wr=bySlotCap(colors.filter(c=>c!==T&&cap[S(c)]>0)).slice(0,2);
    if(cap[S(T)]<1||!wr.length)none('N2',`Mix wrong-color ${name} with ${nm(T)}`,`Needs some ${nm(T)} and at least one other color of ${name}.`);
    else out.push({id:'N2',title:`Mix other-color ${name} with ${nm(T)}`,
      why:`Plant up to 144 ${name} of the wrong color first, then enough ${nm(T)} to reach 156 ${name} in total. Finish with ${CNAME[T]} petals of any species.`,
      adj:wr.map(c=>({key:'w'+c,slot:S(c),label:nm(c)+' (wrong color)'})),
      init(){const v={};let left=144;for(const c of wr){const x=Math.min(cap[S(c)],left);v['w'+c]=x;left-=x;}return v;},
      build(v){const al={};let sw=0;
        for(const c of wr){al[S(c)]=v['w'+c]||0;sw+=v['w'+c]||0;}
        const sT=Math.max(156-sw,300-sw-cap[O(T)],0);al[S(T)]=sT;
        const short=fillGreedy(al,300-sw-sT,[O(T)]);
        return{alloc:al,short,extra:[{ok:sw<=144,text:`Wrong-color ${name} at most 144 (${sw})`}]};}});
    // Branch 3: two other colors of the species, 78-99 each.
    const pr=bySlotCap(colors.filter(c=>c!==T&&cap[S(c)]>=78)).slice(0,2);
    if(pr.length<2)none('N3',`Two other colors of ${name}`,`Needs two other colors of ${name}, at least 78 flowers each.`);
    else out.push({id:'N3',title:`Two other colors of ${name}, 78-99 each`,
      why:`Plant 78-99 of each of two other colors of ${name} (156-198 in all, enough to lock the species). Finish with ${CNAME[T]} petals of any species.`,
      adj:pr.map(c=>({key:'x'+c,slot:S(c),label:nm(c)})),
      init(){const s=Math.min(198,Math.max(156,300-(cap[O(T)]+cap[S(T)])));
        const cl=(x,c)=>Math.max(78,Math.min(99,x,cap[S(c)]));
        const x1=cl(Math.ceil(s/2),pr[0]),x2=cl(s-x1,pr[1]);return{['x'+pr[0]]:x1,['x'+pr[1]]:x2};},
      build(v){const al={};let s=0;for(const c of pr){al[S(c)]=v['x'+c]||0;s+=v['x'+c]||0;}
        const short=fillGreedy(al,300-s,[O(T),S(T)]);
        return{alloc:al,short,extra:pr.map(c=>rangeRule(v['x'+c]||0,78,99,nm(c)))};}});
    // Branch 4: lots of white of the species.
    if(!colors.includes('W')||cap[S('W')]<156)none('N4',`156-199 white ${name}`,`Needs 156 white ${name}. Your stock covers about ${cap[S('W')]}.`);
    else out.push({id:'N4',title:`156-199 White ${name}`,
      why:`White does not count against a color, so 156-199 white ${name} locks the species without touching ${CNAME[T]}. Finish with ${CNAME[T]} petals of any species.`,
      adj:[{key:'a',slot:S('W'),label:nm('W')}],
      init(){return{a:Math.min(199,Math.max(156,300-(cap[O(T)]+cap[S(T)])))};},
      build(v){const al={[S('W')]:v.a};const short=fillGreedy(al,300-v.a,[O(T),S(T)]);
        return{alloc:al,short,extra:[rangeRule(v.a,156,199,nm('W'))]};}});
  }else{
    const nonw=['R','B','Y'];
    // Branch 1 (white): 156+ of the white species.
    if(cap[S('W')]<156)none('W1',`Plant 156+ ${nm('W')}`,`Needs 156 flowers of ${nm('W')}. Your stock covers about ${cap[S('W')]}.`);
    else out.push({id:'W1',title:`Plant 156+ ${nm('W')}`,
      why:`This sets the species and aims at a "???" bloom. The color is then a random roll for ${name}. Keep every other color at or under 100 so none of them takes over.`,
      adj:[{key:'a',slot:S('W'),label:nm('W')}],
      init(){return{a:156};},
      build(v){const al={[S('W')]:v.a};let rest=300-v.a;
        rest=fillGreedy(al,rest,[O('W')]);
        const short=fillSpread(al,rest,[...nonw.map(O),...nonw.map(S)],100);
        return{alloc:al,short,extra:[{ok:v.a>=156,text:`${nm('W')} at least 156 (${v.a})`}]};}});
    // Branch 2 (white): 156 of the species in mixed colors, none above 100, then white.
    const wc=colors.filter(c=>cap[S(c)]>0);
    if(wc.length<1)none('W2',`Mixed-color ${name} then white`,`Needs some ${name} petals.`);
    else out.push({id:'W2',title:`Mixed-color ${name}, then white`,
      why:`No white ${name} needed. Plant 156 ${name} in several colors (under 100 of any one), then fill the rest with white petals of any species. Still a random color roll, so expect several tries.`,
      adj:wc.map(c=>({key:'c'+c,slot:S(c),label:nm(c)})),
      init(){const t=Math.max(156,300-cap[O('W')]),v={};wc.forEach(c=>v['c'+c]=0);let sum=0;
        while(sum<t){let b=null,bv=Infinity;
          for(const c of wc){const lim=c==='W'?cap[S(c)]:Math.min(cap[S(c)],100);if(v['c'+c]<lim&&v['c'+c]<bv){b=c;bv=v['c'+c];}}
          if(!b)break;v['c'+b]++;sum++;}
        return v;},
      build(v){const al={};let s=0;for(const c of wc){al[S(c)]=v['c'+c]||0;s+=v['c'+c]||0;}
        const short=fillGreedy(al,300-s,[O('W')]);return{alloc:al,short,extra:[]};}});
  }
  return out;
}
function evalPlan(p,vals,ctx){
  const r=p.build(vals);
  const rules=[...check(r.alloc,ctx),...r.extra];
  const capOk=Object.keys(r.alloc).every(k=>r.alloc[k]<=ctx.cap[k]);
  return {alloc:r.alloc,short:r.short,rules,capOk,ok:r.short===0&&capOk&&rules.every(x=>x.ok)};
}
function findInit(p,ctx){
  const good=v=>v&&evalPlan(p,v,ctx).ok;
  const v0=p.init();if(good(v0))return v0;
  const ks=p.adj.map(a=>a.key);
  if(ks.length===1){for(let a=0;a<=300;a++)if(good({[ks[0]]:a}))return{[ks[0]]:a};}
  else if(ks.length===2){for(let a=0;a<=199;a++)for(let b=0;b<=199;b++)if(good({[ks[0]]:a,[ks[1]]:b}))return{[ks[0]]:a,[ks[1]]:b};}
  return null;
}
function ranges(p,vals,ctx){
  const out={};
  for(const a of p.adj){
    let lo=null,hi=null;
    for(let v=0;v<=300;v++){if(evalPlan(p,{...vals,[a.key]:v},ctx).ok){if(lo===null)lo=v;hi=v;}}
    out[a.key]=[lo===null?vals[a.key]:lo,hi===null?vals[a.key]:hi];
  }
  return out;
}
function whiteTries(p){ // chance per attempt -> tries for 50% and 90%
  if(!(p>0&&p<1))return {avg:1,t50:1,t90:1};
  const f=q=>Math.ceil(Math.log(1-q)/Math.log(1-p));
  return {avg:1/p,t50:f(.5),t90:f(.9)};
}

// ---- units and durations
const KMH_PER_MPH=1.609344, FT_PER_M=3.28084;
const CIRCLE_CELLS=Math.round(Math.PI*40*40/(CELL_M*CELL_M)); // about 200 fresh 5 m spots in a 40 m circle (own arithmetic)
function fmtSecs(s){s=Math.round(s);if(s<60)return s+' s';const m=Math.floor(s/60),r=s%60;return r?`${m} min ${r} s`:`${m} min`;}
const fmt=(x,d=0)=>Number(x).toLocaleString(undefined,{maximumFractionDigits:d,minimumFractionDigits:d});
const tierRange=i=>i===0?'1-9':i===4?'40':`${i*10}-${i*10+9}`;

// For n flowers: what each squad size up to yours would cost in petals and seconds inside the circle.
// Per petal a squad plants min(cells, v x long/5 x interval) flowers, then the efficiency allowance applies.
function tierRows(n,speedKmh,eff,squad,fppOv){
  const v=speedKmh/3.6,top=Math.min(4,Math.floor(Math.max(1,squad)/10));
  const rawOf=t=>Math.min(t.long*t.short,v*t.long/CELL_M*t.interval);
  const still=speedKmh<=0,scale=fppOv>0?fppOv/Math.max(.01,rawOf(TIERS[top])*eff):1;
  const rows=[];
  for(let i=0;i<=top;i++){
    const t=TIERS[i],cells=t.long*t.short,raw=rawOf(t);
    const fpp=still?stillFpp(t):Math.max(1,raw*eff*scale),petals=Math.max(1,Math.ceil(n/fpp-1e-9));
    rows.push({i,cells,interval:t.interval,fpp,petals,secs:petals*t.interval,expected:petals*fpp,
      fullKmh:cells/(t.long/CELL_M*t.interval)*3.6,satur:raw>=cells-1e-9});
  }
  return rows;
}
// Fewest petals first. Among ties, avoid planting more than needed (within a small allowance), then take the fastest.
function pickTier(rows,n){
  const minP=Math.min(...rows.map(r=>r.petals)),c=rows.filter(r=>r.petals===minP);
  const over=r=>r.expected-n,tol=Math.max(2,.05*n),minOver=Math.min(...c.map(over));
  return c.filter(r=>over(r)<=minOver+tol).reduce((a,b)=>b.secs<a.secs?b:a);
}

// Planting calculator (/planting-calculator/): petals, walking time, distance and nectar to plant n flowers on fresh
// ground. Petals = ceil(n / flowers per petal) from plantingModel; one petal lasts the squad's interval while walking.
// fewer = a smaller squad's tierRows row when pickTier finds it needs fewer petals than yours, else null.
function plantingCalc(n,squad,speedKmh,eff,fppOv,ppn){
  const M=plantingModel(squad,speedKmh,eff,fppOv);
  n=Math.max(0,Math.floor(+n)||0);
  const petals=n>0?Math.ceil(n/M.fpp-1e-9):0,secs=petals*M.tier.interval;
  let fewer=null;
  if(n>0){const rows=tierRows(n,speedKmh,eff,squad,fppOv),best=pickTier(rows,n);
    if(best.i<rows.length-1&&best.petals<petals)fewer=best;}
  return {M,n,petals,secs,meters:secs*speedKmh/3.6,nectar:Math.ceil(petals/(+ppn===2?2:1)),expected:petals*M.fpp,fewer};
}

// Seedling growth bonus after planting n flowers, in percent. UNVERIFIED: our own fit to seven readings from one
// player (30 to 1,686 flowers, 2027-01-01), each matched within 0.1. own = the planting bonus: 10, plus 1 per
// about 94 flowers, at most 30. The seedling page seemed to multiply it with a 10% promo that was running then.
const BOOST_PER_POINT=93.7;
function plantingBoost(n){
  const own=Math.min(30,10+Math.max(0,n)/BOOST_PER_POINT);
  return {own,promo:(1.1*(1+own/100)-1)*100,maxAt:20*BOOST_PER_POINT};
}

// ---- the circle, lanes and visits
// Pikmin wiki "Flower planting": one flower per ~5 m cell, a cell is closed for 5 minutes after it is planted.
// Only cells inside the Big Flower's circle count, so one visit can plant at most about CIRCLE_CELLS flowers.
const CIRCLE_R=40, CIRCLE_AREA=Math.PI*CIRCLE_R*CIRCLE_R, COOLDOWN_S=300;
// East-west lanes across the circle, spaced one planting-rectangle apart (the rectangle's long side is across the lane).
function laneInfo(tier,speedKmh){
  const t=TIERS[tier],w=t.long*CELL_M,d=t.short*CELL_M,n=Math.ceil(2*CIRCLE_R/w-1e-9),lanes=[];let length=0;
  for(let i=0;i<n;i++){
    const y=(i-(n-1)/2)*w,edge=Math.max(0,Math.abs(y)-w/2),half=edge>=CIRCLE_R?0:Math.sqrt(CIRCLE_R*CIRCLE_R-edge*edge);
    lanes.push({y,half});length+=2*half;
  }
  const v=Math.max(.1,speedKmh/3.6);
  return {w,d,n,lanes,length,secs:length/v,blanketSecs:CIRCLE_AREA/(w*v)};
}
// items: [{slot,n,fpp,interval,tier,squadTxt}] planted in order. Plants second by second; a visit ends when the
// flowers planted in the last 5 minutes would pass the circle's fresh ground (cap). Then wait 5 minutes and start again.
function scheduleVisits(items,eff){
  const cap=Math.max(1,Math.floor(CIRCLE_CELLS*eff)),visits=[];
  let v=null,hist=[],win=0,t=0;
  const open=()=>{v={secs:0,planted:0,items:[],full:false};visits.push(v);hist=[];win=0;t=0;};
  for(const it of items){
    const rate=it.fpp/it.interval,chunks=[];let left=it.n,ch=null;
    while(left>1e-9){
      if(!v){open();ch=null;}
      if(t>=COOLDOWN_S)win-=hist[t-COOLDOWN_S];
      const x=Math.min(rate,left);
      if(win+x>cap+1e-9&&v.planted>0){v.full=true;v=null;continue;}
      if(!ch){ch={slot:it.slot,flowers:0,secs:0,tier:it.tier,squadTxt:it.squadTxt,fpp:it.fpp,interval:it.interval};v.items.push(ch);chunks.push(ch);}
      hist[t]=x;win+=x;t++;ch.flowers+=x;ch.secs+=x/rate;v.secs=t;v.planted+=x;left-=x;
    }
    let cum=0,done=0; // whole petals per visit, adding up to the step's total
    for(const c of chunks){cum+=c.flowers;const p=Math.ceil(cum/it.fpp-1e-9);c.petals=p-done;done=p;}
  }
  const playSecs=visits.reduce((a,x)=>a+x.secs,0),waitSecs=Math.max(0,visits.length-1)*COOLDOWN_S;
  return {cap,visits,playSecs,waitSecs,elapsed:playSecs+waitSecs};
}

// ---- wiki icons (hosted by the Pikmin wiki; linked, not copied). Columns: White, Yellow, Red, Blue (empty = no such color).
const ICON_RAW={
  petals:`Pansy,f/ff,c/c9,c/cb,a/ab
Rose,d/d4,2/25,a/a0,1/1c
Poinsettia,9/94,2/28,4/47,0/09
Camellia,a/a3,e/e1,e/eb,6/68
Plum Blossom,d/d5,0/01,e/e7,
Cherry Blossom,9/94,,,
Tulip,e/ec,a/a1,a/a4,4/4b
Carnation,2/29,2/23,8/85,3/3d
Hydrangea,6/62,,8/8a,5/5d
Lily,c/ce,5/5c,5/58,
Sunflower,,3/34,,
Spider Lily,0/0b,2/20,e/ef,
Cosmos,0/06,b/b4,5/53,
Cyclamen,6/6a,,f/fb,1/15
Daffodil,4/45,a/a6,,
Windflower,a/ad,0/0c,8/8b,d/d4
Baby Blue Eyes,,,,2/2d
Calla Lily,1/1c,d/d2,2/25,e/e3
Frangipani,2/2e,6/61,5/5c,
Hibiscus,9/9f,5/59,8/8b,7/78
Dianthus,5/52,,9/9b,6/6e
Gentian,a/a2,,b/b7,2/29
Chrysanthemum,3/36,0/07,6/61,f/fb
Helleborus,6/62,5/58,7/7f,e/e3
Cattleya,3/33,a/a5,1/15,8/81
Hyacinth,1/1d,b/ba,f/fc,5/54
Sweet Pea,b/b8,b/b0,1/18,3/32
Lily of the Valley,0/08,,5/52,
Peony,5/5c,6/60,b/bc,8/8a
Water Lily,6/65,5/59,9/9a,e/e5
Morning Glory,e/e3,d/de,b/b1,a/a7
Bougainvillea,e/e2,c/c2,7/72,3/39
Dahlia,e/ef,0/0a,f/fe,6/6d
Clematis,8/83,6/6c,b/b1,c/ca
Snowdrop,a/ae,7/72,8/8d,
Freesia,d/d4,d/d4,c/c3,e/ee
Canola Flower,7/7c,7/75,,3/31
Anniversary Rose,c/ca,5/5f,3/35,4/45
Iris,0/07,6/64,5/57,b/b3
Bird of Paradise,a/a6,c/c2,a/ae,
Celosia,8/82,e/ed,d/da,3/34
Marigold,1/15,a/ad,1/15,
Salvia,7/7e,9/90,4/41,e/e9
Primrose,b/b0,1/16,d/d6,6/60
Moth Orchid,4/4c,e/e2,b/b1,2/26
Snapdragon,9/9c,8/8f,4/4a,6/6c
Petunia,d/d2,c/c2,9/91,a/aa
Parrot Tulip,f/fb,6/6d,c/c5,d/db
Forget-Me-Not,9/9b,8/80,1/1b,f/f7
Bellflower,e/e2,,3/35,e/e1
Orchid Cactus,b/b4,c/cf,d/de,f/ff
Canna Lily,9/91,0/07,4/45,
Prairie Gentian,3/3f,e/ef,9/99,8/80
Thistle,3/32,2/25,d/d1,c/cb`,
  nectar:`Pansy,5/55,4/42,c/c6,3/38
Rose,d/d2,4/40,d/d0,d/dd
Poinsettia,1/19,b/b4,6/66,d/dd
Camellia,2/27,d/d6,1/11,7/7a
Plum Blossom,9/9b,9/9d,3/35,
Cherry Blossom,b/b1,,,
Tulip,1/15,9/96,8/85,f/f1
Carnation,c/c3,8/89,7/77,3/3c
Hydrangea,3/3c,,c/ce,e/e6
Lily,2/2d,e/eb,8/87,
Sunflower,,7/75,,
Spider Lily,0/0a,7/74,4/45,
Cosmos,d/dd,6/6e,a/af,
Cyclamen,8/87,,a/a6,9/9b
Daffodil,b/be,c/cf,,
Windflower,c/c2,8/8d,4/4d,0/03
Baby Blue Eyes,,,,5/55
Calla Lily,a/a6,1/1f,c/cf,d/d3
Frangipani,4/4e,a/a4,8/8c,
Hibiscus,c/c6,f/fb,3/35,5/56
Dianthus,c/cd,,8/8f,a/a4
Gentian,a/a8,,a/ae,6/6b
Chrysanthemum,3/32,9/93,8/82,1/19
Helleborus,1/17,f/f5,1/1c,f/f9
Cattleya,5/5a,2/2a,7/73,d/de
Hyacinth,1/16,8/85,b/bb,b/be
Sweet Pea,1/19,6/60,a/aa,d/d4
Lily of the Valley,d/db,,e/e6,
Peony,c/c7,5/56,f/f0,2/24
Water Lily,c/c0,d/dc,7/78,c/c7
Morning Glory,5/5e,7/71,4/4b,0/02
Bougainvillea,d/d1,7/7c,7/76,c/c4
Dahlia,a/aa,2/2d,8/8e,9/97
Clematis,1/1c,9/92,1/1b,2/2c
Snowdrop,8/86,f/fa,1/1b,
Freesia,b/b5,8/8d,9/97,3/36
Canola Flower,c/ca,1/1d,,8/86
Anniversary Rose,4/40,e/ef,d/d0,6/6a
Iris,5/5d,3/3f,b/bb,1/19
Bird of Paradise,4/48,c/c4,5/54,
Celosia,f/f8,6/6d,e/ee,9/9a
Marigold,0/02,c/cb,6/60,
Salvia,b/b1,e/ee,3/3f,d/da
Primrose,2/2f,e/e3,d/d3,f/ff
Moth Orchid,c/c3,e/e7,2/27,9/9a
Snapdragon,f/f9,9/98,1/11,b/b5
Petunia,3/34,1/1c,4/41,a/af
Parrot Tulip,3/3a,0/00,8/81,0/07
Forget-Me-Not,8/82,6/6f,f/f5,4/4c
Bellflower,c/cf,,6/6e,d/d7
Orchid Cactus,a/a8,4/43,7/7c,6/63
Canna Lily,8/88,5/57,d/d0,
Prairie Gentian,3/37,e/e9,e/e0,0/00
Thistle,b/bf,7/74,2/2a,6/60`
};
const ICON_ALIAS={'Baby Blue Eyes':'nemophila','Chrysanthemum':'mum','Lily of the Valley':'convallaria','Bird of Paradise':'strelitzia'};
const ICON_GENERIC={petals:{W:'7/7d',R:'f/fe',B:'0/0a',Y:'3/3c'},nectar:{R:'8/8c',B:'2/2c',Y:'a/a9'}}; // there is no plain white nectar icon
const ICON_DIR={};
for(const kind in ICON_RAW){ICON_DIR[kind]={};for(const l of ICON_RAW[kind].split('\n')){const p=l.split(',');['W','Y','R','B'].forEach((c,i)=>{if(p[i+1])ICON_DIR[kind][p[0]+'|'+c]=p[i+1];});}}
function iconFile(kind,species,c){
  if(!species)return `${CNAME[c]}_${kind}_icon.png`;
  return `${CNAME[c]}_${ICON_ALIAS[species]||species.toLowerCase().replace(/ /g,'_')}_${kind}_icon.png`;
}
function iconUrl(kind,species,c){ // species = null for the plain color icon
  const dir=species?ICON_DIR[kind][species+'|'+c]:ICON_GENERIC[kind][c];
  if(!dir)return '';
  const f=iconFile(kind,species,c);
  return `https://pikmin.wiki.gallery/images/thumb/${dir}/${f}/75px-${f}`;
}
