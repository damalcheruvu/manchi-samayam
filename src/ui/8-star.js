// My star: birth star, naming letters, jathaka chakram and dasha from birth details. Calculations only, no predictions.
const CELL = [11, 0, 1, 2, 10, null, null, 3, 9, null, null, 4, 8, 7, 6, 5];       // South Indian layout, fixed rashis
function chakram(b, title, f) {
  const at = r => [...(f(b.lagna) === r ? [9] : []), ...b.planets.flatMap((p, i) => f(p) === r ? [i] : [])];
  return `<figure class="chak"><div>${CELL.map((r, k) => r == null ? (k === 5 ? `<figcaption>${title}</figcaption>` : '') : `<p class="${f(b.lagna) === r ? 'lag' : ''}"><small>${w(W.rashis, r)}</small>${at(r).map(i => `<abbr title="${i === 9 ? t('lagna') : w(W.planets, i)}">${w(W.short, i)}</abbr>`).join(' ')}</p>`).join('')}</div></figure>`;
}
const monthYear = ms => dt(loc(), { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(ms));
function chartHtml(q) {
  const b = E.birth(q.date, q.min, q.city), now = Date.now(), L = W.letters[b.star][S.lang].split(' '), used = S.people.some(p => p.star === b.star && p.pada === b.pada), nb = b.masa.adhika ? null : E.tithiDay(b.masa.i, b.tithi, today(), S.city);
  const warn = [];
  if (b.edge != null) warn.push(S.lang ? `పుట్టిన సమయం నక్షత్రం మారే సమయానికి దగ్గర. కొద్ది తేడా ఉంటే, లేదా పూర్వ పద్ధతి ప్రకారం, ${W.stars[b.edge][1]} కావచ్చు.` : `This birth is within 45 minutes of a star change. If the time is slightly off, or your family follows the older method, the star could be ${W.stars[b.edge][0]}.`);
  if (b.lagnaEdge != null) warn.push(S.lang ? `లగ్నం మారే సమయానికి దగ్గర. కొన్ని నిమిషాల తేడా ఉంటే ${W.rashis[b.lagnaEdge][1]} లగ్నం కావచ్చు.` : `The lagna changes within 15 minutes of this time, so it could be ${W.rashis[b.lagnaEdge][0]}.`);
  const D = b.dashas, cur = D.find(x => now >= x.s && now < x.e), sub = cur && cur.sub.find(x => now >= x.s && now < x.e);
  return `<div class="sum"><p>${q.name ? esc(q.name) + ', ' : ''}${dayLong(q.date)}, ${timeIn(b.t, q.city.tz)}, ${esc(cityName(q.city))}</p><h2 class="big">${w(W.stars, b.star)}</h2><p class="padam">${t('padam')} ${b.pada + 1}, ${w(W.rashis, b.rashi)} ${t('rashi').toLowerCase()}</p>
    ${warn.map(x => `<p class="warn">${x}</p>`).join('')}<p class="acts">${used ? `<span class="ok">✓ ${t('using')}</span>` : `<button type="button" class="go" data-use="${b.star},${b.pada}">${t('useIt')}</button>`}<button type="button" class="link" data-edit>${t('editB')}</button></p></div>
    <div class="cols"><section><h2 class="rule">${t('born')}</h2><table>${row(t('lagna'), w(W.rashis, b.lagna.rashi))}${row(t('letters'), L.map((x, i) => i === b.pada ? `<strong class="pick">${x}</strong>` : x).join(', '))}${row(t('lord'), w(W.planets, E.starLord(b.star)))}${row(t('deity'), w(W.deities, b.star))}
      ${row(t('tithi'), tithiName(b.tithi))}${b.vara == null ? '' : row(t('vara'), w(W.varas, b.vara))}${row(t('month'), masaName(b.masa))}${row(t('year'), w(W.years, b.masa.samvatsara))}${nb ? row(t('nextB'), `<a href="#day/${nb}">${dayLong(nb)}</a> <small>(${esc(cityShort(S.city))})</small>`) : ''}</table></section>
    <section><h2 class="rule">${t('dasha')}</h2>${cur ? `<p>${t('dashaNow')}: <strong>${w(W.planets, cur.planet)}</strong>${sub ? `, ${w(W.planets, sub.planet)} <small>${t('until')} ${monthYear(sub.e)}</small>` : ''}</p>` : ''}
      ${D.map(x => `<details class="das${x === cur ? ' cur' : ''}"><summary><span>${w(W.planets, x.planet)}</span><small>${monthYear(Math.max(x.s, b.t))} – ${monthYear(x.e)}</small></summary><ul class="wins">${x.sub.filter(z => z.e > b.t).map(z => `<li${z === sub ? ' class="cur"' : ''}><span>${w(W.planets, z.planet)}</span><small>${monthYear(Math.max(z.s, b.t))} – ${monthYear(z.e)}</small></li>`).join('')}</ul></details>`).join('')}</section>
    <section class="full"><h2 class="rule">${t('chakram')}</h2><div class="charts">${chakram(b, t('rashiC'), p => p.rashi)}${chakram(b, t('navC'), p => p.navamsa)}</div></section>
    <section class="full"><h2 class="rule">${t('planetT')}</h2><table class="pl"><tr><th scope="col">${t('planet')}</th><th scope="col">${t('rashi')}</th><th scope="col">${t('star')}</th></tr>${[[t('lagna'), b.lagna], ...b.planets.map((p, i) => [w(W.planets, i), p])].map(([n, p], i) => `<tr><th scope="row">${n}${p.retro && i < 8 && i > 0 ? ` <small>${t('retro')}</small>` : ''}</th><td>${w(W.rashis, p.rashi)}<br><small>${degree(p.lon)}</small></td><td>${w(W.stars, p.star)} ${p.pada + 1}</td></tr>`).join('')}</table></section></div><p class="msg">${t('calcNote')}</p>`;
}
let bcity = null;
function showStar() {
  ++run; const out = $('#out'), q = S.chart;
  if (q && !q.edit && q.min != null) { out.innerHTML = chartHtml(q); return; }
  const v = q || {}; bcity = v.city || null;
  out.innerHTML = `<h2 class="title">${t('starTitle')}</h2><p class="lead">${t('starIntro')}</p>${S.births.length ? `<h3>${t('savedP')}</h3><ul class="wins saved">${S.births.map((b, i) => `<li><button type="button" class="link" data-b="${i}">${esc(b.name || dayLong(b.date))}</button><button type="button" class="link" data-del="${i}" aria-label="${t('rem')}: ${esc(b.name || dayLong(b.date))}">${t('rem')}</button></li>`).join('')}</ul>` : ''}
    <form id="bf" class="form"><label class="wide">${t('nameOpt')}<input name="name" maxlength="30" autocomplete="off" value="${esc(v.name || '')}"></label><label>${t('dob')}<input type="date" name="date" min="1900-01-01" max="${today()}" value="${v.date || ''}" required></label><label>${t('tob')}<input type="time" name="time" value="${v.min == null ? '' : String(Math.floor(v.min / 60)).padStart(2, '0') + ':' + String(v.min % 60).padStart(2, '0')}"></label>
    <label class="chk wide"><input type="checkbox" name="un"><span>${t('noTime')}</span></label><div class="wide">${combo('bp', t('pob'))}</div><label class="chk wide"><input type="checkbox" name="keep"${v.keep ? ' checked' : ''}><span>${t('remember')}</span></label><p class="msg wide">${t('priv2')}</p><button class="go wide">${t('calc')}</button></form><div id="bres" role="status"></div>`;
  const f = $('#bf'); $('#bp').value = bcity ? cityName(bcity) : ''; cityPicker($('#bp'), $('#bp-l'), c => { bcity = c; $('#bp').value = cityName(c); }, () => bcity);
  f.un.onchange = () => { f.time.disabled = f.un.checked; };
  f.onsubmit = e => {
    e.preventDefault();
    if (!f.date.value || !bcity || (!f.un.checked && !f.time.value)) { $('#bres').innerHTML = `<p class="warn">${t('fill')}</p>`; return; }
    const [h, m] = (f.time.value || '0:0').split(':').map(Number), rec = { name: f.name.value.trim(), date: f.date.value, min: f.un.checked ? null : h * 60 + m, city: bcity };
    if (rec.min == null) {
      const o = E.birth(rec.date, null, bcity).options;
      $('#bres').innerHTML = `${o.length > 1 ? `<p>${t('twoStars')}</p>` : ''}<ul class="wins">${o.map(x => `<li><span><strong>${w(W.stars, x.star)}</strong> <small>${timeIn(x.s, bcity.tz)} – ${timeIn(x.e, bcity.tz)}</small></span><button type="button" class="link" data-use="${x.star},">${t('use')}</button></li>`).join('')}</ul>`; return;
    }
    const same = b => b.date === rec.date && b.min === rec.min && b.name === rec.name;
    if (f.keep.checked) { if (!S.births.some(same)) S.births.push(rec); save(); }
    S.chart = { ...rec, keep: f.keep.checked }; showStar(); scrollTo(0, 0);
  };
}
$('#out').addEventListener('click', e => {
  const b = e.target.closest('[data-b],[data-del],[data-edit],[data-use]'); if (!b) return; const s = b.dataset;
  if (s.b) { S.chart = { ...S.births[+s.b], keep: true }; showStar(); scrollTo(0, 0); }
  else if (s.del) { S.births.splice(+s.del, 1); save(); showStar(); }
  else if ('edit' in s) { S.chart.edit = true; showStar(); }
  else { const [star, pada] = s.use.split(','), name = (S.chart && !S.chart.edit && S.chart.name) || ($('#bf') && $('#bf').name.value.trim()) || ''; S.people = [...S.people, { star: +star, pada: pada === '' ? null : +pada, name }].slice(-4); if (pada === '') { update(false); location.hash = '#today'; } else update(); }
});
