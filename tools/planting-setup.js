// "Your setup" (step 2 of the Big Flower helper): units, squad, speed, efficiency, petals per nectar, the readout,
// the ground picture and the calibration. One copy: markup, CSS, render, handlers, unit helpers and the saved
// setup fields, used by tools/bloom-planner.html (/big-flower-helper/) and tools/planting-calculator.html
// (/planting-calculator/). Needs tools/bloom-engine.js loaded first. Load both in the page's head, before its own
// style element, so this shared look comes first and page rules can add to it. tools/build_site.py inlines both.
//
//   const setup = PlantingSetup.mount(sectionEl, state, onChange, {n: '2', viz: true});
//   state holds the setup fields below and is changed in place; onChange() runs after each change.
//   setup.render() redraws, setup.model() is plantingModel for the state, setup.units has the unit helpers,
//   setup.syncCal() refills the calibration inputs from the state.
const PlantingSetup=(function(){
// The shared look: colors, type, cards and the controls used here (the helper's other cards reuse them too).
const CSS=`
:root{
  --bg:#F1F5F2; --surface:#FFFFFF; --sunken:#E8EEEA; --ink:#15211B; --muted:#586861; --line:#D3DCD6;
  --accent:#1D7A53; --accent-ink:#FFFFFF; --good:#1D7A53; --warn:#A5500A; --bad:#B3261E;
  --pW:#FFFFFF; --pR:#DD4B3E; --pB:#3B72DE; --pY:#EDB100;
  --font-head:"Space Grotesk",system-ui,-apple-system,"Segoe UI",sans-serif;
  --font-body:"Inter",system-ui,-apple-system,"Segoe UI",sans-serif;
}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){
  --bg:#0E1512; --surface:#17221D; --sunken:#0B110F; --ink:#E6EFE9; --muted:#9BADA3; --line:#2A3A33;
  --accent:#58D19A; --accent-ink:#052217; --good:#58D19A; --warn:#F2A55E; --bad:#FF8F85;
  --pW:#F4F7F5; --pR:#F0695D; --pB:#6C9BFF; --pY:#F5C233; color-scheme:dark}}
:root[data-theme="dark"]{
  --bg:#0E1512; --surface:#17221D; --sunken:#0B110F; --ink:#E6EFE9; --muted:#9BADA3; --line:#2A3A33;
  --accent:#58D19A; --accent-ink:#052217; --good:#58D19A; --warn:#F2A55E; --bad:#FF8F85;
  --pW:#F4F7F5; --pR:#F0695D; --pB:#6C9BFF; --pY:#F5C233; color-scheme:dark}
*{box-sizing:border-box}
body{background:var(--bg);color:var(--ink);font-family:var(--font-body);font-size:15px;line-height:1.45;
  padding-block:20px 64px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px));
  -webkit-text-size-adjust:100%}
.wrap{max-width:560px;margin:0 auto;display:flex;flex-direction:column;gap:14px}
h1,h2,h3{font-family:var(--font-head);margin:0;text-wrap:balance;line-height:1.15}
h1{font-size:26px;letter-spacing:-.01em}
h2{font-size:18px;display:flex;align-items:center;gap:10px}
h3{font-size:15px}
p{margin:0}
.sub{color:var(--muted);margin-top:6px}
.card{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:16px;display:flex;flex-direction:column;gap:14px;min-width:0}
.n{display:inline-grid;place-items:center;width:26px;height:26px;border-radius:50%;background:var(--accent);color:var(--accent-ink);font-size:14px;flex:none}
label,.lbl{font-size:13px;color:var(--muted);font-weight:500}
select,input[type=number]{font:inherit;color:var(--ink);background:var(--sunken);border:1px solid var(--line);border-radius:10px;min-height:46px;padding:0 12px;width:100%}
select{appearance:auto}
input[type=number]{text-align:center;padding:0 4px;-moz-appearance:textfield;font-variant-numeric:tabular-nums}
input[type=number]::-webkit-inner-spin-button{display:none}
:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
button{font:inherit;color:inherit;cursor:pointer}
.ctl{display:flex;flex-direction:column;gap:6px}
.ctl-h{display:flex;justify-content:space-between;gap:10px;align-items:baseline}
.ctl-l{font-size:14px;font-weight:500}
.ctl-v{font-variant-numeric:tabular-nums;font-weight:600;text-align:right}
.still{color:var(--muted);font-weight:400}
.badge{display:inline-block;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.06em;color:var(--warn);border:1px solid var(--warn);border-radius:999px;padding:0 8px;vertical-align:1px}
.ctl-r{display:flex;align-items:center;gap:10px}
.ctl-s{font-size:12px;color:var(--muted)}
.step{flex:none;width:44px;height:44px;border-radius:50%;border:1.5px solid var(--line);background:var(--surface);font-size:22px;line-height:1;display:grid;place-items:center}
.step:active{background:var(--sunken)}
input[type=range]{flex:1;min-width:0;height:44px;background:transparent;-webkit-appearance:none;appearance:none;touch-action:pan-y}
input[type=range]::-webkit-slider-runnable-track{height:8px;border-radius:4px;background:var(--sunken);border:1px solid var(--line)}
input[type=range]::-moz-range-track{height:8px;border-radius:4px;background:var(--sunken);border:1px solid var(--line)}
input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:30px;height:30px;border-radius:50%;background:var(--accent);border:3px solid var(--surface);box-shadow:0 0 0 1.5px var(--accent);margin-top:-12px}
input[type=range]::-moz-range-thumb{width:24px;height:24px;border-radius:50%;background:var(--accent);border:3px solid var(--surface);box-shadow:0 0 0 1.5px var(--accent)}
.seg{display:flex;border:1.5px solid var(--line);border-radius:10px;overflow:hidden}
.seg button{flex:1;min-height:44px;border:0;background:var(--surface);font-weight:600}
.seg button[aria-pressed=true]{background:var(--accent);color:var(--accent-ink)}
.readout{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.readout div{background:var(--sunken);border-radius:10px;padding:8px 10px;display:flex;flex-direction:column;min-width:0}
.readout b{font-family:var(--font-head);font-size:20px;font-variant-numeric:tabular-nums}
.readout span{font-size:12px;color:var(--muted)}
.btn{min-height:46px;padding:0 16px;border-radius:10px;border:1.5px solid var(--accent);background:var(--accent);color:var(--accent-ink);font-weight:600}
.btn.alt{background:transparent;color:var(--ink);border-color:var(--line)}
.btn-row{display:flex;gap:8px;flex-wrap:wrap}
details{border-top:1px solid var(--line);padding-top:10px}
summary{cursor:pointer;font-weight:600;min-height:32px;display:flex;align-items:center}
details>div{display:flex;flex-direction:column;gap:8px;padding-top:6px;font-size:14px}
.muted{color:var(--muted)}
.calib{display:grid;grid-template-columns:1fr 1fr;gap:10px}
a{color:var(--accent)}
.seg button{line-height:1.2;padding:6px 8px}
.viz{width:100%;max-width:380px;height:auto;display:block;margin:0 auto}
.viz .v-bg{fill:var(--sunken)}.viz .v-ring{fill:none;stroke:var(--ink);stroke-width:.5}
.viz .v-band{fill:var(--accent);opacity:.12}.viz .v-band.b2{opacity:.22}
.viz .v-lane{stroke:var(--accent);stroke-width:.4;stroke-dasharray:1.6 1.6}
.viz .v-other{fill:none;stroke:var(--muted);stroke-width:.35;stroke-dasharray:1 1}
.viz .v-me{fill:var(--accent);opacity:.35;stroke:var(--accent);stroke-width:.6}
.viz .v-dot{fill:var(--ink)}
.viz .v-t{fill:var(--muted);font-size:3.2px;font-family:var(--font-body)}
.viz .v-bar{stroke:var(--ink);stroke-width:.7}
`;
const st=document.createElement('style');st.dataset.from='planting-setup';st.textContent=CSS;
document.head.appendChild(st);

// Saved with the rest of the helper's data under one key, so both pages share the same setup.
const KEY='bloomPlanner.v1';
const FIELDS=['squad','speed','eff','ppn','fppOv','units','calF','calP'];
const localeUnits=()=>{try{return /^en-(US|LR|MM)/i.test(navigator.language||'')?'imperial':'metric';}catch(e){return 'metric';}};
const defaults=()=>({squad:40,speed:5,eff:85,ppn:1,fppOv:0,units:localeUnits(),calF:'',calP:''});
const num=(x,d,lo,hi)=>{x=+x;return isFinite(x)&&x>=lo&&x<=hi?x:d;};
// Puts every setup field of s in range (in place); missing or bad values fall back to the defaults.
function clean(s){
  const D=defaults();
  s.squad=Math.round(num(s.squad,D.squad,1,40));s.speed=num(s.speed,D.speed,0,18);s.eff=num(s.eff,D.eff,50,100);
  s.ppn=+s.ppn===2?2:1;s.units=s.units==='imperial'?'imperial':'metric';s.fppOv=num(s.fppOv,0,0,1000);
  return s;
}
const pick=j=>{const s=defaults();for(const k of FIELDS)if(j&&k in j)s[k]=j[k];return clean(s);};
const readSaved=()=>{try{const j=JSON.parse(localStorage.getItem(KEY));return j&&typeof j==='object'?j:null;}catch(e){return null;}};
// For a page that only uses the setup: the saved setup fields, leaving everything else in the key alone.
const loadSetup=()=>pick(readSaved()||{});
function saveSetup(s){
  const j=readSaved()||{};for(const k of FIELDS)j[k]=s[k];
  try{localStorage.setItem(KEY,JSON.stringify(j));return true;}catch(e){return false;}
}

function mount(root,state,onChange,opts){
  opts=opts||{};
  const q=id=>root.querySelector('#'+id);
  /* ---------- units ---------- */
  const imp=()=>state.units==='imperial';
  const spd=kmh=>imp()?kmh/KMH_PER_MPH:kmh;       // km/h -> shown unit
  const unSpd=v=>imp()?v*KMH_PER_MPH:v;           // shown unit -> km/h
  const spdU=()=>imp()?'mph':'km/h';
  const spdTxt=kmh=>`${fmt(spd(kmh),1)} ${spdU()}`;
  const dist=m=>{if(!imp())return `${fmt(m,m<10?1:0)} m`;const ft=m*FT_PER_M;return `${fmt(ft>=100?Math.round(ft/5)*5:Math.round(ft))} ft`;};
  // Longer walks: km from 1,000 m, miles from 0.1 mi; shorter ones as dist().
  const distLong=m=>{if(!imp())return m>=1000?`${fmt(m/1000,m>=10000?1:2)} km`:dist(m);const mi=m*FT_PER_M/5280;return mi>=.1?`${fmt(mi,mi>=10?1:2)} mi`:dist(m);};
  const SPEED_RANGE=()=>imp()?[0,11]:[0,18];
  const model=()=>plantingModel(state.squad,state.speed,state.eff/100,state.fppOv);

  root.innerHTML=`
    <h2 id="h-setup"><span class="n">${opts.n||2}</span>Your setup</h2>
    <div class="ctl"><div class="lbl">Units</div>
      <div class="seg" id="units" role="group" aria-label="Units"><button data-v="metric" aria-pressed="true">Metric (km/h, m)</button><button data-v="imperial" aria-pressed="false">Imperial (mph, ft)</button></div></div>
    <div class="ctl"><div class="ctl-h"><label for="squad">Squad size</label><span class="ctl-v" id="squadV"></span></div>
      <div class="ctl-r"><button class="step" data-nudge="squad" data-d="-1" aria-label="Fewer Pikmin">&minus;</button><input type="range" id="squad" min="1" max="40" step="1"><button class="step" data-nudge="squad" data-d="1" aria-label="More Pikmin">+</button></div></div>
    <div class="ctl"><div class="ctl-h"><label for="speed">Walking speed</label><span class="ctl-v" id="speedV"></span></div>
      <div class="ctl-r"><button class="step" data-nudge="speed" data-d="-0.5" aria-label="Slower">&minus;</button><input type="range" id="speed" min="0" max="18" step="0.5"><button class="step" data-nudge="speed" data-d="0.5" aria-label="Faster">+</button></div></div>
    <div class="ctl"><div class="ctl-h"><label for="eff">Planting efficiency</label><span class="ctl-v" id="effV"></span></div>
      <div class="ctl-r"><button class="step" data-nudge="eff" data-d="-5" aria-label="Lower efficiency">&minus;</button><input type="range" id="eff" min="50" max="100" step="5"><button class="step" data-nudge="eff" data-d="5" aria-label="Higher efficiency">+</button></div>
      <div class="ctl-s">Allowance for stops, turns and GPS wobble. 100% is a perfectly straight, steady walk.</div></div>
    <div class="ctl"><div class="lbl">Pikmin you feed nectar to</div>
      <div class="seg" id="ppn" role="group" aria-label="Petals per nectar"><button data-v="1" aria-pressed="true">Leaf or flower<br>1 petal per nectar</button><button data-v="2" aria-pressed="false">Bud<br>2 petals per nectar</button></div>
      <div class="ctl-s">One nectar gives a budded Pikmin 2 petals. A leaf or already-flowered Pikmin gives 1. Feed budded Pikmin to use half the nectar.</div></div>
    <div class="readout" id="readout"></div>
    <details id="bonus"><summary>Seedling growth bonus while planting: 10% to 30%</summary><div>
      <p>While flower planting is on, seedlings grow faster through an automatic step-count bonus. It starts at 10% and reaches at most 30% as flowers are planted (<a href="https://www.pikminwiki.com/Flower_planting">Pikmin wiki, “Flower planting”</a>).</p>
      <p><b>Thresholds:</b> none are published. The wiki gives no number of flowers, petals, distance or time for reaching a higher bonus (checked 31 December 2026).</p>
      <p><span class="badge">Unverified</span> <b>Estimated formula</b>, our own fit to seven readings from one player (30 to 1,686 flowers, January 2027), each matched within 0.1 point:</p>
      <ul><li>Planting bonus = 10% + 1 point for every 94 or so flowers planted, up to 30% (reached near 1,870 flowers).</li>
      <li>While a 10% growth promo runs, the seedling page seems to show 1.1 × (1 + planting bonus) − 1: 21% at the start, 43% at most.</li></ul>
      <p><span class="badge">Unverified</span> From a <a href="https://www.reddit.com/r/PikminBloomApp/comments/18tkof8/">Reddit thread</a> about three years old:</p>
      <ul><li>The bonus grows the more flowers you plant, up to 30%. The seedling screen shows your current bonus in large type above the growing seedlings.</li>
      <li>The bonus adds to your steps; it does not take a share off the seedling’s total. At 30%, 770 steps count as about 1,001, so a 1,000-step seedling takes about 770 steps, not 700.</li></ul>
      <p class="muted">Not known: whether planting in one spot (stationary) raises the bonus at all. One <a href="../overview/">note in the overview</a> says it grows with the area planted in a session, and standing still keeps replanting the same area.</p></div></details>
    ${opts.viz?`<details id="viz"><summary>Show the ground your squad covers</summary><div id="vizBody"></div></details>`:''}
    <details><summary>Calibrate with the game's own estimate</summary><div>
      <p class="muted">When you pick petals to plant, the game shows how many flowers it expects. Enter that pair here and the planner uses it instead of its own estimate.</p>
      <div class="calib"><div class="ctl"><label for="calF">Game says (flowers)</label><input type="number" id="calF" inputmode="numeric" min="1"></div>
      <div class="ctl"><label for="calP">for this many petals</label><input type="number" id="calP" inputmode="numeric" min="1"></div></div>
      <div class="btn-row"><button class="btn" id="calGo">Use this</button><button class="btn alt" id="calClear">Clear</button></div>
      <p id="calNote" class="muted"></p></div></details>`;

  function renderSetup(){
    const M=model(),r=q('speed'),[lo,hi]=SPEED_RANGE();
    r.min=lo;r.max=hi;r.step=.5;r.value=Math.round(spd(state.speed)*2)/2;
    q('squad').value=state.squad;q('squadV').textContent=state.squad+' Pikmin';
    q('speedV').innerHTML=(M.still?'<span class="still">(stationary)</span> ':'')+spdTxt(state.speed)+(M.tooFast?' (too fast)':'');
    q('eff').value=state.eff;q('effV').textContent=state.eff+'%';
    root.querySelectorAll('#units button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===state.units)));
    root.querySelectorAll('#ppn button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.v===state.ppn)));
    q('readout').innerHTML=`<div><b>${fmt(M.fpp,1)}</b><span>flowers per petal</span></div><div><b>${fmt(M.still?M.cells:M.passFlowers)}</b><span>${M.still?'flowers per 5 min':`flowers per ${dist(80)} pass`}</span></div><div><b>${fmt(M.petalsPerMin,1)}/min</b><span>petals drain at this squad</span></div>`;
    if(opts.viz)renderViz(M);
    q('calNote').textContent=state.fppOv>0?`Using your calibration: ${fmt(state.fppOv,2)} flowers per petal.`:'Using the planner’s own estimate.';
  }

  function renderViz(M){
    const st=state,top=Math.min(4,Math.floor(Math.max(1,st.squad)/10)),L=laneInfo(top,st.speed),T=TIERS[top],R=CIRCLE_R;
    const mid=L.lanes[Math.floor((L.n-1)/2)],px=-20,py=mid.y,f=x=>(+x).toFixed(1);
    const bands=L.lanes.map((l,i)=>`<rect class="v-band${i%2?' b2':''}" x="${-R}" y="${f(l.y-L.w/2)}" width="${2*R}" height="${L.w}"/>`).join('');
    const lines=L.lanes.map(l=>`<line class="v-lane" x1="${f(-l.half)}" x2="${f(l.half)}" y1="${f(l.y)}" y2="${f(l.y)}"/>`).join('');
    const others=TIERS.slice(0,top).map(q=>{const w=q.short*CELL_M,h=q.long*CELL_M;return `<rect class="v-other" x="${f(px-w/2)}" y="${f(py-h/2)}" width="${w}" height="${h}"/>`;}).join('');
    const me=`<rect class="v-me" x="${f(px-L.d/2)}" y="${f(py-L.w/2)}" width="${L.d}" height="${L.w}"/>`;
    const barM=imp()?30/FT_PER_M:10,barTxt=imp()?'30 ft':'10 m';
    const cap=Math.max(1,Math.floor(CIRCLE_CELLS*st.eff/100)),rate=M.fpp/T.interval;
    const sweep=M.still?'You are stationary, so only the filled box gets planted: once every 5 minutes.':null;
    const limit=rate*COOLDOWN_S<=cap?`A squad this size plants slowly enough that spots reopen before you run out of fresh ground.`:`At your rate (${fmt(M.fpp,1)} flowers per ${T.interval} s petal) the circle runs out of fresh ground after about ${fmtSecs(cap/rate)} of planting.`;
    q('vizBody').innerHTML=`<svg class="viz" viewBox="-47 -46 94 92" role="img" aria-label="Top view of the ${dist(2*R)} planting circle with your squad’s planting rectangle and the lanes that cover it">
    <defs><clipPath id="vc"><circle r="${R}"/></clipPath><pattern id="vg" width="${CELL_M}" height="${CELL_M}" patternUnits="userSpaceOnUse" x="-2.5" y="-2.5"><path d="M${CELL_M} 0H0V${CELL_M}" fill="none" stroke="currentColor" stroke-width=".15" opacity=".35"/></pattern></defs>
    <circle class="v-bg" r="${R}"/><circle r="${R}" fill="url(#vg)" style="color:var(--muted)"/>
    <g clip-path="url(#vc)">${bands}</g>${lines}<circle class="v-ring" r="${R}"/>${others}${me}<circle class="v-dot" cx="${px}" cy="${py}" r="1.1"/>
    <text class="v-t" x="-46" y="1.2">W</text><text class="v-t" x="43.6" y="1.2">E</text>
    <line class="v-bar" x1="${-R}" x2="${f(-R+barM)}" y1="43.5" y2="43.5"/><text class="v-t" x="${f(-R+barM+1.5)}" y="44.6">${barTxt}</text></svg>
    <p class="muted"><b>Filled box:</b> what your squad of ${st.squad} plants around you at once, ${T.short} by ${T.long} spots (${dist(L.d)} by ${dist(L.w)}). <b>Dashed boxes:</b> smaller squads. <b>Dashed lines:</b> east-west lanes, one box apart, that cover the whole circle. Faint squares are the game’s ${dist(CELL_M)} spots. The picture is to scale.</p>
    <p class="muted">The circle is ${dist(2*R)} across and holds about ${CIRCLE_CELLS} spots. The game plants one flower per spot and keeps that spot closed for 5 minutes. ${sweep||`At ${spdTxt(st.speed)} one sweep of all ${L.n} lanes takes about ${fmtSecs(L.secs)}. ${limit}`}</p>`;
  }

  /* ---------- events ---------- */
  root.addEventListener('click',e=>{
    const t=e.target.closest('button');if(!t)return;
    if(t.dataset.nudge){const k=t.dataset.nudge;
      if(k==='speed'){const [lo,hi]=SPEED_RANGE(),dv=Math.min(hi,Math.max(lo,Math.round((spd(state.speed)+ +t.dataset.d)*2)/2));state.speed=unSpd(dv);}
      else{const r=q(k);state[k]=Math.min(+r.max,Math.max(+r.min,(+state[k])+ +t.dataset.d));}
      onChange();return;}
    if(t.closest('#units')){const u=t.dataset.v;if(u&&u!==state.units){state.units=u;const dv=Math.round(spd(state.speed)*2)/2,[lo,hi]=SPEED_RANGE();state.speed=unSpd(Math.min(hi,Math.max(lo,dv)));}onChange();return;}
    if(t.closest('#ppn')){state.ppn=+t.dataset.v;onChange();return;}
    if(t.id==='calGo'){const f=+q('calF').value,pp=+q('calP').value;if(f>0&&pp>0){state.fppOv=f/pp;state.calF=q('calF').value;state.calP=q('calP').value;onChange();}return;}
    if(t.id==='calClear'){state.fppOv=0;state.calF='';state.calP='';q('calF').value='';q('calP').value='';onChange();return;}
  });
  root.addEventListener('input',e=>{
    const t=e.target;
    if(t.id==='speed'){state.speed=unSpd(+t.value);onChange();return;}
    if(t.id==='squad'||t.id==='eff'){state[t.id]=+t.value;onChange();return;}
  });
  const syncCal=()=>{q('calF').value=state.calF||'';q('calP').value=state.calP||'';};
  syncCal();
  return {render:renderSetup,model,syncCal,units:{imp,spd,unSpd,spdU,spdTxt,dist,distLong,SPEED_RANGE}};
}
return {KEY,FIELDS,defaults,clean,pick,loadSetup,saveSetup,mount};
})();
