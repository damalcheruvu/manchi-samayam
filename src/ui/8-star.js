// My star: birth star, naming letters, jathaka chakram and dasha from birth details. Calculations only, no predictions.
const CELL = [11, 0, 1, 2, 10, null, null, 3, 9, null, null, 4, 8, 7, 6, 5];       // South Indian layout, fixed rashis
function chakram(b, title, f) {
  const at = r => [...(f(b.lagna) === r ? [9] : []), ...b.planets.flatMap((p, i) => f(p) === r ? [i] : [])];
  return `<figure class="chak"><div>${CELL.map((r, k) => r == null ? (k === 5 ? `<figcaption>${title}</figcaption>` : '') : `<p class="${f(b.lagna) === r ? 'lag' : ''}"><small>${w(W.rashis, r)}</small>${at(r).map(i => `<abbr title="${i === 9 ? t('lagna') : w(W.planets, i)}">${w(W.short, i)}</abbr>`).join(' ')}</p>`).join('')}</div></figure>`;
}
const monthYear = ms => dt(loc(), { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(ms));
const starPada = (s, p) => w(W.stars, s) + (p == null ? '' : ` ${t('padam').toLowerCase()} ${p + 1}`);
function chartHtml(q) {
  const b = E.birth(q.date, q.min, q.city), now = Date.now(), L = W.letters[b.star][S.lang].split(' '), used = S.people.some(p => p.star === b.star && p.pada === b.pada), nb = b.masa.adhika ? null : E.tithiDay(b.masa.i, b.tithi, today(), S.city), warn = [];
  if (b.edge != null) warn.push(S.lang ? `పుట్టిన సమయం నక్షత్రం మారే సమయానికి దగ్గర. కొద్ది తేడా ఉంటే ${W.stars[b.edge][1]} కావచ్చు.` : `This birth is within 45 minutes of a star change. If the time is slightly off, the star could be ${W.stars[b.edge][0]}.`);
  const o = E.using(otherMethod(), () => E.birth(q.date, q.min, q.city)), same = o.star === b.star && o.pada === b.pada;
  const both = same ? `<p class="msg">${t('bothSame')}</p>` : `<div class="other"><p>${t('gives_' + otherMethod())} <strong>${starPada(o.star, o.pada)}</strong>, ${w(W.rashis, o.rashi)} ${t('rashi').toLowerCase()}.</p><p class="msg">${t('bothWhy')}</p><p class="acts"><button type="button" class="link" data-use="${o.star},${o.pada}">${t('useO')}</button></p></div>`;
  const D = b.dashas, cur = D.find(x => now >= x.s && now < x.e), sub = cur && cur.sub.find(x => now >= x.s && now < x.e);
  return `<div class="sum"><p>${q.name ? esc(q.name) + ', ' : ''}${dayLong(q.date)}, ${timeIn(b.t, q.city.tz)}, ${esc(cityName(q.city))}</p><h1 class="big">${w(W.stars, b.star)}</h1><p class="padam">${t('padam')} ${b.pada + 1}, ${w(W.rashis, b.rashi)} ${t('rashi').toLowerCase()}</p><p class="msg">${t('by_' + S.method)}</p>
    ${warn.map(x => `<p class="warn">${x}</p>`).join('')}<p class="acts">${used ? `<span class="ok">✓ ${t('using')}</span>` : `<button type="button" class="go" data-use="${b.star},${b.pada}">${t('useIt')}</button>`}<button type="button" class="link" data-edit>${t('editB')}</button></p>${both}</div>
    ${table([row(t('letters'), L.map((x, i) => i === b.pada ? `<strong class="pick">${x}</strong>` : x).join(', ')), row(t('tithiB'), tithiName(b.tithi) + ', ' + masaName(b.masa)), nb && row(t('nextB'), `<a href="#day/${nb}">${dayLong(nb)}</a> <small>(${esc(cityShort(S.city))})</small>`)])}
    <details class="full" id="told"${q.told ? ' open' : ''}><summary>${t('toldT')}</summary><p class="lead">${t('toldP')}</p><div class="form in"><label>${t('star')}<select id="ts">${opts([['', t('choose')], ...W.stars.map((x, i) => [i, x[S.lang]])])}</select></label><label>${t('padam')}<select id="tp">${opts([['', t('unsure')], ...[0, 1, 2, 3].map(i => [i, i + 1])])}</select></label></div><div id="tr" aria-live="polite"></div></details>
    <details class="full"><summary>${t('fullC')}</summary><div class="cols"><section><h2 class="rule">${t('born')}</h2>${table([row(t('lagna'), w(W.rashis, b.lagna.rashi) + (b.lagnaEdge != null ? ` <small>${S.lang ? `${W.rashis[b.lagnaEdge][1]} లగ్నానికి 15 నిమిషాల లోపు` : `within 15 minutes of ${W.rashis[b.lagnaEdge][0]}`}</small>` : '')), row(t('lord'), w(W.planets, E.starLord(b.star))), row(t('deity'), w(W.deities, b.star)), b.vara != null && row(t('vara'), w(W.varas, b.vara)), row(t('year'), w(W.years, b.masa.samvatsara))])}</section>
    <section><h2 class="rule">${t('dasha')}</h2>${cur ? `<p>${t('dashaNow')}: <strong>${w(W.planets, cur.planet)}</strong>${sub ? `, ${w(W.planets, sub.planet)} <small>${until(monthYear(sub.e))}</small>` : ''}</p>` : ''}
      ${D.map(x => `<details class="das${x === cur ? ' cur' : ''}"><summary><span>${w(W.planets, x.planet)}</span><small>${monthYear(Math.max(x.s, b.t))} – ${monthYear(x.e)}</small></summary><ul class="wins">${x.sub.filter(z => z.e > b.t).map(z => `<li${z === sub ? ' class="cur"' : ''}><span>${w(W.planets, z.planet)}</span><small>${monthYear(Math.max(z.s, b.t))} – ${monthYear(z.e)}</small></li>`).join('')}</ul></details>`).join('')}</section>
    <section class="full"><h2 class="rule">${t('chakram')}</h2><div class="charts">${chakram(b, t('rashiC'), p => p.rashi)}${chakram(b, t('navC'), p => p.navamsa)}</div></section>
    <section class="full"><h2 class="rule">${t('planetT')}</h2><table class="pl"><tr><th scope="col">${t('planet')}</th><th scope="col">${t('rashi')}</th><th scope="col">${t('star')}</th></tr>${[[t('lagna'), b.lagna], ...b.planets.map((p, i) => [w(W.planets, i), p])].map(([n, p], i) => `<tr><th scope="row">${n}${p.retro && i < 8 && i > 0 ? ` <small>${t('retro')}</small>` : ''}</th><td>${w(W.rashis, p.rashi)}<br><small>${degree(p.lon)}</small></td><td>${w(W.stars, p.star)} ${p.pada + 1}</td></tr>`).join('')}</table></section></div><p class="msg">${t('calcNote')}</p></details>`;
}
/** Explains the gap between the calculated star and the one a family uses. */
function told(q, star, pada) {
  const tz = q.city.tz, at = E.zoned(q.date, q.min, tz), x = E.starNear(star, pada, at), name = starPada(star, pada), f = ms => `${dateFmt(E.dateIn(ms, tz), { day: 'numeric', month: 'long', year: 'numeric' })}, ${timeIn(ms, tz)}`;
  const gap = at < x.s ? x.s - at : at >= x.e ? at - x.e : 0, h = Math.floor(gap / 36e5), m = Math.round(gap % 36e5 / MIN), len = (h ? `${h} ${t('hrs')} ` : '') + `${m} ${t('mins')}`, L = S.lang;
  const other = [-1, 1].map(k => E.addDays(q.date, k)).find(y => { const z = E.zoned(y, q.min, tz); return z >= x.s && z < x.e; }), half = [q.min - 720, q.min + 720].find(z => z >= 0 && z < 1440), flip = half != null && (z => z >= x.s && z < x.e)(E.zoned(q.date, half, tz));
  const b = E.birth(q.date, q.min, q.city), o = E.using(otherMethod(), () => E.birth(q.date, q.min, q.city)), fits = z => z.star === star && (pada == null || z.pada === pada), near = [b, o].find(z => z.star === star), tr = pada == null ? null : Math.floor((star * 4 + pada) / 9);
  const why = !gap ? (L ? 'ఇది మా లెక్కతో సరిపోతుంది.' : 'That matches this calculation.')
    : fits(o) ? t('fits_' + otherMethod())
    : near ? (L ? `నక్షత్రం సరిపోతుంది, పాదం మాత్రమే వేరు: లెక్క ప్రకారం ${near.pada + 1}వ పాదం.` : `The star agrees. Only the padam differs: the calculation gives padam ${near.pada + 1}.`) + (tr !== near.rashi ? (L ? ` ${name} ${W.rashis[tr][1]} రాశి, ${near.pada + 1}వ పాదం ${W.rashis[near.rashi][1]} రాశి. మీకు చెప్పిన రాశి ఏదో చూస్తే సరైన పాదం తెలుస్తుంది.` : ` ${name} is ${W.rashis[tr][0]} rashi and padam ${near.pada + 1} is ${W.rashis[near.rashi][0]} rashi, so the rashi you were told settles which is right.`) : '')
    : other ? (L ? `${dateFmt(other, { day: 'numeric', month: 'long' })} న ఇదే సమయానికి ఈ నక్షత్రమే ఉంది. పుట్టిన తేదీ సరిచూసుకోండి.` : `At the same clock time on ${dateFmt(other, { day: 'numeric', month: 'long' })} it was exactly this star. Check whether the date of birth is right.`)
      : flip ? (L ? 'ఉదయం, సాయంత్రం మారితే ఈ నక్షత్రం వస్తుంది. సమయం సరిచూసుకోండి.' : 'It fits if morning and evening were swapped. Check AM and PM.')
        : gap < 4 * 36e5 ? (L ? 'వేరే పంచాంగంతో చూస్తే, లేదా సమయం కొద్దిగా తేడా ఉంటే ఇలా రావచ్చు.' : 'A gap this small can come from a different panchangam, or from the birth time being slightly off.')
          : (L ? 'పద్ధతుల తేడా వల్ల ఇంత తేడా రాదు. తేదీ, సమయం, లేదా చెప్పిన నక్షత్రం సరిచూసుకోండి.' : 'That gap is too big to come from the method. Check the date, the time, or the star you were told.');
  return `<p>${L ? `${name}: ${f(x.s)} నుండి ${f(x.e)} వరకు ఉంది.` : `${name} ran from ${f(x.s)} to ${f(x.e)}.`}${gap ? ` ${L ? `ఇచ్చిన సమయానికి ${len} ${at < x.s ? 'తర్వాత' : 'ముందు'}.` : `That is ${len} ${at < x.s ? 'after' : 'before'} the birth time you entered.`}` : ''}</p><p class="warn">${why}</p><p class="acts"><button type="button" class="go" data-use="${star},${pada == null ? '' : pada}">${t('useTold')}</button></p><p class="msg">${t('toldN')}</p>`;
}
let bcity = null;
function showStar() {
  ++run; const out = $('#out'), q = S.chart;
  if (q && !q.edit && q.min != null) { out.innerHTML = chartHtml(q); const go = () => { $('#tr').innerHTML = $('#ts').value === '' ? '' : told(q, +$('#ts').value, $('#tp').value === '' ? null : +$('#tp').value); }; $('#ts').onchange = go; $('#tp').onchange = go; return; }
  const v = q || {}, how = S.how || (q ? 'birth' : 'know'), full = S.people.length > 3; bcity = v.city || null;
  out.innerHTML = `<h1 class="title">${t('starTitle')}</h1><p class="lead">${t('starIntro')}</p>
    ${S.people.length ? `<h2 class="rule gap">${t('savedS')}</h2><ul class="wins saved">${S.people.map((p, i) => `<li><span>${p.name ? `<strong>${esc(p.name)}</strong>, ` : ''}${w(W.stars, p.star)}${p.pada == null ? '' : `, ${t('padam').toLowerCase()} ${p.pada + 1}`}</span><button type="button" class="link" data-rem="${i}" aria-label="${t('rem')}: ${esc(personName(i))}">${t('rem')}</button></li>`).join('')}</ul>` : ''}
    <h2 class="rule gap">${t(S.people.length ? 'addP' : 'addStar')}</h2>${full ? `<p class="msg">${t('full')}</p>` : `<div class="seg" role="group"><button type="button" data-how="know" aria-pressed="${how === 'know'}">${t('iKnow')}</button><button type="button" data-how="birth" aria-pressed="${how === 'birth'}">${t('iBirth')}</button></div>`}
    ${full || how !== 'know' ? '' : `<form id="kf" class="form"><label>${t('starQ')}<select name="star" required>${opts([['', t('choose')], ...W.stars.map((x, i) => [i, x[S.lang]])])}</select></label><label>${t('padam')}<select name="pada">${opts([['', t('unsure')], ...[0, 1, 2, 3].map(i => [i, i + 1])])}</select></label><label class="wide">${t('nameOpt')}<input name="name" maxlength="30" autocomplete="off"></label><button class="go wide">${t('saveS')}</button></form>`}
    ${full && !q || how !== 'birth' && !full ? '' : `<form id="bf" class="form"><label>${t('dob')}<input type="date" name="date" min="1900-01-01" max="${today()}" value="${v.date || ''}" required></label><label>${t('tob')}<input type="time" name="time" value="${v.min == null ? '' : String(Math.floor(v.min / 60)).padStart(2, '0') + ':' + String(v.min % 60).padStart(2, '0')}"></label>
    <label class="chk wide"><input type="checkbox" name="un"><span>${t('noTime')}</span></label><div class="wide">${combo('bp', t('pob'))}</div><label class="wide">${t('nameOpt')}<input name="name" maxlength="30" autocomplete="off" value="${esc(v.name || '')}"></label><label class="chk wide"><input type="checkbox" name="keep"${v.keep ? ' checked' : ''}><span>${t('remember')}</span></label><p class="msg wide">${t('priv2')}</p><button class="go wide">${t('calc')}</button></form><div id="bres" role="status"></div>`}
    ${S.births.length ? `<h2 class="rule gap">${t('savedP')}</h2><ul class="wins saved">${S.births.map((b, i) => `<li><button type="button" class="link" data-b="${i}">${esc(b.name || dayLong(b.date))}</button><button type="button" class="link" data-del="${i}" aria-label="${t('rem')}: ${esc(b.name || dayLong(b.date))}">${t('rem')}</button></li>`).join('')}</ul>` : ''}`;
  const k = $('#kf'), f = $('#bf');
  if (k) k.onsubmit = e => { e.preventDefault(); if (k.star.value !== '') addPerson(+k.star.value, k.pada.value === '' ? null : +k.pada.value, k.name.value.trim()); };
  if (!f) return;
  $('#bp').value = bcity ? cityName(bcity) : ''; cityPicker($('#bp'), $('#bp-l'), c => { bcity = c; $('#bp').value = cityName(c); }, () => bcity);
  f.un.onchange = () => { f.time.disabled = f.un.checked; };
  f.onsubmit = e => {
    e.preventDefault(); const nm = f.querySelector('[name=name]').value.trim();
    if (!f.date.value || !bcity || (!f.un.checked && !f.time.value)) { $('#bres').innerHTML = `<p class="warn">${t('fill')}</p>`; return; }
    const [h, m] = (f.time.value || '0:0').split(':').map(Number), rec = { name: nm, date: f.date.value, min: f.un.checked ? null : h * 60 + m, city: bcity };
    if (rec.min == null) {
      const o = E.birth(rec.date, null, bcity).options;
      $('#bres').innerHTML = `${o.length > 1 ? `<p>${t('twoStars')}</p>` : ''}<ul class="wins">${o.map(x => `<li><span><strong>${w(W.stars, x.star)}</strong> <small>${timeIn(x.s, bcity.tz)} – ${timeIn(x.e, bcity.tz)}</small></span><button type="button" class="link" data-use="${x.star},">${t('use')}</button></li>`).join('')}</ul>`; return;
    }
    if (f.keep.checked) { if (!S.births.some(b => b.date === rec.date && b.min === rec.min && b.name === rec.name)) S.births.push(rec); save(); }
    S.chart = { ...rec, keep: f.keep.checked }; showStar(); scrollTo(0, 0);
  };
}
function addPerson(star, pada, name) {
  if (S.people.length > 3) { S.chart = null; showStar(); scrollTo(0, 0); return; }
  if (!S.people.some(p => p.star === star && p.pada === pada && p.name === name)) S.people.push({ star, pada, name });
  S.chart = null; S.how = null; save(); showStar(); scrollTo(0, 0);
  $('#out .lead').insertAdjacentHTML('afterend', `<p class="warn" role="status"><b class="ok">✓ ${t('savedMsg')}</b> <a href="#today">${t('goToday')}</a> <a href="#find">${t('goFind')}</a></p>`);
}
$('#out').addEventListener('click', e => {
  const b = e.target.closest('[data-b],[data-del],[data-edit],[data-use],[data-rem],[data-how]'); if (!b) return; const s = b.dataset;
  if (s.b) { S.chart = { ...S.births[+s.b], keep: true }; showStar(); scrollTo(0, 0); }
  else if (s.del) { S.births.splice(+s.del, 1); save(); showStar(); }
  else if (s.rem) { S.people.splice(+s.rem, 1); save(); showStar(); }
  else if (s.how) { S.how = s.how; S.chart = null; showStar(); $(`[data-how=${s.how}]`).focus(); }
  else if ('edit' in s) { S.how = 'birth'; S.chart.edit = true; showStar(); }
  else { const [star, pada] = s.use.split(','), n = $('#bf') && $('#bf').querySelector('[name=name]').value.trim(); addPerson(+star, pada === '' ? null : +pada, (S.chart && !S.chart.edit && S.chart.name) || n || ''); }
});
