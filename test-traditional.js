/* Checks the traditional (Surya Siddhanta) method. Published values read 24 Dec 2026. Run: node test-traditional.js
   times      tithi and nakshatram end times for Hyderabad, ap7am.com "Traditional" (that site fitted its own corrections to a printed panchangam)
   kyoto      tithis elapsed at sunrise, Ujjain local time, from the Kyoto University Surya Siddhanta program (M. Yano, M. Fushimi)
   festivals  ap7am.com traditional dates for Hyderabad */
const E = require('./src/engine.js'), Rules = require('./src/rules.js'), R = require('./test-traditional.json');
const HYD = { lat: 17.385, lon: 78.4867, tz: 'Asia/Kolkata' }, DAL = { lat: 32.78306, lon: -96.80667, tz: 'America/Chicago' };
let bad = 0, n = 0, worst = 0, sum = 0; const fail = (...a) => { bad++; console.log(...a); };
E.setMethod('surya');
for (const [date, row] of Object.entries(R.times)) row.forEach((list, k) => {
  const d = E.day(date, HYD), next = E.day(E.addDays(date, 1), HYD), ends = [...d[k ? 'nak' : 'tithi'], ...next[k ? 'nak' : 'tithi']].map(x => x.e);
  for (const x of list.split(' ')) {
    const plus = x.lastIndexOf('+') + 1, [h, m] = x.slice(plus).split(':'), want = E.zoned(E.addDays(date, plus), h * 60 + +m, HYD.tz), off = Math.min(...ends.map(e => Math.abs(e - want))) / 6e4;
    n++; sum += off; worst = Math.max(worst, off); if (off > 15) fail('TIME', date, k ? 'nakshatram' : 'tithi', x, off.toFixed(1) + ' min');
  }
});
let far = 0; const S = require('./src/surya.js');
for (const [when, want] of Object.entries(R.kyoto)) {
  const [date, hm] = when.split(' '), [h, m] = hm.split(':'), t = Date.parse(date + 'T00:00Z') + (h * 60 + +m) * 6e4 - 75.8 / 360 * 864e5;
  const off = Math.abs((((S.moon(t) - S.sun(t)) / 12 - want) % 30 + 45) % 30 - 15); far = Math.max(far, off); if (off > .015) fail('KYOTO', when, off.toFixed(3));
}
// days where the published list follows another custom (for example Ashtami at midnight for Krishnashtami), not another calculation
const CUSTOM = ['2026 varalakshmi', '2026 naraka', '2027 kama', '2027 holi', '2027 krishna', '2027 atla', '2027 kartika']; let f = 0, same = 0;
for (const [y, list] of Object.entries(R.festivals)) {
  const got = E.festivals(y + '-01-01', y + '-12-31', HYD);
  for (const [id, md] of Object.entries(list)) { f++; if (got.some(g => g.id === id && g.date === `${y}-${md}`)) same++; else if (!CUSTOM.includes(`${y} ${id}`)) fail('FESTIVAL', y, id, 'published', md, 'ours', got.filter(g => g.id === id).map(g => g.date).join()); }
}
// the two methods must not leak into each other
const a = E.day('2027-01-05', HYD).nak[0].e, b = E.using('drik', () => E.day('2027-01-05', HYD).nak[0].e); if (a === b || E.getMethod() !== 'surya' || E.day('2027-01-05', HYD).nak[0].e !== a) fail('METHODS MIXED');
let win = 0;
for (const c of [HYD, DAL]) for (const act of Rules.ACTIVITIES) for (let i = 0; i < 60; i++) for (const w of E.windows(E.plan(E.addDays('2027-01-02', i * 6), c, act, [{ star: i % 27, pada: null }], { from: 0, to: 1440 }) || [])) {
  win++; if (w.d.avoid.some(x => x.id !== 'gulika' && x.s < w.e && x.e > w.s) || w.d.karana.some(k => E.isVishti(k.i) && k.s < w.e && k.e > w.s)) fail('OVERLAP', w.d.date, act.id);
}
console.log(`Traditional method: ${n} published times, average difference ${(sum / n).toFixed(1)} min, worst ${worst.toFixed(1)}; ${Object.keys(R.kyoto).length} Kyoto values, worst ${far.toFixed(4)} tithi; ${same} of ${f} festival dates the same (the rest are known differences of custom); ${win} windows; ${bad} problems`);
process.exit(bad ? 1 : 0);
