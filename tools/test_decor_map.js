// Logic checks for tools/decor-map.html: node tools/test_decor_map.js
// Reads the page's first inline script (the pure part: categories, tag rules, geometry) and runs it.
const fs = require('fs'), path = require('path'), assert = require('assert');
const html = fs.readFileSync(path.join(__dirname, 'decor-map.html'), 'utf8');
const core = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const m = { exports: {} };
new Function('module', core)(m);
const C = m.exports;
let n = 0; const ok = (name, fn) => { fn(); n++; };

ok('10 km radius in every Overpass query', () => {
  const qs = C.overpassQueries(40.7128, -74.006, false);
  assert.equal(qs.length, 4);
  for (const q of qs.slice(0, 3)) { assert.ok(q.q.includes('(around:10000,40.71280,-74.00600)')); assert.ok(!q.q.includes('place_of_worship')); }
  assert.ok(/way\[bridge=yes\]\(40\.62\d+,-74\.12\d+,40\.80\d+,-73\.88\d+\)/.test(qs[3].q), qs[3].q);
  assert.ok(C.overpassQueries(35.68, 139.76, true)[0].q.includes('place_of_worship'));
});
ok('40 location categories plus Roadside', () => {
  assert.equal(C.CATS.filter(c => !c.manual).length, 40);
  assert.equal(new Set(C.CATS.map(c => c.id)).size, C.CATS.length);
});
ok('OSM tags', () => {
  const ids = (t, lat = 40, lon = -74) => C.classifyOsm(t, lat, lon).map(x => x.c);
  assert.deepStrictEqual(ids({ amenity: 'restaurant', cuisine: 'Sushi; japanese' }), ['restaurant', 'sushi']);
  assert.deepStrictEqual(ids({ shop: 'shoes' }), ['clothes']);
  assert.deepStrictEqual(ids({ amenity: 'place_of_worship' }), []);
  assert.deepStrictEqual(ids({ amenity: 'place_of_worship' }, 35.6, 139.7), ['shrine']);
  assert.deepStrictEqual(C.classifyOsm({ tourism: 'museum' }, 40, -74), [{ c: 'art', g: 1 }]);
  assert.deepStrictEqual(ids({ amenity: 'bank' }), []);
});
ok('Foursquare category names', () => {
  const ids = names => C.classifyFsq(names, 40, -74).map(x => x.c);
  assert.deepStrictEqual(ids(['Coffee Shop', 'Bakery']), ['cafe', 'bakery']);
  assert.deepStrictEqual(ids(['Taco Restaurant']), ['restaurant', 'mexican']);
  assert.deepStrictEqual(ids(['Beach Bar']), []);
});
const sq = [[0, 0], [0, .001], [.001, .001], [.001, 0], [0, 0]].map(([a, b]) => ({ lat: 40 + a, lon: -74 + b }));
const park = C.osmToFeature({ type: 'way', id: 1, tags: { leisure: 'park', name: 'P' }, geometry: sq });
const cafe = C.osmToFeature({ type: 'node', id: 3, lat: 40.0005, lon: -73.9985, tags: { amenity: 'cafe' } });
ok('features and distances', () => {
  assert.ok(park.g && park.bb);
  assert.equal(C.osmToFeature({ type: 'node', id: 4, lat: 1, lon: 1, tags: { amenity: 'bank' } }), null);
  const rel = C.osmToFeature({ type: 'relation', id: 2, tags: { natural: 'water' }, members: [{ role: 'outer', geometry: sq }, { role: 'inner', geometry: sq }] });
  assert.equal(rel.g.length, 1);
  assert.equal(C.distToFeature(40.0005, -73.9995, park), 0);
  const d = C.distToFeature(40.0005, -73.9985, park); assert.ok(d > 35 && d < 50, d);
  const f = C.fsqToFeature({ fsq_place_id: 'x', name: 'T', latitude: 40, longitude: -74, categories: [{ name: 'Park' }] });
  assert.deepStrictEqual(f.cats, [{ c: 'park' }]);
  assert.equal(C.fsqToFeature({ fsq_place_id: 'y', latitude: 40, longitude: -74, categories: [{ name: 'Bank' }] }), null);
});
ok('probe: nearest per category within the radius', () => {
  const p = C.probe(40.0005, -73.9988, 40, [park, cafe], false);
  assert.deepStrictEqual(p.map(x => x.c), ['park', 'cafe']);
  assert.deepStrictEqual(C.probe(40.0005, -73.9988, 10, [park, cafe], false), []);
  const guess = C.osmToFeature({ type: 'node', id: 5, lat: 40.0005, lon: -73.9988, tags: { tourism: 'museum' } });
  assert.equal(C.probe(40.0005, -73.9988, 40, [guess], false).length, 0);
  assert.equal(C.probe(40.0005, -73.9988, 40, [guess], true).length, 1);
});
ok('every category has a Pikipedia icon file and no emoji', () => {
  for (const c of C.CATS) {
    assert.ok(/^[0-9a-f]\/[0-9a-f]{2}\/[^/]+_icon\.png$/i.test(c.ic), c.id + ' icon ' + c.ic);
    assert.equal(c.e, undefined, c.id + ' still has an emoji');
    const h = C.ico(c, 20);
    assert.ok(h.includes('pikmin.wiki.gallery/images/') && h.startsWith('<img'), c.id);
  }
  assert.ok(C.ico(C.CAT.cafe).includes('Caf%C3%A9_icon.png'));
});
console.log(`decor map: ${n} checks passed`);
