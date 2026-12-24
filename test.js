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
// every activity needs wording in both languages, and every text needs both versions
const W = require('./src/words.js');
for (const x of Rules.ACTIVITIES) if (!(W.acts[x.id] || []).every(Boolean) || (W.acts[x.id] || []).length !== 2) { bad++; console.log('NO WORDING for activity', x.id); }
for (const [k, v] of Object.entries(W.ui)) if (v.length !== 2 || !v[0] || !v[1]) { bad++; console.log('MISSING LANGUAGE', k); }
// no suggested window may ever touch a blocked period
let win = 0;
for (const c of Object.values(C)) for (const act of Rules.ACTIVITIES) for (let i = 0; i < 120; i++) {
  const date = E.addDays('2027-01-01', i * 3), pl = E.plan(date, c, act, [{ star: i % 27, pada: null }], { from: 0, to: 1440 });
  for (const w of E.windows(pl)) { win++; if (w.d.avoid.some(a => a.id !== 'gulika' && a.s < w.e && a.e > w.s) || w.d.karana.some(k => E.isVishti(k.i) && k.s < w.e && k.e > w.s)) { bad++; console.log('OVERLAP', date, act.id); } }
}
console.log('Average offset in minutes:', Object.entries(signed).map(([k, v]) => k + ' ' + (v.reduce((a, b) => a + b, 0) / v.length).toFixed(1)).join(', '));
console.log(`${n} published values compared, worst difference ${worst.toFixed(1)} min; ${win} windows checked for overlap; ${bad} problems`);
process.exit(bad ? 1 : 0);
