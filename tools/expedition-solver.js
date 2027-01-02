// Gift expedition model: where a Pikmin is, when it reaches you, and the best time to send it. No DOM.
// One copy, used by tools/expedition-planner.html (/expedition-planner/) and tools/test_expedition_solver.js.
// tools/build_site.py inlines it into the built page.
//
// Model: the Pikmin runs to the gift, which does not move, at its outbound speed, then walks toward wherever you
// are at its return speed. You are at one place at a time; a flight is a jump at the moment you land, because the
// game only learns your new position then. Each jump makes the Pikmin turn toward the new place.
// The speeds are estimates, not published by the game.
//
// Times are Unix seconds, distances meters, coordinates degrees {lat, lng}, bearings radians.
/**
 * @typedef {{lat:number, lng:number}} LatLng
 * @typedef {'Red'|'Yellow'|'Blue'|'White'|'Purple'|'Rock'|'Winged'|'Ice'} PikminColor
 * @typedef {{id:string, label:string, location:LatLng, startTime:number, endTime:number,
 *   kind?:'home'|'destination'|'layover'}} ItinerarySegment  Sorted, no gaps; the last one's endTime is Infinity.
 * @typedef {{type:'outbound'|'return', from:LatLng, to:LatLng, startTime:number, endTime:number, distance:number,
 *   segmentId:string, label:string, arrives:boolean}} Leg  segmentId and label: where you are during the leg.
 * @typedef {{pikminColor:PikminColor, giftOrigin:LatLng, itinerary:ItinerarySegment[], dispatchTime:number,
 *   now?:number, calibratedDistance?:number}} SimulationParams  calibratedDistance: used for the run out when
 *   sending from the first place of the itinerary.
 * @typedef {{dispatchTime:number, arrivalTime:number, expeditionDurationSec:number, totalElapsedFromNowSec:number,
 *   inGameDisplayMinutes:number, legs:Leg[]}} SimulationResult
 * @typedef {{bestDispatchTime:number, earliestArrivalTime:number, best:SimulationResult, sendNow:SimulationResult,
 *   sendAtDestination:SimulationResult|null, customDispatchTime:SimulationResult|null}} OptimalDispatch
 */

const EARTH_RADIUS_M=6371000;
/** @type {Record<PikminColor,{out:number, ret:number}>} meters per second */
const PIKMIN_SPEEDS={
  Red:{out:4,ret:1},Yellow:{out:4,ret:1},Blue:{out:4,ret:1},White:{out:8,ret:2},
  Purple:{out:3.2,ret:4},Rock:{out:3.2,ret:2.4},Winged:{out:20,ret:5},Ice:{out:4,ret:1},
};
const toRad=d=>d*Math.PI/180,toDeg=r=>r*180/Math.PI;

/** @param {LatLng} p1 @param {LatLng} p2 @returns {number} great-circle distance */
function haversineDistance(p1,p2){
  const f1=toRad(p1.lat),f2=toRad(p2.lat),df=f2-f1,dl=toRad(p2.lng-p1.lng);
  const a=Math.min(1,Math.sin(df/2)**2+Math.cos(f1)*Math.cos(f2)*Math.sin(dl/2)**2);
  return 2*EARTH_RADIUS_M*Math.atan2(Math.sqrt(a),Math.sqrt(1-a));
}

/** @param {LatLng} p1 @param {LatLng} p2 @returns {number} radians, 0 = north, clockwise, -PI to PI */
function forwardBearing(p1,p2){
  const f1=toRad(p1.lat),f2=toRad(p2.lat),dl=toRad(p2.lng-p1.lng);
  return Math.atan2(Math.sin(dl)*Math.cos(f2),Math.cos(f1)*Math.sin(f2)-Math.sin(f1)*Math.cos(f2)*Math.cos(dl));
}

/** @param {LatLng} p1 @param {number} distanceMeters @param {number} bearingRad @returns {LatLng} lng in -180..180 */
function destinationPoint(p1,distanceMeters,bearingRad){
  const d=distanceMeters/EARTH_RADIUS_M,f1=toRad(p1.lat);
  const s=Math.sin(f1)*Math.cos(d)+Math.cos(f1)*Math.sin(d)*Math.cos(bearingRad);
  const f2=Math.asin(Math.max(-1,Math.min(1,s)));
  const l2=toRad(p1.lng)+Math.atan2(Math.sin(bearingRad)*Math.sin(d)*Math.cos(f1),Math.cos(d)-Math.sin(f1)*Math.sin(f2));
  return {lat:toDeg(f2),lng:((toDeg(l2)+540)%360+360)%360-180};
}

/** The time the game shows for a trip out and back while you stay put. */
function staticEta(distance,pikminColor){
  const v=PIKMIN_SPEEDS[pikminColor];
  return distance/v.out+distance/v.ret;
}

/** The distance to the gift from the time the game shows, in seconds, for this kind of Pikmin. */
function calibratedDistanceFromEta(etaSec,pikminColor){
  const v=PIKMIN_SPEEDS[pikminColor];
  return etaSec/(1/v.out+1/v.ret);
}

/**
 * Places with the same name, nearest match to the calibrated distance first.
 * @template T @param {LatLng} start @param {(T & {location:LatLng})[]} candidates @param {number} exactDistance
 * @returns {(T & {location:LatLng, distance:number, error:number})[]}
 */
function rankCandidates(start,candidates,exactDistance){
  return candidates.map(c=>{
    const distance=haversineDistance(start,c.location);
    return {...c,distance,error:Math.abs(distance-exactDistance)};
  }).sort((a,b)=>a.error-b.error);
}

/** The gift moved along its own bearing to the calibrated distance, so the way back matches the game's time too. */
function calibrateOrigin(start,origin,exactDistance){
  return destinationPoint(start,exactDistance,forwardBearing(start,origin));
}

/** @param {ItinerarySegment[]} itinerary */
function checkItinerary(itinerary){
  if(!itinerary.length)throw new Error('The itinerary is empty');
  itinerary.forEach((s,i)=>{
    if(!(s.endTime>s.startTime))throw new Error(`${s.label}: must end after it starts`);
    if(i&&s.startTime!==itinerary[i-1].endTime)throw new Error(`${s.label}: must start when ${itinerary[i-1].label} ends`);
  });
  if(itinerary[itinerary.length-1].endTime!==Infinity)throw new Error('The last place must have no end');
}

/** Where you are at a time. A jump counts from its exact second. Before the first segment: the first segment. */
function segmentAt(itinerary,time){
  return itinerary.find(s=>s.endTime>time);
}

/** @param {SimulationParams} params @returns {SimulationResult} */
function simulateExpedition({pikminColor,giftOrigin,itinerary,dispatchTime,now=dispatchTime,calibratedDistance}){
  const v=PIKMIN_SPEEDS[pikminColor];
  if(!v)throw new Error(`Unknown Pikmin: ${pikminColor}`);
  checkItinerary(itinerary);
  const from=segmentAt(itinerary,dispatchTime);
  const out=calibratedDistance>0&&from===itinerary[0]?calibratedDistance:haversineDistance(from.location,giftOrigin);
  let t=dispatchTime+out/v.out,pos=giftOrigin;
  const legs=[{type:'outbound',from:from.location,to:giftOrigin,startTime:dispatchTime,endTime:t,distance:out,
    segmentId:from.id,label:from.label,arrives:false}];
  for(const s of itinerary){
    if(s.endTime<=t)continue;
    const left=haversineDistance(pos,s.location),needed=left/v.ret,avail=s.endTime-t;
    const leg={type:'return',from:pos,startTime:t,segmentId:s.id,label:s.label};
    if(needed<=avail){
      t+=needed;
      legs.push({...leg,to:s.location,endTime:t,distance:left,arrives:true});
      break;
    }
    const distance=v.ret*avail,to=destinationPoint(pos,distance,forwardBearing(pos,s.location));
    legs.push({...leg,to,endTime:s.endTime,distance,arrives:false});
    pos=to;t=s.endTime;
  }
  const expeditionDurationSec=t-dispatchTime;
  return {dispatchTime,arrivalTime:t,expeditionDurationSec,totalElapsedFromNowSec:t-now,
    inGameDisplayMinutes:Math.ceil(expeditionDurationSec/60),legs};
}

/**
 * The send time, from now on, that gets the Pikmin back earliest. Equal arrivals: the earlier candidate, "now" first.
 * @param {Omit<SimulationParams,'dispatchTime'> & {now:number, customDispatchTime?:number}} params
 * @returns {OptimalDispatch}
 */
function findOptimalDispatch({now,customDispatchTime,...rest}){
  const {itinerary,giftOrigin,pikminColor,calibratedDistance}=rest;
  const sim=dispatchTime=>simulateExpedition({...rest,now,dispatchTime});
  const sendNow=sim(now),MIN=60,HOUR=3600;
  const last=itinerary[itinerary.length-1].startTime;
  // Once you are at the last place for good, every minute of waiting arrives a minute later.
  const ok=t=>t>=now&&t<=Math.max(now,last);
  const tried=new Map([[now,sendNow.arrivalTime]]);
  const add=t=>{if(ok(t)&&!tried.has(t))tried.set(t,sim(t).arrivalTime);};

  for(const s of itinerary){
    add(s.startTime);
    add(s.startTime-MIN);  // the last minute at the place before
    // Reach the gift exactly when you land here, sent from any earlier place.
    itinerary.forEach((f,i)=>{
      const d=i===0&&calibratedDistance>0?calibratedDistance:haversineDistance(f.location,giftOrigin);
      const t=s.startTime-d/PIKMIN_SPEEDS[pikminColor].out;
      if(t>=now&&segmentAt(itinerary,t)===f)add(t);
    });
  }
  for(let t=now;t<=last;t+=HOUR)add(t);

  const pts=[...tried].sort((a,b)=>a[0]-b[0]);
  const minima=pts.filter(([,a],i)=>(i===0||a<=pts[i-1][1])&&(i===pts.length-1||a<=pts[i+1][1]))
    .sort((a,b)=>a[1]-b[1]).slice(0,3);
  for(const [t] of minima)for(let m=-60;m<=60;m++)add(t+m*MIN);

  let bestT=now,bestA=sendNow.arrivalTime;
  for(const [t,a] of [...tried].sort((x,y)=>x[0]-y[0]))if(a<bestA-1){bestT=t;bestA=a;}
  const best=sim(bestT);

  const later=itinerary.filter(s=>s.startTime>now);
  const dest=later.find(s=>s.kind==='destination')||later[0];
  return {bestDispatchTime:bestT,earliestArrivalTime:best.arrivalTime,best,sendNow,
    sendAtDestination:dest?sim(dest.startTime):null,
    customDispatchTime:customDispatchTime===undefined?null:sim(customDispatchTime)};
}
