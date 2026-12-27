/* Writes a small page for each festival and vratam, so that they can be found by searching the web: festivals/<name>/index.html, a list of them
   all, and sitemap.xml. Plain HTML with no script. build.js runs it once for each edition: node pages.js <edition> <folder to write to>
   They hold three years from the coming one, so build and publish again each December. A page's address comes from the festival's English
   name in words.js: changing that name changes the address, and links to the old one stop working. */
const fs = require('fs'), path = require('path'), vm = require('vm'), E = require('./src/engine.js'), F = require('./src/festivals.js');
const [ed, out] = process.argv.slice(2), site = require(`./src/editions/${ed}/site.js`), W = require(`./src/editions/${ed}/words.js`), P = require(`./src/editions/${ed}/pages.js`), L = P.local;
const Y0 = +process.env.PAGES_YEAR || new Date(Date.now() + 15 * 864e5).getUTCFullYear(), YEARS = [Y0, Y0 + 1, Y0 + 2];
E.setRegion(site.region);

const c = {}; vm.runInNewContext(fs.readFileSync(__dirname + '/src/cities.js', 'utf8').replace(/const /g, 'var '), c);
const rows = c.CITY_ROWS.split('\n').map(r => r.split('|')), city = ([name, cc]) => { const [n, g, k, lat, lon, z] = rows.find(r => r[0] === name && r[2] === cc); return { name: n, region: c.CITY_REGIONS[g], cc: k, lat: +lat, lon: +lon, tz: c.CITY_ZONES[z] }; };
const LAND = { US: 'USA', CA: 'Canada', AU: 'Australia', GB: 'UK', AE: 'UAE' }, cities = [...site.popular, ['New York', 'US']].map(city).sort((a, b) => (b.cc === 'IN') - (a.cc === 'IN') || (b.cc === 'GB') - (a.cc === 'GB') || (b.cc === 'US') - (a.cc === 'US'));
const home = cities.find(x => x.name === P.home), short = P.short.map(n => cities.find(x => x.name === n));

// every date, for each city, by both methods: all[method][city name] = [{id, date, yearly}]
const all = Object.fromEntries(['surya', 'drik'].map(m => [m, E.using(m, () => Object.fromEntries(cities.map(x => [x.name, E.festivals(`${Y0}-01-01`, `${Y0 + 2}-12-31`, x).filter(f => W.fest[f.id])])))]));
const near = (list, id, date, days = 20) => list.filter(f => [].concat(id).includes(f.id)).map(f => [Math.abs(Date.parse(f.date) - Date.parse(date)) / 864e5, f]).filter(x => x[0] <= days).sort((a, b) => a[0] - b[0]).map(x => x[1])[0];

const fmt = (l, o) => { const f = new Intl.DateTimeFormat(l, { timeZone: 'UTC', ...o }); return d => f.format(new Date(d + 'T12:00Z')).replace('Sept ', 'Sep ').replace(/Sept$/, 'Sep').replace(/^(\w{3}),/, '$1'); };
const long = fmt('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), day = fmt('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }), dayY = fmt('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }), plain = fmt('en-GB', { day: 'numeric', month: 'long' }), longL = fmt(site.locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const time = (ms, tz) => new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit' }).format(new Date(ms)).replace(/\u202f/g, ' '), short2 = fmt('en-GB', { day: 'numeric', month: 'short' }), stamp = (ms, tz) => `<i>${short2(E.dateIn(ms, tz))}, ${time(ms, tz)}</i>`;
const name = id => W.fest[id][0], local = id => W.fest[id][1], slug = id => F.slug(name(id)), tithi = (t, k) => { const n = t === 29 ? 15 : t % 15; return n >= 14 ? W.tithis[n][k] : `${W.ui[t < 15 ? 'shukla' : 'krishna'][k]} ${W.tithis[n][k]}`; };

// what fixes the day of each festival
const RULE = Object.fromEntries(F.YEARLY.map(r => [r.id, { ...r, ...(site.region === 'kannada' && F.KANNADA[r.id]) }])); RULE.toli = { m: 3, t: 10, at: 'rise' };
const AT = { rise: 'at sunrise', early: 'in the early morning', noon: 'at midday', after: 'in the afternoon', dusk: 'just after sunset', mid: 'at midnight', dawn: 'before dawn' };
const full = W.tithis[14][0], OWN = {
  sankranti: 'The day the Sun enters Makara. When it enters after sunset, the next day is kept.', bhogi: 'Always the day before Sankranti, which follows the Sun, not the Moon.', kanuma: 'Always the day after Sankranti, which follows the Sun, not the Moon.',
  varalakshmi: `The Friday ${site.region === 'kannada' ? '' : 'on or '}before Shravana ${full}.`, kama: `The evening of Phalguna ${full}.`, holi: `The day after ${W.fest.kama[0]}.`, mukkoti: 'The Shukla Ekadashi while the Sun is in Dhanu, from mid December to mid January. A calendar year can have two, or none.'
};
const MORE = { krishna: 'Traditions choose this day differently: some go by the tithi at midnight, some by the star Rohini. Temples can be a day apart.', naraka: 'Some families keep the oil bath by the tithi before dawn, others on the morning of Deepavali.' };
/** The time the tithi runs in one city, or the moment the Sun enters Makara. */
function runs(id, date, x) {
  const at = E.zoned(date, 720, x.tz), t = id === 'kama' ? 14 : id === 'mukkoti' ? 10 : RULE[id] && RULE[id].t; if (t == null) return '';
  const s = E.spans('tithi', at - 2 * 864e5, at + 2 * 864e5).filter(z => z.i === t).sort((a, b) => Math.abs(a.s + a.e - 2 * at) - Math.abs(b.s + b.e - 2 * at))[0];
  return s ? `${stamp(s.s, x.tz)} – ${stamp(s.e, x.tz)}` : '';
}

const CSS = `:root{color-scheme:light dark;--t:#f7b916;--bg:#fff;--ink:#231a12;--soft:#6a5b4c;--line:#dccfbd;--tint:#fff4d3}@media(prefers-color-scheme:dark){:root{--t:#e0a30d;--bg:#1a1510;--ink:#f3eadd;--soft:#b9a994;--line:#46392c;--tint:#33270f}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:1.0625rem/1.55 system-ui,"Nirmala UI",sans-serif;-webkit-text-size-adjust:100%}:lang(${site.lang}){line-height:1.75}
header{background:var(--t);color:#2a1a08}.w{max-width:44rem;margin:0 auto;padding:.875rem 1.125rem}header a{color:inherit;font-weight:700;text-decoration:none;display:flex;align-items:center;gap:.5rem}.logo{width:2rem;height:2rem;flex:none}main{padding-bottom:3rem!important}h1{font-size:1.625rem;line-height:1.3;margin:.75rem 0 0}h1 span{display:block;font-size:1.25rem;font-weight:600}h2{font-size:1.1875rem;margin:2rem 0 .25rem;padding-bottom:.25rem;border-bottom:2px solid var(--ink)}p{margin:.625rem 0}
a{color:inherit;text-underline-offset:.2em}small,.s{color:var(--soft);font-size:.9375rem}td small,th small{display:block;font-weight:400}.big{background:var(--tint);border-radius:8px;padding:.75rem 1rem}.big b{display:block;font-size:1.3125rem;line-height:1.35}
table{width:100%;border-collapse:collapse}th,td{text-align:left;vertical-align:top;padding:.5rem .5rem .5rem 0;border-bottom:1px solid var(--line)}th{font-weight:600}.n{font-size:.9375rem}.c th{width:44%}i{font-style:normal;white-space:nowrap}.n td{white-space:nowrap}.l th[colspan]{border:0;padding-bottom:0;font-size:1.0625rem}.l td{padding-top:.125rem;width:33%}.n small{font-size:.8125rem;white-space:normal}summary{cursor:pointer;font-size:1.1875rem;font-weight:700;padding:.75rem 0;border-bottom:1px solid var(--line)}.go{display:inline-block;background:var(--ink);color:var(--bg);border-radius:6px;padding:.75rem 1.125rem;font-weight:700;text-decoration:none}nav{display:flex;flex-wrap:wrap;gap:.375rem 1.25rem}@media(max-width:26rem){.n{font-size:.8125rem}.n th,.n td{padding-right:.25rem}.l{font-size:.9375rem}}`;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'), pages = [];
const logo = require('./src/logo.js');
function page(dir, title, about, body) {
  const url = site.url + dir, up = '../'.repeat(dir.split('/').length - 1); pages.push(url);
  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(about)}"><link rel="canonical" href="${url}"><meta property="og:type" content="article"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(about)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${site.url}preview.png"><meta name="theme-color" content="#f7b916"><link rel="icon" href="${logo.favicon}"><style>${CSS}</style></head>
<body><header><div class="w"><a href="${up}">${logo.header}<span>${W.ui.name.map((x, i) => i ? `<span lang="${site.lang}">${x}</span>` : x).join(' · ')}</span></a></div></header><main class="w">
${body}
</main></body></html>
`;
  fs.mkdirSync(path.join(out, dir), { recursive: true }); fs.writeFileSync(path.join(out, dir, 'index.html'), html);
}
/** One row for all the cities of a country that share a date and times. */
function byCity(id, dates) {
  const g = []; for (const { x, f } of dates) { const s = E.using('surya', () => runs(id, f.date, x)), cell = `<b>${day(f.date)}</b>${s ? `<small>${s}</small>` : ''}${drik(id, x, f)}`, old = g.find(q => q.cell === cell && q.cc === x.cc); if (old) old.names.push(x.name); else g.push({ cc: x.cc, names: [x.name], cell }); }
  return g.map(q => `<tr><th scope="row">${q.names.join(', ')}${LAND[q.cc] || q.cc === 'IN' ? `<small>${LAND[q.cc] || 'India'}</small>` : ''}</th><td>${q.cell}</td></tr>`).join('');
}
const lg = s => `<span lang="${site.lang}">${s}</span>`, methods = `<p>Old printed ${P.almanac}s and modern (Drik) ones place the Sun and Moon slightly differently, so a few dates are a day apart. The main date here is by the traditional method, and the Drik date is given where it is different. Follow the one your temple or family uses.</p>`;
/** The other method's date, where it is different. */
const drik = (id, x, f) => { const o = near(all.drik[x.name], id, f.date); return o && o.date !== f.date ? `<small>Drik: <i>${day(o.date)}</i></small>` : ''; };
const links = ids => `<nav>${ids.map(id => `<a href="../${slug(id)}/">${name(id)}</a>`).join('')}</nav>`;

const homeList = all.surya[home.name], yearly = [...new Set(homeList.filter(f => f.yearly).map(f => f.id))], monthly = [...new Set(F.MONTHLY.map(r => r.id))].filter(id => W.fest[id]);
yearly.forEach((id, i) => {
  const when = homeList.filter(f => f.id === id), f = when[0], y = f.date.slice(0, 4), r = RULE[id], n = name(id), rule = OWN[id] || `${W.masas[r.m][0]} ${tithi(r.t, 0)}, kept on the day that tithi is running ${AT[r.at]}.`;
  const dates = cities.map(x => ({ x, f: near(all.surya[x.name], id, f.date) })).filter(z => z.f), days = [...new Set(dates.map(z => z.f.date))].sort();
  page(`festivals/${slug(id)}/`, `${n.replace(/ \(.*/, "")} ${y}: ${plain(f.date)} in India, and dates by city`, `${n} (${local(id)}) ${y} is on ${long(f.date)} in India. Dates for London, the USA, Canada, Australia and the Gulf, with ${id === 'sankranti' ? 'what the day is for' : 'tithi times'}, and dates for ${YEARS.filter(q => q > y).join(' and ')}.`,
    `<h1>${n} ${y} ${lg(local(id) + ' ' + y)}</h1>
<p class="big"><small>${home.name}, India</small><b>${long(f.date)}</b>${days.length > 1 ? '' : '<small>The same date in every city below.</small>'}</p>
<p>${W.about[id][0]}</p><p class="s">${rule}${MORE[id] ? ' ' + MORE[id] : ''}</p>
<h2>${y} by city</h2><table class="c">${byCity(id, dates)}</table>${r || ['kama', 'mukkoti'].includes(id) ? '<p class="s">The times under each date are when the tithi runs, in that city’s own time.</p>' : ''}
<p><a class="go" href="../../#day/${f.date}">Good times this day, in your city</a></p>
${when.length > 1 ? `<h2>Later dates</h2><table class="n"><tr>${short.map(x => `<th scope="col">${x.name}</th>`).join('')}</tr>${when.slice(1).map(w => `<tr>${short.map(x => { const z = near(all.surya[x.name], id, w.date); return `<td>${z ? dayY(z.date).replace(/ (\d{4})$/, '<br>$1') + drik(id, x, z) : ''}</td>`; }).join('')}</tr>`).join('')}</table>` : ''}
<h2>Why dates differ</h2>${r || OWN[id] ? `<p>${['sankranti', 'bhogi', 'kanuma'].includes(id) ? 'The Sun enters Makara at one moment for the whole world, but that moment can fall on a different day, or after sunset, in another country.' : 'A tithi begins and ends at one moment for the whole world, but sunrise and sunset come at different times in each city. So a festival can be a day earlier or later abroad than in India.'}</p>` : ''}${methods}
<section lang="${site.lang}"><h2>${local(id)} ${y}</h2><p>${short.map(x => { const z = near(all.surya[x.name], id, f.date); return z && L.on(L.city[x.name], longL(z.date)); }).filter(Boolean).join('<br>')}</p><p>${W.about[id][1]}</p>${r ? `<p>${L.rule(W.masas[r.m][1], tithi(r.t, 1), L.at[r.at])}</p><p>${L.differ}</p>` : ''}<p><a href="../../#day/${f.date}">${L.open}</a></p></section>
<h2>Other dates</h2>${links([yearly[(i + yearly.length - 1) % yearly.length], yearly[(i + 1) % yearly.length], ...monthly.slice(0, 2)])}<p><a href="../">All festival dates</a></p>`);
});
// vratams come every month, so each has a year's list
const ALSO = { eka: ['eka', 'toli', 'mukkoti'], shi: ['shi', 'shivaratri'] };
for (const id of monthly) {
  const ids = ALSO[id] || [id], n = name(id).replace(/ \(.*/, ''), list = y => homeList.filter(f => ids.includes(f.id) && f.date.startsWith(y));
  page(`festivals/${slug(id)}/`, `${n} ${Y0} dates for India, UK, USA and Australia`, `All ${n} (${local(id)}) dates in ${Y0} and ${Y0 + 1} for ${short.map(x => x.name).join(', ')}, by the ${P.who} ${P.almanac}.`,
    `<h1>${n} ${Y0} dates ${lg(`${local(id)} ${Y0} ${L.dates}`)}</h1><p>${W.about[id][0]}</p><p lang="${site.lang}">${W.about[id][1]}</p><p><a class="go" href="../../#calendar">See the dates for your city</a></p>
${[Y0, Y0 + 1].map(y => `<h2>${y}</h2><table class="n"><tr>${short.map(x => `<th scope="col">${x.name}</th>`).join('')}</tr>${list(String(y)).map(f => `<tr>${short.map((x, i) => { const z = near(all.surya[x.name], ids, f.date, 3); return `<td>${z ? day(z.date) + (i || f.id === id ? '' : `<small>${name(f.id)}</small>`) + drik(ids, x, z) : ''}</td>`; }).join('')}</tr>`).join('')}</table>`).join('\n')}
<h2>Why dates differ</h2><p>A tithi begins and ends at one moment for the whole world, but sunrise and sunset come at different times in each city, so a vrata can be a day earlier or later abroad.</p>${methods}<h2>Other dates</h2>${links(monthly.filter(q => q !== id))}<p><a href="../">All festival dates</a></p>`);
}
const by3 = short.slice(0, 3);
page('festivals/', `${P.who} festivals ${Y0}: dates for India, UK and USA`, `${P.who} festival dates for ${YEARS.join(', ')} by city, by the ${P.who} ${P.almanac}. ${name('sankranti')}, ${name('ugadi')}, ${name('vinayaka')}, ${name('diwali')} and more.`,
  `<h1>${P.who} festivals ${Y0} ${lg(`${L.all} ${Y0}`)}</h1><p>Tap a festival for more cities, what it is for, and later years.</p>
${YEARS.map((y, i) => `${i ? `<details><summary>${y}</summary>` : `<h2>${y}</h2>`}<table class="n l"><tr>${by3.map(x => `<th scope="col">${x.name}</th>`).join('')}</tr>${homeList.filter(f => f.yearly && f.date.startsWith(String(y))).map(f => `<tr><th colspan="3"><a href="${slug(f.id)}/">${name(f.id)}</a> <span class="s" lang="${site.lang}">${local(f.id)}</span></th></tr><tr>${by3.map(x => { const z = near(all.surya[x.name], f.id, f.date); return `<td>${z ? day(z.date) + drik(f.id, x, z) : ''}</td>`; }).join('')}</tr>`).join('')}</table>${i ? '</details>' : ''}`).join('\n')}
<h2>Every month</h2><nav>${monthly.map(id => `<a href="${slug(id)}/">${name(id)}</a>`).join('')}</nav><h2>Why dates differ</h2>${methods}<p><a class="go" href="../">Today’s good times, for your city</a></p>`);
fs.writeFileSync(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[site.url, ...pages].map(u => `<url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log(`${ed}: ${pages.length} festival pages, ${YEARS[0]} to ${YEARS[2]}`);
