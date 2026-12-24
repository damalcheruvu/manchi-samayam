/* Joins src/ and vendor/ into the single file index.html. Run: node build.js */
const fs = require('fs'), r = f => fs.readFileSync(__dirname + '/' + f, 'utf8'), b = f => 'data:font/woff2;base64,' + fs.readFileSync(__dirname + '/' + f).toString('base64');
const css = r('src/style.css').replace('FONT_TELUGU', () => b('vendor/anek-telugu-telugu-wght-normal.woff2')).replace('FONT_LATIN', () => b('vendor/anek-telugu-latin-wght-normal.woff2'));
// everything in src/ui/ shares one private scope, joined in file-name order
const ui = fs.readdirSync(__dirname + '/src/ui').sort().map(f => r('src/ui/' + f)).join('\n');
const code = ['rules', 'festivals', 'surya', 'engine', 'words', 'cities'].map(f => r(`src/${f}.js`)).join('\n') + `\n(() => {\n'use strict';\n${ui}\n})();`;
const safe = s => s.replace(/<\/script/gi, '<\\/script');
fs.writeFileSync(__dirname + '/index.html', r('src/template.html').replace('/*STYLE*/', () => css).replace('/*ASTRO*/', () => safe(r('vendor/astronomy.browser.min.js'))).replace('/*CODE*/', () => safe(code)));
console.log('index.html', (fs.statSync(__dirname + '/index.html').size / 1024).toFixed(0) + ' KB');
