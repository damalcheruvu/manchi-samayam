/* Fills an old address with pages that forward to the new one, taking along what the visitor had saved in this browser.
     node tools/forward.js <edition> <folder of the repository that served the old address>
   Used once for each site when it moved in December 2026. Keep the old repositories and their Pages switched on, or old links stop working. */
const fs = require('fs'), path = require('path'), [ed, dir] = process.argv.slice(2), site = require(`../src/editions/${ed}/site.js`), W = require(`../src/editions/${ed}/words.js`), out = path.join(__dirname, '../out', ed);
const names = W.ui.name.join(' · ');
const page = to => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${names}</title><link rel="canonical" href="${site.url}${to}"><meta name="referrer" content="origin">
<meta property="og:title" content="${names}"><meta property="og:description" content="${site.description}"><meta property="og:url" content="${site.url}${to}"><meta property="og:image" content="${site.url}preview.png">
<script>${to ? `location.replace('${site.url}${to}')` : `(function(){var v='';try{v=localStorage.getItem('${site.key}')||''}catch(e){}location.replace('${site.url}'+location.search+(v?'#moved='+encodeURIComponent(v)+'&to='+encodeURIComponent(location.hash):location.hash))})()`}</script><noscript><meta http-equiv="refresh" content="0;url=${site.url}${to}"></noscript></head>
<body style="font:1.125rem/1.6 system-ui,sans-serif;margin:2rem 1.25rem"><p>${names}</p><p>This site has moved to <a href="${site.url}${to}">${site.url}${to}</a></p></body></html>
`;
fs.writeFileSync(path.join(dir, 'index.html'), page(''));
fs.rmSync(path.join(dir, 'festivals'), { recursive: true, force: true });
for (const f of ['', ...fs.readdirSync(out + '/festivals', { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name + '/')]) { fs.mkdirSync(path.join(dir, 'festivals', f), { recursive: true }); fs.writeFileSync(path.join(dir, 'festivals', f, 'index.html'), page('festivals/' + f)); }
// the old offline copy removes itself, so that it never shows the old site again
fs.writeFileSync(path.join(dir, 'sw.js'), `self.addEventListener('install',()=>self.skipWaiting());\nself.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('${site.key}-')).map(x=>caches.delete(x)))).then(()=>self.registration.unregister())));\n`);
for (const f of ['places.txt', 'preview.png', 'manifest.webmanifest']) fs.rmSync(path.join(dir, f), { force: true });
console.log(`${dir} now forwards to ${site.url}`);
