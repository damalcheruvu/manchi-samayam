/* Checks the Kannada edition's traditional method against the printed Sringeri Matha Kannada panchanga (sringeri.net, read 24 Dec 2026).
   times      one in 27 of the tithi (t) and nakshatra (n) end times for 2022-23, 2024-25, 2025-26 and 2026-27; + is after midnight.
              The full set was 2,644 values: half within 6 minutes, 90% within 11.3.
   press      every tithi and nakshatra end time in January 2023 of the Bangalore Press almanac, Mallige Panchanga Darshini (24 and above is
              after midnight; b marks a second end that day), and pressDates its festivals and vratas, read from a seller's photo
   festivals  dates printed for the same four years, compared for Bengaluru
   Run: node test-kannada.js */
const E = require('./src/engine.js'), R = require('./test-kannada.json'), IST = 'Asia/Kolkata', SRI = { lat: 13.4198, lon: 75.2567, tz: IST }, BLR = { lat: 12.97, lon: 77.59, tz: IST };
// lone values far from ours while the ones just before and after agree: a misprint, or misread from the PDF
const ODD = ['2024-07-07 n+4:20', '2024-12-27 n19:26'];
let bad = 0, n = 0; const offs = [], fail = (...a) => { bad++; console.log(...a); };
E.setMethod('surya'); E.setRegion('kannada');
for (const [date, list] of Object.entries(R.times)) for (const x of list.split(' ')) {
  const [h, m] = x.replace(/^[tn]\+?/, '').split(':').map(Number), want = E.zoned(E.addDays(date, +(x[1] === '+')), h * 60 + m, IST);
  const off = Math.min(...E.spans(x[0] === 't' ? 'tithi' : 'nak', want - E.DAY, want + E.DAY).map(s => Math.abs(s.e - want))) / E.MIN; n++; offs.push(off); if (off > 25 && !ODD.includes(`${date} ${x}`)) fail('TIME', date, x, off.toFixed(0) + ' min');
}
// Bangalore Press: close by the traditional method, hours away by the modern one
const press = m => { E.setMethod(m); const o = []; for (const [d, list] of Object.entries(R.press)) for (const x of list.split(' ')) { const [h, i] = x.slice(1).split(':').map(Number), want = E.zoned(d.slice(0, 10), 0, IST) + (h * 60 + i) * E.MIN; o.push(Math.min(...E.spans(x[0] === 't' ? 'tithi' : 'nak', want - E.DAY, want + E.DAY).map(s => Math.abs(s.e - want))) / E.MIN); } return o.sort((a, b) => a - b); };
const modern = press('drik'), old = press('surya'), mid = a => a[a.length >> 1]; if (mid(old) > 6 || old[old.length - 1] > 20 || mid(modern) < 120) fail('PRESS', mid(old), old[old.length - 1], mid(modern));
const jan = E.festivals('2023-01-01', '2023-02-19', BLR); for (const [id, l] of Object.entries(R.pressDates)) for (const d of l.split(' ')) if (!jan.some(g => g.id === id && g.date === d)) fail('PRESS DATE', id, d);
// the panchanga follows another custom, or the tithi falls right on the edge
const KNOWN = ['2023 kama', '2024 ashtami', '2025 ratha', '2025 narasimha']; let f = 0, same = 0;
for (const [span, list] of Object.entries(R.festivals)) {
  const got = E.festivals(...span.split('/'), BLR);
  for (const [id, d] of Object.entries(list)) { f++; if (got.some(g => g.id === id && g.date === d)) same++; else if (!KNOWN.includes(`${d.slice(0, 4)} ${id}`)) fail('FESTIVAL', id, 'printed', d, 'ours', got.filter(g => g.id === id).map(g => g.date).join()); }
}
const eka = E.festivals('2025-04-01', '2027-04-05', SRI).filter(g => ['eka', 'toli', 'mukkoti'].includes(g.id)).map(g => g.date), E1 = R.ekadashi.split(' ');
E1.filter(d => !eka.includes(d)).forEach(d => fail('EKADASHI', d));
// the Telugu edition must not pick up Karnataka's customs
E.setRegion('telugu'); if (!E.festivals('2026-10-01', '2026-10-31', BLR).some(g => g.id === 'dasara' && g.date === '2026-10-20')) fail('REGION', 'Telugu Vijayadashami changed');
offs.sort((a, b) => a - b);
console.log(`Kannada edition: ${n} printed times, typical difference ${offs[n >> 1].toFixed(1)} min, worst ${offs[n - 1].toFixed(1)}; ${same} of ${f} festival dates and ${E1.length} of ${E1.length} Ekadashis the same; ${ODD.length} odd values; Bangalore Press ${old.length} times, typical ${mid(old).toFixed(1)} min, worst ${old[old.length - 1].toFixed(1)} (modern method ${mid(modern).toFixed(0)}); ${bad} problems`.replace(`${E1.length} of ${E1.length}`, `${E1.filter(d => eka.includes(d)).length} of ${E1.length}`));
process.exit(bad ? 1 : 0);
