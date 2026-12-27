/* Compares the engine with Drik Panchang's published timings (read 24 Dec 2026). Run: node test.js */
const E = require('./src/engine.js'), Rules = require('./src/rules.js');
const C = { hyd: { lat: 17.38405, lon: 78.45636, tz: 'Asia/Kolkata' }, dal: { lat: 32.78306, lon: -96.80667, tz: 'America/Chicago' }, lon: { lat: 51.50853, lon: -0.12574, tz: 'Europe/London' }, syd: { lat: -33.86785, lon: 151.20732, tz: 'Australia/Sydney' }, maa: { lat: 13.08784, lon: 80.27847, tz: 'Asia/Kolkata' } };
// 24h local times; +hh:mm means next day
const REF = [
  ['hyd', '2026-12-24', { rise: '06:43', set: '17:49', tithi: ['06:57', '+03:07'], nak: ['+01:47'], yoga: ['12:51'], karana: ['06:57', '17:01', '+03:07'], rahu: ['13:39-15:02'], yama: ['06:43-08:06'], gulika: ['09:29-10:53'], durm: ['10:25-11:09', '14:51-15:35'], varj: ['12:12-13:35'], amrita: ['17:04-18:28'], abhijit: '11:54-12:38', masa: [8, false] }],
  ['hyd', '2026-06-09', { rise: '05:41', set: '18:50', tithi: ['+02:34'], nak: ['09:39'], yoga: ['08:19'], karana: ['15:05', '+02:34'], rahu: ['15:33-17:11'], yama: ['08:58-10:37'], gulika: ['12:15-13:54'], durm: ['08:19-09:11', '23:10-23:54'], varj: ['19:08-20:43'], amrita: ['+04:37-+06:12'], abhijit: '11:49-12:42', masa: [2, true] }],
  ['dal', '2026-07-15', { rise: '06:30', set: '20:36', tithi: ['22:22'], nak: ['11:16'], yoga: ['18:00'], karana: ['11:48', '22:22'], rahu: ['13:33-15:19'], yama: ['08:16-10:02'], gulika: ['11:47-13:33'], durm: ['13:05-14:01'], varj: ['23:03-+00:32'], masa: [3, false] }],
  ['lon', '2026-06-21', { rise: '04:43', set: '21:22', tithi: ['10:50'], nak: ['05:01'], yoga: ['06:51'], karana: ['10:50', '22:54'], rahu: ['19:17-21:22'], yama: ['13:02-15:07'], gulika: ['17:12-19:17'], durm: ['19:08-20:15'], varj: ['12:28-14:08'], amrita: ['22:25-+00:04'], abhijit: '12:29-13:36', masa: [2, false] }],
  ['syd', '2026-10-10', { rise: '06:21', set: '19:04', tithi: ['+02:49'], nak: ['+03:12'], yoga: ['+03:32'], karana: ['14:54', '+02:49'], rahu: ['09:32-11:07'], yama: ['14:18-15:53'], gulika: ['06:21-07:56'], durm: ['06:21-07:12', '07:12-08:02'], varj: ['11:21-12:59'], amrita: ['21:06-22:44'], abhijit: '12:17-13:08', masa: [5, false] }],
  ['hyd', '2027-03-06', { rise: '06:31', set: '18:24', tithi: ['12:03'], yoga: ['+03:05'], karana: ['12:03', '+00:58'], rahu: ['09:29-10:59'], yama: ['13:57-15:26'], gulika: ['06:31-08:00'], durm: ['06:31-07:19', '07:19-08:06'], varj: ['08:44-10:29'], amrita: ['19:16-21:02'], abhijit: '12:04-12:51', masa: [10, false] }],
  ['dal', '2026-11-08', { rise: '06:51', set: '17:30', tithi: ['+01:01'], nak: ['19:54'], yoga: ['15:33'], karana: ['12:26', '+01:01'], rahu: ['16:10-17:30'], yama: ['12:11-13:31'], gulika: ['14:51-16:10'], durm: ['16:05-16:48'], varj: ['+01:57-+03:40'], amrita: ['10:32-12:14'], abhijit: '11:49-12:32', masa: [6, false] }],
  ['maa', '2026-03-19', { rise: '06:14', set: '18:20', tithi: ['06:52', '+04:52'], nak: ['+04:05'], rahu: ['13:47-15:18'] }]
];
const signed = {};
let n = 0, worst = 0, bad = 0;
const cmp = (label, got, want) => { n++; const e = Math.abs(got - want) / 6e4, k = label.split(' ')[2].replace(/\d+e?$/, ''); (signed[k] = signed[k] || []).push((got - want) / 6e4); worst = Math.max(worst, e); if (!(e <= 2.01)) { bad++; console.log('MISMATCH', label, isNaN(e) ? 'missing' : e.toFixed(1) + ' min'); } };
for (const [c, date, r] of REF) {
  const d = E.day(date, C[c]), T = s => { const p = s[0] === '+', [h, m] = s.replace('+', '').split(':'); return E.zoned(p ? E.addDays(date, 1) : date, h * 60 + +m, C[c].tz); };
  const flo = 3e4, tag = c + ' ' + date + ' ';                    // published values are truncated to the minute
  cmp(tag + 'rise', d.rise - flo, T(r.rise)); cmp(tag + 'set', d.set - flo, T(r.set));
  for (const k of ['tithi', 'nak', 'yoga', 'karana']) (r[k] || []).forEach((x, i) => cmp(tag + k + i, d[k][i].e - flo, T(x)));
  const rng = (k, list, want) => { if (list.length !== want.length) { bad++; console.log('COUNT', tag + k, list.length, want.length); } want.forEach((x, i) => { const [a, b] = x.split('-'); cmp(tag + k + i, (list[i] || {}).s - flo, T(a)); cmp(tag + k + i + 'e', (list[i] || {}).e - flo, T(b)); }); };
  for (const k of ['rahu', 'yama', 'gulika', 'durm', 'varj']) if (r[k]) rng(k, d.avoid.filter(x => x.id === k), r[k]);
  if (r.amrita) rng('amrita', d.amrita, r.amrita);
  if (r.abhijit) rng('abhijit', [d.abhijit], [r.abhijit]);
  if (r.masa) { n++; if (d.masa.i !== r.masa[0] || d.masa.adhika !== r.masa[1]) { bad++; console.log('MASA', tag, d.masa); } }
}
// 2027 moudhyam windows as listed by ap7am.com
const run = k => { const o = []; let p = false; for (let t = Date.UTC(2027, 0, 1); t < Date.UTC(2028, 0, 1); t += E.DAY) { const v = E.moudhyam(t)[k]; if (v !== p) o.push(new Date(t).toISOString().slice(0, 10)); p = v; } return o.join(' to '); };
console.log('Guru moudhyam 2027:', run('guru'), '(listed 2027-08-16 to 2027-09-15)');
console.log('Shukra moudhyam 2027:', run('shukra'), '(listed 2027-07-06 to 2027-09-17)');
// planet positions and lagna, Hyderabad 21:55:38, Lahiri, mean nodes (Drik Panchang sidereal positions)
const dms = (r, d, m, s) => r * 30 + d + m / 60 + s / 3600;
const CHARTS = [
  ['2026-12-24', dms(4, 5, 36, 37), [dms(8, 8, 37, 39), dms(2, 17, 32, 49), dms(4, 14, 30, 37), dms(8, 4, 3, 37), dms(4, 2, 33, 46), dms(6, 22, 9, 20), dms(11, 13, 51, 42), dms(9, 28, 59, 16)], [4]],
  ['1985-08-14', dms(11, 28, 55, 12), [dms(3, 28, 8, 57), dms(3, 6, 2, 39), dms(3, 19, 31, 54), dms(3, 21, 45, 3), dms(9, 17, 3, 27), dms(2, 20, 31, 11), dms(6, 28, 7, 24), dms(0, 19, 32, 17)], [3, 4]]
];
let worstArc = 0;
for (const [date, lagna, pos, retro] of CHARTS) {
  const b = E.birth(date, 21 * 60 + 55 + 38 / 60, C.hyd), arc = (x, y) => Math.abs((x - y + 540) % 360 - 180) * 60;
  pos.forEach((p, i) => { n++; const e = arc(b.planets[i].lon, p); worstArc = Math.max(worstArc, e); if (e > 1.5) { bad++; console.log('PLANET', date, i, e.toFixed(2) + ' arcmin'); } });
  // their snapshot is consistently 49 s off the printed clock time; our point is on the true horizon to 0.2 arcmin
  n++; const e = arc(b.lagna.lon, lagna); if (e > 20) { bad++; console.log('LAGNA', date, e.toFixed(1) + ' arcmin'); } 
  b.planets.slice(0, 7).forEach((p, i) => { if (p.retro !== retro.includes(i)) { bad++; console.log('RETRO', date, i, p.retro); } });
  const D = b.dashas, yrs = (D[8].e - D[0].s) / (365.25 * E.DAY);
  if (Math.abs(yrs - 120) > 1e-6 || !(D[0].s <= b.t && b.t < D[0].e) || D[0].planet !== E.starLord(b.star) || D.some(x => Math.abs(x.sub[8].e - x.e) > 1000)) { bad++; console.log('DASHA', date, yrs); }
}
// 5 Feb 1962: Sun to Saturn and Ketu were all in Makara, just after a new moon
const g62 = E.birth('1962-02-05', 550, C.hyd);
// Shani and Guru entering a rashi, for Hyderabad, from drikpanchang.com (read 26 Dec 2026): planet, India time, rashi entered or gone back to
const MOVES = `Jupiter 2021-04-06T01:50 10|Jupiter 2021-09-14T11:42 9|Jupiter 2021-11-21T02:05 10|Jupiter 2025-05-14T23:20 2|Jupiter 2025-10-18T21:39 3|Jupiter 2025-12-05T15:38 2|Jupiter 2026-06-02T02:25 3|Jupiter 2026-10-31T12:50 4|Jupiter 2028-02-28T18:50 4|Jupiter 2028-07-24T15:51 5|Jupiter 2028-12-26T14:01 6|Saturn 2022-04-29T12:17 10|Saturn 2022-07-12T10:27 9|Saturn 2025-03-29T23:01 11|Saturn 2027-06-03T06:23 0|Saturn 2027-10-20T06:05 11|Saturn 2029-08-08T13:19 1|Saturn 2029-10-05T15:46 0`.split('|').map(x => x.split(' '));
for (const b of ['Jupiter', 'Saturn']) { const T = E.transits(b, Date.UTC(2020, 1, 1), Date.UTC(2031, 0, 1)); for (const [p, d, r] of MOVES) if (p === b) { const at = Date.parse(d + ':00+05:30'), x = T.find(z => Math.abs(z.s - at) < 6 * 36e5 && z.i === +r); if (!x) { bad++; console.log('TRANSIT', p, d); } } }
{ // who has which Shani period while Shani is in Meena, as published for 2026: Kumbha, Meena, Mesha; Simha; Dhanussu
  const now = Date.UTC(2026, 5, 15), on = k => [...Array(12).keys()].filter(r => { const x = E.gochara(r, now)[k]; return x && x.on; }).join(), day = t => new Date(t + 198e5).toISOString().slice(0, 10), kumbha = E.gochara(10, Date.UTC(2027, 7, 1)).sadeSati;
  if (on('sadeSati') !== '0,10,11' || on('ashtama') !== '4' || on('ardha') !== '8') { bad++; console.log('SHANI PERIODS', on('sadeSati'), on('ashtama'), on('ardha')); }
  if (on('guruBala') !== '2,5,7,9,11') { bad++; console.log('GURU BALAM', on('guruBala')); }     // Guru in Karkataka is 2nd from Mithuna, 5th from Meena, 7th from Makara, 9th from Vrischika, 11th from Kanya
  // the stays listed as coming next follow on from the one running now
  for (let r = 0; r < 12; r++) for (const x of [E.gochara(r, now).shani, E.gochara(r, now).guru]) if (x.next.length !== 2 || x.next[0].s !== x.until || x.next[1].s !== x.next[0].e || x.next.some(z => z.house !== (z.rashi - r + 12) % 12 + 1)) { bad++; console.log('NEXT STAYS', r, JSON.stringify(x)); }
  if (kumbha.on || !kumbha.started || kumbha.parts.length !== 2 || day(kumbha.parts[0].e) !== '2027-06-03' || day(kumbha.e) !== '2028-02-23') { bad++; console.log('SADE SATI BREAK', JSON.stringify(kumbha)); }
}
if (g62.planets.some((p, i) => p.rashi !== (i === 7 ? 3 : 9)) || g62.tithi !== 0 || g62.masa.i !== 10) { bad++; console.log('1962 GATHERING', g62.planets.map(p => p.rashi)); }
console.log('Planets: worst difference ' + worstArc.toFixed(2) + ' arcmin');
// lagna changes, New Delhi 24 Dec 2026
const del = { lat: 28.63576, lon: 77.22445, tz: 'Asia/Kolkata' }, L0 = E.lagnas(E.zoned('2026-12-24', 420, del.tz), E.zoned('2026-12-24', 1430, del.tz), del);
['08:43', '10:25', '11:53', '13:18', '14:53', '16:49', '19:03', '21:24', '23:41'].forEach((x, i) => { const [h, m] = x.split(':'); cmp('del 2026-12-24 lagna' + i, L0[i].e - 3e4, E.zoned('2026-12-24', +h * 60 + +m, del.tz)); });
// festival and vratam dates published by Drik Panchang (Telugu calendar, read 24 Dec 2026)
const FEST = require('./test-festivals.json'); let fn = 0;
for (const [k, r] of Object.entries(FEST)) {
  const [c, y] = k.split(' '), got = E.festivals(y + '-01-01', y + '-12-31', C[c === 'dal' ? 'dal' : c]);
  for (const [id, list] of Object.entries(r)) for (const x of list.split(' ')) { fn++; if (!got.some(f => f.date === `${y}-${x}` && (f.id === id || (id === 'eka' && ['toli', 'mukkoti'].includes(f.id))))) { bad++; console.log('FESTIVAL', k, id, 'published', x, 'ours', got.filter(f => f.id === id).map(f => f.date.slice(5)).join(' ')); } }
}
console.log(fn + ' published festival and vratam dates compared');
// in every edition: wording for each activity, both languages for every text, and the same texts as the Telugu edition
const fs = require('fs'), base = require('./src/editions/telugu/words.js'), two = v => Array.isArray(v) && v.length === 2 && v.every(Boolean), NAMED = ['varalakshmi', 'kama', 'holi', 'bhogi', 'sankranti', 'kanuma', 'mukkoti', 'toli', ...['YEARLY', 'MONTHLY'].flatMap(k => require('./src/festivals.js')[k].map(f => f.id))], used = new Set();
for (const ed of fs.readdirSync(__dirname + '/src/editions')) {
  const W = require(`./src/editions/${ed}/words.js`), no = (...a) => { bad++; console.log(ed + ':', ...a); };
  for (const [k, n] of [['dashaM', 9], ['shaniM', 12], ['guruM', 12], ['houseM', 12]]) if (W[k].length !== n || !W[k].every(two)) no(k, 'needs', n, 'meanings in both languages');
  for (const x of Rules.ACTIVITIES) { if (!two(W.acts[x.id])) no('no wording for activity', x.id); if (!two(W.groups[x.group])) no('no group', x.group); }
  for (const [id, v] of Object.entries(W.fest)) { used.add(id); if (!two(v)) no('festival needs both languages', id); if (!NAMED.includes(id)) no('no rule for festival', id); if (!two(W.about[id])) no('no line about festival', id); }
  for (const k of Object.keys(base)) { if (Array.isArray(base[k])) { if (W[k].length !== base[k].length || !W[k].every(two)) no('list', k); } else if (k !== 'fest' && k !== 'about') for (const j of Object.keys(base[k])) if (!W[k][j]) no('missing', k, j); }
  for (const [k, v] of Object.entries(W.ui)) if (!two(v) || !base.ui[k]) no('text', k);
  for (const [k, f] of Object.entries(W.say)) if (!two(f('A', 'B', 'C', 'D')) || !base.say[k]) no('sentence', k);
  const keys = [...fs.readFileSync(`${__dirname}/src/editions/${ed}/words.js`, 'utf8').split('    ui: {')[1].matchAll(/(?:^|[\s,])(\w+): \[/g)].map(m => m[1]); keys.filter((k, i) => keys.indexOf(k) !== i).forEach(k => no('same key twice', k));
}
for (const id of NAMED) if (!used.has(id)) { bad++; console.log('festival no edition names:', id); }
// Ugadi figures: the income and expense tables printed for these years, and the respect figures for one
{
  const seen = { 2015: [6, '14 8 11 5 8 11 8 14 2 5 5 2', '14 8 5 5 14 5 8 14 8 2 2 8'], 2017: [3, '5 14 2 11 14 2 14 5 8 11 11 8', '5 11 11 8 2 11 11 5 11 5 5 11'], 2018: [0, '2 11 14 8 11 14 11 2 5 8 8 5', '14 5 2 2 11 2 5 14 5 14 14 5'], 2026: [4, '11 5 8 2 5 8 5 11 14 2 2 14', '5 14 11 11 5 11 14 5 11 8 8 11'], 2027: [3, '5 14 2 11 14 2 14 5 8 11 11 8', '5 11 11 8 2 11 11 5 11 5 5 11'] };
  for (const [y, [d, a, b]] of Object.entries(seen)) { const f = E.ugadiFigures(y + '-08-01'), j = k => f.rashis.map(x => x[k]).join(' '); if (E.weekday(f.from) !== d || j('income') !== a || j('expense') !== b) { bad++; console.log('UGADI FIGURES', y, f.from, j('income'), '|', j('expense')); } }
  const f = E.ugadiFigures('2026-12-27'), got = f.rashis.map(x => x.respect + ',' + x.disrespect[0]).join(' ');
  if (f.from !== '2026-03-19' || f.next !== '2027-04-07' || got !== '2,4 5,4 1,7 4,7 7,3 3,3 6,3 2,6 5,6 1,2 4,2 7,5' || String(f.rashis[4].disrespect) !== '3,7') { bad++; console.log('UGADI RESPECT', f.from, f.next, got); }
}
// places: found when typed in English, Telugu or Kannada letters, with common misspellings, and town before village
{
  const c = {}, P = require('./src/places.js'); require('vm').runInNewContext(fs.readFileSync(__dirname + '/src/cities.js', 'utf8').replace(/const /g, 'var '), c);
  const cities = c.CITY_ROWS.split('\n').map(r => { const [name, g, cc, a, o] = r.split('|'); return { name, region: c.CITY_REGIONS[g], cc, lat: +a, lon: +o }; }), places = P.read(fs.readFileSync(__dirname + '/src/places.txt', 'utf8'));
  const want = { Tirupathi: 'Tirupati', 'తిరుపతి': 'Tirupati', 'హైదరాబాద్': 'Hyderabad', Hydrabad: 'Hyderabad', Vijaywada: 'Vijayawada', 'విజయవాడ': 'Vijayawada', 'విశాఖపట్నం': 'Visakhapatnam', 'వైజాగ్': 'Visakhapatnam', Vizag: 'Visakhapatnam', 'గుంటూరు': 'Guntur', 'చెన్నై': 'Chennai', 'లండన్': 'London', Croydon: 'Croydon', 'ಬೆಂಗಳೂರು': 'Bengaluru', Bangalore: 'Bengaluru', 'ಮೈಸೂರು': 'Mysuru', 'ಮಂಡ್ಯ': 'Mandya', 'ಹುಬ್ಬಳ್ಳಿ': 'Hubballi',
    'దామలచెరువు': 'Damalcheruvu, Pakala', 'పాకాల': 'Pakala, Tirupati', Pakala: 'Pakala, Tirupati', Piler: 'Pileru, Annamayya', Kuppam: 'Kuppam, Chittoor', Gudivada: 'Gudivada, Krishna', Rajampet: 'Rajampet, Annamayya', 'ಮದ್ದೂರು': 'Maddur, Mandya', 'Kothapalle, Pakala': 'Kottapalli, Pakala' };
  for (const [q, w] of Object.entries(want)) { const h = P.search(q, [cities, places], c.CITY_ALSO)[0], got = h && `${h.c.name}, ${h.c.region}`; if (!got || !got.startsWith(w)) { bad++; console.log('PLACE', q, 'found', got, 'expected', w); } }
  for (const x of places) if (!(x.lat > 11 && x.lat < 24 && x.lon >= 74 && x.lon < 87 && x.name && x.region)) { bad++; console.log('PLACE out of range', x); break; }
  console.log(places.length + ' towns and villages read, ' + Object.keys(want).length + ' searches checked');
}
// no suggested window may ever touch a blocked period
let win = 0;
for (const c of Object.values(C)) for (const act of Rules.ACTIVITIES) for (let i = 0; i < 120; i++) {
  const date = E.addDays('2027-01-01', i * 3), pl = E.plan(date, c, act, [{ star: i % 27, pada: null }], { from: 0, to: 1440 });
  for (const w of E.windows(pl)) { win++; if (w.d.avoid.some(a => a.id !== 'gulika' && a.s < w.e && a.e > w.s) || w.d.karana.some(k => E.isVishti(k.i) && k.s < w.e && k.e > w.s)) { bad++; console.log('OVERLAP', date, act.id); } }
}
console.log('Average offset in minutes:', Object.entries(signed).map(([k, v]) => k + ' ' + (v.reduce((a, b) => a + b, 0) / v.length).toFixed(1)).join(', '));
console.log(`${n} published values compared, worst difference ${worst.toFixed(1)} min; ${win} windows checked for overlap; ${bad} problems`);
process.exit(bad ? 1 : 0);
