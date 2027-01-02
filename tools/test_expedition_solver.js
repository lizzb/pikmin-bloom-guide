// Tests for the gift expedition model. Run: node tools/test_expedition_solver.js
// Reads tools/expedition-solver.js, the one copy used by tools/expedition-planner.html.
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, 'expedition-solver.js'), 'utf8');
const X = new Function(src + `; return {EARTH_RADIUS_M, PIKMIN_SPEEDS, haversineDistance, forwardBearing, destinationPoint,
  staticEta, calibratedDistanceFromEta, rankCandidates, calibrateOrigin, simulateExpedition, findOptimalDispatch};`)();

let pass = 0, fail = 0;
const t = (name, ok, extra) => { if (ok) pass++; else { fail++; console.log('FAIL', name, JSON.stringify(extra ?? '')); } };
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const throws = f => { try { f(); return false; } catch { return true; } };
const at = (...a) => Date.UTC(...a) / 1000, DAY = 86400, iso = s => new Date(s * 1000).toISOString();

const BELLEVUE = { lat: 47.6101, lng: -122.2015 }, MORRISVILLE_NC = { lat: 35.8235, lng: -78.8256 },
  MORRISVILLE_VA = { lat: 38.6579, lng: -77.7322 }, FORT_LAUDERDALE = { lat: 26.1224, lng: -80.1373 };
const stay = (location, label = 'Home') => [{ id: 'h', label, location, startTime: 0, endTime: Infinity, kind: 'home' }];
const trip = (home, away, start, end) => [
  { id: 'h1', label: 'Home', location: home, startTime: 0, endTime: start, kind: 'home' },
  { id: 'd', label: 'Trip', location: away, startTime: start, endTime: end, kind: 'destination' },
  { id: 'h2', label: 'Home', location: home, startTime: end, endTime: Infinity, kind: 'home' }];

// Geodesics
t('quarter of the equator', near(X.haversineDistance({ lat: 0, lng: 0 }, { lat: 0, lng: 90 }), Math.PI / 2 * X.EARTH_RADIUS_M, 1));
t('same point = 0', X.haversineDistance(BELLEVUE, BELLEVUE) === 0);
t('antipodes are finite', near(X.haversineDistance({ lat: 30, lng: 10 }, { lat: -30, lng: -170 }), Math.PI * X.EARTH_RADIUS_M, 1));
t('bearings N, E, S, W', [[1, 0, 0], [0, 1, 90], [-1, 0, 180], [0, -1, -90]].every(([lat, lng, deg]) =>
  near(X.forwardBearing({ lat: 0, lng: 0 }, { lat, lng }) * 180 / Math.PI, deg, 1e-9)));
for (const [n, a, b] of [['US', BELLEVUE, MORRISVILLE_NC], ['date line', { lat: 35.7, lng: 139.7 }, BELLEVUE]]) {
  const p = X.destinationPoint(a, X.haversineDistance(a, b), X.forwardBearing(a, b));
  t(`distance + bearing leads to the target (${n})`, X.haversineDistance(p, b) < 1, p);
}
const over = X.destinationPoint({ lat: 0, lng: 179 }, 222390, Math.PI / 2);
t('crossing the date line stays in -180..180', near(over.lng, -179, 0.01), over);

// 1. Static round trips
const rt = (pikminColor, extra) => X.simulateExpedition({ pikminColor, giftOrigin: MORRISVILLE_NC, itinerary: stay(BELLEVUE), dispatchTime: at(2030, 0, 1), ...extra });
const D = X.haversineDistance(BELLEVUE, MORRISVILLE_NC);
for (const [c, v] of Object.entries(X.PIKMIN_SPEEDS)) {
  const r = rt(c);
  t(`${c}: static time = D/out + D/ret`, near(r.expeditionDurationSec, D / v.out + D / v.ret, 1e-3) && near(X.staticEta(D, c), r.expeditionDurationSec, 1e-3), r);
}
const legTime = (c, i) => { const l = rt(c).legs[i]; return l.endTime - l.startTime; };
t('Purple: slower out, faster back and faster overall than Blue', legTime('Purple', 0) > legTime('Blue', 0) &&
  legTime('Purple', 1) < legTime('Blue', 1) && rt('Purple').arrivalTime < rt('Blue').arrivalTime);
t('fastest to slowest round trip: Winged, Purple, White, Rock, Blue', ['Winged', 'Purple', 'White', 'Rock', 'Blue'].map(c => rt(c).arrivalTime).every((a, i, all) => !i || a > all[i - 1]));
t('two legs, the last one arrives', rt('Blue').legs.length === 2 && rt('Blue').legs[1].arrives);
t('display minutes round up', rt('Blue').inGameDisplayMinutes === Math.ceil(rt('Blue').expeditionDurationSec / 60));
t('elapsed counts from now, duration from sending', (r => near(r.totalElapsedFromNowSec - r.expeditionDurationSec, DAY, 1e-3))(rt('Blue', { now: at(2030, 0, 1) - DAY })));

// 2. A trip during the way back
const it = trip(BELLEVUE, FORT_LAUDERDALE, at(2030, 1, 7), at(2030, 1, 13));
const r = X.simulateExpedition({ pikminColor: 'Blue', giftOrigin: MORRISVILLE_NC, itinerary: it, dispatchTime: at(2030, 0, 1) });
t('out, home, trip, home', r.legs.map(l => l.segmentId).join() === 'h1,h1,d,h2', r.legs);
t('run out takes about 10 d 21 h', near(r.legs[0].distance / 4 / DAY, 10.9, 0.1), r.legs[0].distance / 4 / DAY);
t('home about 8 March', near(r.arrivalTime, at(2030, 2, 8, 12), DAY), iso(r.arrivalTime));
t('later than without the trip', r.arrivalTime > rt('Blue').arrivalTime + 6 * DAY);
t('turns at the landing times', r.legs[1].endTime === at(2030, 1, 7) && r.legs[2].endTime === at(2030, 1, 13));
t('legs join up in place and time', r.legs.every((l, i) => !i || (X.haversineDistance(r.legs[i - 1].to, l.from) < 1e-6 && r.legs[i - 1].endTime === l.startTime)));
t('each return leg is as long as its time allows', r.legs.slice(1).every(l => near(l.distance, l.endTime - l.startTime, 1e-3) && near(X.haversineDistance(l.from, l.to), l.distance, 1)));
t('during the trip it gets nearer Florida', X.haversineDistance(r.legs[2].to, FORT_LAUDERDALE) < X.haversineDistance(r.legs[2].from, FORT_LAUDERDALE));
// Met on the trip
const met = X.simulateExpedition({ pikminColor: 'Winged', giftOrigin: MORRISVILLE_NC, itinerary: it, dispatchTime: at(2030, 1, 7) });
t('a fast Pikmin reaches you on the trip', met.legs.length === 2 && met.legs[1].segmentId === 'd' && met.arrivalTime < at(2030, 1, 13), iso(met.arrivalTime));

// 3. Calibration
const eta = X.staticEta(X.haversineDistance(BELLEVUE, MORRISVILLE_VA), 'Blue');
const cands = [{ name: 'NC', location: MORRISVILLE_NC }, { name: 'VA', location: MORRISVILLE_VA }];
const pick = e => X.rankCandidates(BELLEVUE, cands, X.calibratedDistanceFromEta(e, 'Blue'))[0].name;
t('Virginia\'s time picks Virginia', pick(eta) === 'VA');
t('North Carolina\'s time picks North Carolina', pick(X.staticEta(D, 'Blue')) === 'NC');
t('distance from time and back', near(X.calibratedDistanceFromEta(X.staticEta(D, 'Rock'), 'Rock'), D, 1e-3));
const d2 = D + 9000, moved = X.calibrateOrigin(BELLEVUE, MORRISVILLE_NC, d2);
t('calibrated gift is at the exact distance', near(X.haversineDistance(BELLEVUE, moved), d2, 1));
t('and then the static time matches the game', near(rt('Blue', { giftOrigin: moved, calibratedDistance: d2 }).expeditionDurationSec, X.staticEta(d2, 'Blue'), 2));
t('calibrated distance is not used after travel', near(X.simulateExpedition({ pikminColor: 'Blue', giftOrigin: MORRISVILLE_NC, itinerary: it,
  dispatchTime: at(2030, 1, 8), calibratedDistance: 1 }).legs[0].distance, X.haversineDistance(FORT_LAUDERDALE, MORRISVILLE_NC), 1e-6));

// Best send time, against a brute-force search every 5 minutes
const now = at(2030, 0, 1);
for (const [c, gift, n, itin] of [['Blue', MORRISVILLE_NC, 'gift near the trip', it], ['Winged', MORRISVILLE_NC, 'gift near the trip', it], ['Purple', MORRISVILLE_NC, 'gift near the trip', it],
  ['Blue', { lat: 47.7, lng: -121.9 }, 'gift near home', it],
  ['White', { lat: 48.86, lng: 2.35 }, 'two stops', [
    { id: 'a', label: 'Home', location: BELLEVUE, startTime: 0, endTime: now + 5 * DAY, kind: 'home' },
    { id: 'b', label: 'New York', location: { lat: 40.64, lng: -73.78 }, startTime: now + 5 * DAY, endTime: now + 5.2 * DAY, kind: 'layover' },
    { id: 'c', label: 'London', location: { lat: 51.5, lng: -0.12 }, startTime: now + 5.2 * DAY, endTime: now + 12 * DAY, kind: 'destination' },
    { id: 'd', label: 'Home', location: BELLEVUE, startTime: now + 12 * DAY, endTime: Infinity, kind: 'home' }]]]) {
  const p = { pikminColor: c, giftOrigin: gift, itinerary: itin }, o = X.findOptimalDispatch({ ...p, now });
  let brute = Infinity;
  for (let s = now; s <= itin[itin.length - 1].startTime; s += 300) brute = Math.min(brute, X.simulateExpedition({ ...p, dispatchTime: s }).arrivalTime);
  t(`${c}, ${n}: best is no later than brute force`, o.earliestArrivalTime <= brute + 60, [iso(o.earliestArrivalTime), iso(brute)]);
  t(`${c}, ${n}: best is no later than now or at the destination`, o.earliestArrivalTime <= Math.min(o.sendNow.arrivalTime, o.sendAtDestination.arrivalTime) + 1);
  t(`${c}, ${n}: never sends in the past`, o.bestDispatchTime >= now);
  if (n === 'two stops') t('"at destination" skips the layover', o.sendAtDestination.dispatchTime === now + 5.2 * DAY);
  if (process.argv[2]) console.log(c, n, 'best', iso(o.bestDispatchTime), iso(o.earliestArrivalTime), 'now', iso(o.sendNow.arrivalTime), 'dest', iso(o.sendAtDestination.arrivalTime));
}
const home = X.findOptimalDispatch({ pikminColor: 'Red', giftOrigin: MORRISVILLE_NC, itinerary: stay(BELLEVUE), now, customDispatchTime: now + DAY });
t('no trip: send now', home.bestDispatchTime === now && home.sendAtDestination === null);
t('custom time is compared', near(home.customDispatchTime.arrivalTime, home.sendNow.arrivalTime + DAY, 1e-3));

// Bad input
t('unsorted itinerary is refused', throws(() => X.simulateExpedition({ pikminColor: 'Red', giftOrigin: BELLEVUE, itinerary: [it[1], it[0], it[2]], dispatchTime: now })));
t('itinerary without an open end is refused', throws(() => X.simulateExpedition({ pikminColor: 'Red', giftOrigin: BELLEVUE, itinerary: it.slice(0, 2), dispatchTime: now })));

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
