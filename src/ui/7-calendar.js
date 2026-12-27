// Calendar: what is coming, then festivals and vratams for the city, month by month or for the whole year
const listOf = l => `<ul class="fests">${l.map(f => `<li><span>${dayShort(f.date)}</span><strong><a href="#day/${f.date}">${fest(f.id)}</a></strong></li>`).join('')}</ul>`;
/** The same with a line on what each one is, given once for those that repeat, and how long there is to go. */
function listAbout(l, near) {
  const said = new Set(), days = d => Math.round((Date.parse(d) - Date.parse(today())) / 864e5);
  return `<ul class="fests">${l.map(f => { const first = !said.has(f.id), n = days(f.date); said.add(f.id); return `<li><div>${near ? dayNear(f.date) : dayShort(f.date)}${near && n > 1 ? `<small>${say('inDays', n)}</small>` : ''}</div><div><strong><a href="#day/${f.date}">${fest(f.id)}</a></strong>${first ? `<small>${w(W.about, f.id)}</small>` : ''}</div></li>`; }).join('')}</ul>`;
}
async function showMonth(ym) {
  const mine = ++run, out = $('#out'), first = ym + '-01', [y, m] = ym.split('-').map(Number), n = new Date(Date.UTC(y, m, 0)).getUTCDate(), now = today();
  const shift = k => new Date(Date.UTC(y, m - 1 + k, 1)).toISOString().slice(0, 7), lastD = E.addDays(first, n - 1), F = festivals(first, lastD, S.city), big = F.filter(f => f.yearly), small = F.filter(f => !f.yearly);
  const days = Array.from({ length: n }, (_, i) => { const x = E.addDays(first, i); return { x, d: E.day(x, S.city), f: big.filter(q => q.date === x), v: small.filter(q => q.date === x) }; });
  const masas = [...new Set(days.filter(q => q.d).map(q => masaName(q.d.masa)))].join(', '), a = E.zoned(first, 0, S.city.tz), b = E.zoned(E.addDays(first, n), 0, S.city.tz), inM = x => x.e > a && x.s < b;
  const li = (l, s) => `<li><strong>${l}</strong><span>${whenLong(s.s, s.e)}</span></li>`;
  const stars = who().map(p => { const R = E.rashisOf(p); return `<ul class="spans">${E.spans('nak', a, b).filter(x => x.i === p.star && inM(x)).map(x => li(t('janmaD'), x)).join('')}${E.spans('rashi', a, b).filter(x => inM(x) && R.some(r => (x.i - r + 12) % 12 === 7)).map(x => li(t('ashtama'), x)).join('')}</ul>`; }).join('');
  // the month we are in opens with what is coming, so late in the month it is not a list of what has passed
  const cur = ym === now.slice(0, 7), soon = cur ? festivals(now, E.addDays(now, 120), S.city) : [], coming = soon.filter(f => f.yearly).slice(0, 5), vrats = soon.filter(f => !f.yearly && f.date <= E.addDays(now, 30));
  const years = `<p class="acts">${(cur ? [y + 1, y] : [y]).map(k => `<a href="#year/${k}">${t('allYear')} ${k}</a>`).join('')}</p>`, starsH = S.people.length ? `<h2 class="rule gap">${t('starDays')}</h2>${whoBar()}${stars}` : '';
  const head = `<div class="stepper"><a class="step" href="#calendar/${shift(-1)}" aria-label="${t('prevM')}">${icon('left')}</a><h2 class="when"><strong>${dateFmt(first, { month: 'long', year: 'numeric' })}</strong><span>${masas}</span></h2><a class="step" href="#calendar/${shift(1)}" aria-label="${t('nextM')}">${icon('right')}</a></div>`, grid = `<div class="grid">${[0, 1, 2, 3, 4, 5, 6].map(i => `<span class="dow">${dateFmt(E.addDays('2023-01-01', i), { weekday: 'short' })}</span>`).join('')}${'<span></span>'.repeat(E.weekday(first))}
    ${days.map(({ x, d, f, v }) => { const k = v.find(q => q.id === 'pou' || q.id === 'ama'), T = d && d.tithi[0].i, label = [dayLong(x), d && tithiName(T), ...[...f, ...v].map(q => fest(q.id))].filter(Boolean).join(', ');
      return `<a href="#day/${x}" class="cell${f.length ? ' fest' : ''}${x === now ? ' is' : ''}"${x === now ? ' aria-current="date"' : ''} aria-label="${esc(label)}"><b>${+x.slice(8)}</b>${k ? `<i class="moon ${k.id}"></i>` : ''}<small>${f.length ? f.map(q => fest(q.id)).join(', ') : v.length ? fest(v[0].id) : d ? w(W.tithis, T === 29 ? 15 : T % 15) : ''}</small>${v.length && !f.length ? '<u></u>' : ''}</a>`; }).join('')}</div>
    <p class="key"><span><i class="kf"></i>${t('festK')}</span><span><i class="kv"></i>${t('vratK')}</span><span><i class="moon pou"></i>${fest('pou')}</span><span><i class="moon ama"></i>${fest('ama')}</span></p>`;
  out.innerHTML = `<h1 class="vh">${t('navCal')}</h1>${cur ? '' : head}<div class="cols">${cur ? `<section><h2 class="rule">${t('coming')} <small>${esc(cityShort(S.city))}</small></h2>${listAbout(coming, true)}${years}</section><section>${head}${grid}</section>
    <section class="full"><h2 class="rule">${t('vrat30')}</h2>${listAbout(vrats, true)}${starsH}` : `<section>${grid}</section>
    <section><h2 class="rule">${t('festT')} <small>${esc(cityShort(S.city))}</small></h2>${big.length ? listAbout(big) : `<p class="msg">${t('noFest')}</p>`}${years}<h2 class="rule gap">${t('vratT')}</h2>${listAbout(small)}${starsH}`}
    <p class="msg">${t('festNote')}</p></section></div>`;
  if (mine !== run) return;
}
async function showYear(y) {
  const mine = ++run, out = $('#out'), all = [];
  out.innerHTML = `<div class="stepper"><a class="step" href="#year/${y - 1}" aria-label="${y - 1}">${icon('left')}</a><h1 class="when"><strong>${t('festOf')} ${y}</strong><span>${esc(cityShort(S.city))}</span></h1><a class="step" href="#year/${y + 1}" aria-label="${y + 1}">${icon('right')}</a></div><p class="acts"><button type="button" class="go" id="addAll" disabled>${t('addAll')}</button><a href="#calendar">${t('backCal')}</a></p><div id="yr" class="yr" aria-live="polite"></div><p class="msg">${t('festNote')}</p>`;
  for (let m = 1; m <= 12; m++) {
    await pause(); if (mine !== run) return;
    const a = `${y}-${String(m).padStart(2, '0')}-01`, l = festivals(a, E.addDays(a, new Date(Date.UTC(y, m, 0)).getUTCDate() - 1), S.city).filter(f => f.yearly); all.push(...l);
    if (l.length) $('#yr').insertAdjacentHTML('beforeend', `<section><h2 class="rule">${dateFmt(a, { month: 'long' })}</h2>${listOf(l)}</section>`);
  }
  $('#addAll').disabled = false; $('#addAll').onclick = () => festIcs(all);
}
