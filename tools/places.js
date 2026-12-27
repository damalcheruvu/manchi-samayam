/* Makes src/places.txt, the towns and villages of Andhra Pradesh, Telangana and Karnataka, from GeoNames (geonames.org, CC BY 4.0).
   Only needed to refresh the list. Download IN.zip (unzip it) and admin2Codes.txt from https://download.geonames.org/export/dump/ and run:
   node tools/places.js <folder with IN.txt and admin2Codes.txt>
   Output: "=State", then "+Mandal|District", then one line per place: two base-36 digits each for latitude and longitude
   (hundredths of a degree north of 11 and east of 74), "*" if it is a town, and the name. */
const fs = require('fs'), Places = require('../src/places.js'), dir = process.argv[2], STATES = { '02': 'Andhra Pradesh', 40: 'Telangana', 19: 'Karnataka' };
const clean = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[|+=*]/g, ' ').replace(/\s+/g, ' ').trim(), area = s => clean(s).replace(/ (Taluk|taluk|Mandal|mandal|District|district)$/, '');
const rows = fs.readFileSync(dir + '/IN.txt', 'utf8').split('\n').map(l => l.split('\t')).filter(r => STATES[r[10]]);
const dist = Object.fromEntries(fs.readFileSync(dir + '/admin2Codes.txt', 'utf8').split('\n').filter(l => l.startsWith('IN.')).map(l => l.split('\t')).map(([k, n]) => [k.slice(3), area(n)]));
const mandal = Object.fromEntries(rows.filter(r => r[7] === 'ADM3').map(r => [`${r[10]}.${r[11]}.${r[12]}`, area(r[1])]));
const c = (v, from) => Math.round((v - from) * 100).toString(36).padStart(2, '0'), seen = new Set(), out = {};
for (const r of rows) {
  if (r[6] !== 'P' || ['PPLQ', 'PPLH', 'PPLW'].includes(r[7])) continue;                 // abandoned or historical
  // the main town of a mandal is spelled as the mandal is: Rajampet, not Razampeta
  const own = mandal[`${r[10]}.${r[11]}.${r[12]}`], raw = clean(r[1]), name = own && +r[14] > 3000 && Places.sound(own) === Places.sound(raw) ? own : raw, at = `${mandal[`${r[10]}.${r[11]}.${r[12]}`] || ''}|${dist[r[10] + '.' + r[11]] || ''}`, key = r[10] + at + name.toLowerCase();
  if (!/^[A-Za-z]/.test(name) || +r[4] < 11 || +r[4] >= 23.9 || +r[5] < 74 || +r[5] >= 86.9 || seen.has(key)) continue; seen.add(key);
  ((out[r[10]] ||= {})[at] ||= []).push(c(r[4], 11) + c(r[5], 74) + (+r[14] > 3000 ? '*' : '') + name);
}
const text = Object.entries(STATES).map(([k, s]) => `=${s}\n` + Object.keys(out[k]).sort().map(a => `+${a}\n` + out[k][a].sort((x, y) => x.slice(4) < y.slice(4) ? -1 : 1).join('\n')).join('\n')).join('\n');
fs.writeFileSync(__dirname + '/../src/places.txt', text + '\n'); console.log(seen.size, 'places', (text.length / 1024).toFixed(0), 'KB');
