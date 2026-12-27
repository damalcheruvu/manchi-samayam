/* Joins src/ and vendor/ into one self-contained index.html for each edition. Run: node build.js
   Each goes to out/<edition>/, ready for the repository that serves it. The index.html, sw.js and festivals/ in this folder only forward the old address (tools/forward.js). */
const fs = require('fs'), r = f => fs.readFileSync(__dirname + '/' + f, 'utf8'), b = f => 'data:font/woff2;base64,' + fs.readFileSync(__dirname + '/' + f).toString('base64');
const logo = require('./src/logo.js');
const put = (s, map) => Object.entries(map).reduce((s, [k, v]) => s.split(k).join(v), s), safe = s => s.replace(/<\/script/gi, '<\\/script');
// everything in src/ui/ shares one private scope, joined in file-name order
const ui = fs.readdirSync(__dirname + '/src/ui').sort().map(f => r('src/ui/' + f)).join('\n');
for (const ed of fs.readdirSync(__dirname + '/src/editions')) {
  const dir = `src/editions/${ed}/`, site = require(`./${dir}site.js`), W = require(`./${dir}words.js`), out = `${__dirname}/out/${ed}/`, title = `${W.ui.name[0]}: ${site.title[0]}`;
  const css = put(r('src/style.css'), { FONT_LOCAL: b(`vendor/${site.font}-local.woff2`), FONT_LATIN: b(`vendor/${site.font}-latin.woff2`), FONT_RANGE: site.fontRange, 'lang(LANG)': `lang(${site.lang})` });
  const code = ['src/rules.js', 'src/festivals.js', 'src/surya.js', 'src/engine.js', 'src/places.js', dir + 'site.js', dir + 'words.js', 'src/cities.js'].map(r).join('\n') + `\n(() => {\n'use strict';\n${ui}\n})();`;
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(out + 'index.html', put(r('src/template.html'), { '<!--TITLE-->': title, '<!--DESC-->': site.description, '<!--NAMES-->': W.ui.name.join(' · '), '<!--URL-->': site.url, '<!--LOGO-->': logo.header, '<!--FAVICON-->': logo.favicon, '<!--HOW-->': r(dir + 'how.html').trim(), '<!--SISTER-->': site.sister ? (([what, name, lang, url]) => `<p class="sis">${what}: <a lang="${lang}" href="${url}">${name}</a></p>`)(site.sister) : '', '/*STYLE*/': css, '/*ASTRO*/': safe(r('vendor/astronomy.browser.min.js')), '/*CODE*/': safe(code) }));
  fs.copyFileSync(`${__dirname}/${dir}preview.png`, out + 'preview.png');   // the picture shown when the link is shared
  // every place in the edition's own states, and only the towns of the others
  let own = false; fs.writeFileSync(out + 'places.txt', r('src/places.txt').split('\n').filter(l => { if (l[0] === '=') own = site.states.includes(l.slice(1)); return own || '=+'.includes(l[0]) || l[4] === '*'; }).filter((l, i, a) => l[0] !== '+' || a[i + 1] && !'=+'.includes(a[i + 1][0])).join('\n'));
  fs.writeFileSync(out + 'robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${site.url}sitemap.xml\n`);   // tells every search engine where the list of pages is
  // offline use and "Add to home screen"
  fs.writeFileSync(out + 'sw.js', put(r('src/sw.js'), { SITE_KEY: site.key }));
  fs.writeFileSync(out + 'manifest.webmanifest', JSON.stringify({ name: title, short_name: W.ui.name[0], description: site.appDescription, start_url: './#today', scope: './', display: 'standalone', background_color: '#f7b916', theme_color: '#f7b916', icons: [192, 512].map(n => ({ src: `icon-${n}.png`, sizes: `${n}x${n}`, type: 'image/png', purpose: n === 192 ? 'any' : 'any maskable' })) }, null, 2) + '\n');
  for (const n of [192, 512]) fs.copyFileSync(`${__dirname}/icon-${n}.png`, `${out}icon-${n}.png`); fs.writeFileSync(out + '.nojekyll', ''); for (const f of fs.readdirSync(__dirname).filter(f => /^google\w+\.html$/.test(f))) fs.copyFileSync(`${__dirname}/${f}`, out + f);   // the google file proves to Google Search Console who owns the sites
  console.log(`${out.slice(__dirname.length + 1)}index.html`, (fs.statSync(out + 'index.html').size / 1024).toFixed(0) + ' KB');
  // a page for each festival, for people searching the web; both editions at once, as this is the slow part
  require('child_process').spawn(process.execPath, [__dirname + '/pages.js', ed, out], { stdio: 'inherit' }).on('close', code => { if (code) process.exitCode = 1; });
}
