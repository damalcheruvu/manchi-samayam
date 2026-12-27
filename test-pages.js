/* Checks the built festival pages: every link leads somewhere, nothing is blank, and dates agree with published ones. Run after build.js. */
const fs = require('fs'), path = require('path'); let bad = 0, checked = 0, n = 0, links = 0; const no = (...a) => { bad++; console.log('PAGE', ...a); };
const known = require('./test-festivals.json');
for (const ed of fs.readdirSync(__dirname + '/src/editions')) {
  const out = path.join(__dirname, 'out/' + ed), site = require(`./src/editions/${ed}/site.js`), W = require(`./src/editions/${ed}/words.js`), slug = require('./src/festivals.js').slug;
  const dirs = fs.readdirSync(out + '/festivals', { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name), want = Object.values(W.fest).map(v => slug(v[0])), map = fs.readFileSync(out + '/sitemap.xml', 'utf8'), titles = new Set();
  if (!fs.readFileSync(out + '/robots.txt', 'utf8').includes(`\nSitemap: ${site.url}sitemap.xml\n`)) no(ed, 'robots.txt does not name the sitemap');
  if (new Set(want).size !== want.length) no(ed, 'two festivals share an address');
  for (const s of want) if (!dirs.includes(s)) no(ed, 'no page for', s); for (const d of dirs) if (!want.includes(d)) no(ed, 'left over from an old name:', d);
  for (const d of ['', ...dirs.map(x => x + '/')]) {
    const dir = out + '/festivals/' + d, h = fs.readFileSync(dir + 'index.html', 'utf8'), title = h.match(/<title>(.*?)<\/title>/)[1]; n++;
    if (/undefined|NaN|null|Invalid|<td><\/td>|<b><\/b>/.test(h)) no(ed, d, 'has a blank or broken value'); if (titles.has(title)) no(ed, d, 'title used twice'); titles.add(title);
    if (title.length > 75) no(ed, d, 'title too long', title.length); if (!map.includes(`<loc>${site.url}festivals/${d}</loc>`) || !h.includes(`rel="canonical" href="${site.url}festivals/${d}"`)) no(ed, d, 'address');
    if (/<script|src="http/.test(h)) no(ed, d, 'loads something');
    for (const [, u] of h.matchAll(/<a [^>]*href="([^"#]*)/g)) { links++; if (/^http/.test(u) || !fs.existsSync(path.join(dir, u, 'index.html'))) no(ed, d, 'dead link', u); }
  }
  // the Drik date, or the main one when no other is given, against published dates for 2027
  if (ed === 'telugu') for (const [id, v] of Object.entries(known['hyd 2027'])) if (/^\d\d-\d\d$/.test(v) && W.fest[id]) {
    const h = fs.readFileSync(`${out}/festivals/${slug(W.fest[id][0])}/index.html`, 'utf8'), cell = h.match(/>Hyderabad.*?<\/th><td>(.*?)<\/td>/)[1], got = (cell.match(/Drik: <i>\w+ (\d+ \w+)/) || cell.match(/^<b>\w+ (\d+ \w+)/))[1], exp = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`2027-${v}T12:00Z`)).replace('Sept', 'Sep');
    checked++; if (got !== exp) no(id, 'shows', got, 'published', exp);
  }
}
console.log(`${n} festival pages and ${links} links checked, ${checked} dates compared, ${bad} problems`); process.exit(bad ? 1 : 0);
