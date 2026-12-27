/* Draws the pictures made from src/logo.js: icon-192.png and icon-512.png, and each edition's preview.png, shown when a link is shared.
   Only needed after changing the logo or a site's name. It uses Playwright, which the build itself does not need: node tools/pictures.js
   Everything in preview.png stays within the middle 630 pixels, because some apps show only a square cut from the centre. */
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), L = require('../src/logo.js'), ROOT = path.join(__dirname, '..');
const font = f => `url(data:font/woff2;base64,${fs.readFileSync(`${ROOT}/vendor/${f}.woff2`).toString('base64')})`, svg = (px, scale) => `<svg width="${px}" height="${px}" viewBox="-100 -100 200 200"><g transform="scale(${scale})">${L.full}</g></svg>`;
(async () => {
  const b = await chromium.launch(), p = await b.newPage(), shoot = async (w, h, html, file) => { await p.setViewportSize({ width: w, height: h }); await p.setContent(`<style>*{box-sizing:border-box;margin:0}body{width:${w}px;height:${h}px;background:${L.TURMERIC};color:${L.INK};display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.25;text-align:center}svg{display:block}</style>${html}`); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: `${ROOT}/${file}` }); console.log(file); };
  for (const n of [192, 512]) await shoot(n, n, svg(n, .81), `icon-${n}.png`);      // phones may cut the icon to a circle, so it stays inside one
  for (const ed of fs.readdirSync(ROOT + '/src/editions')) {
    const s = require(`../src/editions/${ed}/site.js`), W = require(`../src/editions/${ed}/words.js`);
    await shoot(1200, 630, `<style>@font-face{font-family:A;src:${font(s.font + '-local')};font-weight:100 800;unicode-range:${s.fontRange}}@font-face{font-family:A;src:${font(s.font + '-latin')};font-weight:100 800}body{font-family:A}</style>
${svg(330, 1)}<b lang="${s.lang}" style="font-size:5.375rem;font-weight:800;line-height:1.4;margin-top:.5rem">${W.ui.name[1]}</b><span style="font-size:2.875rem;font-weight:650">${W.ui.name[0]}</span><span style="font-size:2.125rem">${s.title[0]}</span>`, `src/editions/${ed}/preview.png`);
  }
  await b.close();
})();
