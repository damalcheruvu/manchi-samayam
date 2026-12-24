// Calendar: festivals and vratams for the city, month by month or for the whole year
const listOf = l => `<ul class="fests">${l.map(f => `<li><a href="#day/${f.date}">${dayShort(f.date)}</a><strong>${fest(f.id)}</strong></li>`).join('')}</ul>`;
async function showMonth(ym) {
  const mine = ++run, out = $('#out'), first = ym + '-01', [y, m] = ym.split('-').map(Number), n = new Date(Date.UTC(y, m, 0)).getUTCDate(), now = today();
  const shift = k => new Date(Date.UTC(y, m - 1 + k, 1)).toISOString().slice(0, 7), lastD = E.addDays(first, n - 1), F = E.festivals(first, lastD, S.city), big = F.filter(f => f.yearly), small = F.filter(f => !f.yearly);
  const days = Array.from({ length: n }, (_, i) => { const x = E.addDays(first, i); return { x, d: E.day(x, S.city), f: big.filter(q => q.date === x), v: small.filter(q => q.date === x) }; });
  const masas = [...new Set(days.filter(q => q.d).map(q => masaName(q.d.masa)))].join(', '), a = E.zoned(first, 0, S.city.tz), b = E.zoned(E.addDays(first, n), 0, S.city.tz), inM = x => x.e > a && x.s < b;
  const li = (l, s) => `<li><strong>${l}</strong><span>${whenLong(s.s, s.e)}</span></li>`;
  const stars = S.people.map((p, i) => { const R = E.rashisOf(p); return `<h3>${esc(personName(i))}</h3><ul class="spans">${E.spans('nak', a, b).filter(x => x.i === p.star && inM(x)).map(x => li(t('janmaD'), x)).join('')}${E.spans('rashi', a, b).filter(x => inM(x) && R.some(r => (x.i - r + 12) % 12 === 7)).map(x => li(t('ashtama'), x)).join('')}</ul>`; }).join('');
  out.innerHTML = `<h1 class="vh">${t('navCal')}</h1><div class="stepper"><a class="step" href="#calendar/${shift(-1)}" aria-label="${t('prevM')}">${icon('left')}</a><h2 class="when"><strong>${dateFmt(first, { month: 'long', year: 'numeric' })}</strong><span>${masas}</span></h2><a class="step" href="#calendar/${shift(1)}" aria-label="${t('nextM')}">${icon('right')}</a></div>
    <div class="cols"><section><div class="grid">${[0, 1, 2, 3, 4, 5, 6].map(i => `<span class="dow">${dateFmt(E.addDays('2023-01-01', i), { weekday: 'short' })}</span>`).join('')}${'<span></span>'.repeat(E.weekday(first))}
    ${days.map(({ x, d, f, v }) => { const k = v.find(q => q.id === 'pou' || q.id === 'ama'), T = d && d.tithi[0].i, label = [dayLong(x), d && tithiName(T), ...[...f, ...v].map(q => fest(q.id))].filter(Boolean).join(', ');
      return `<a href="#day/${x}" class="cell${f.length ? ' fest' : ''}${x === now ? ' is' : ''}"${x === now ? ' aria-current="date"' : ''} aria-label="${esc(label)}"><b>${+x.slice(8)}</b>${k ? `<i class="moon ${k.id}"></i>` : ''}<small>${f.length ? f.map(q => fest(q.id)).join(', ') : v.length ? fest(v[0].id) : d ? w(W.tithis, T === 29 ? 15 : T % 15) : ''}</small>${v.length && !f.length ? '<u></u>' : ''}</a>`; }).join('')}</div>
    <p class="key"><span><i class="kf"></i>${t('festK')}</span><span><i class="kv"></i>${t('vratK')}</span><span><i class="moon pou"></i>${fest('pou')}</span><span><i class="moon ama"></i>${fest('ama')}</span></p></section>
    <section><h2 class="rule">${t('festT')}</h2>${big.length ? listOf(big) : `<p class="msg">${t('noFest')}</p>`}<p class="acts"><a href="#year/${y}">${t('allYear')} ${y}</a></p><h2 class="rule gap">${t('vratT')}</h2>${listOf(small)}
    ${stars ? `<details><summary>${t('starDays')}</summary>${stars}</details>` : ''}<p class="msg">${t('festNote')}</p>${methodLine()}</section></div>`;
  if (mine !== run) return;
}
async function showYear(y) {
  const mine = ++run, out = $('#out'), all = [];
  out.innerHTML = `<div class="stepper"><a class="step" href="#year/${y - 1}" aria-label="${y - 1}">${icon('left')}</a><h1 class="when"><strong>${t('festOf')} ${y}</strong><span>${esc(cityShort(S.city))}</span></h1><a class="step" href="#year/${y + 1}" aria-label="${y + 1}">${icon('right')}</a></div><p class="acts"><button type="button" class="go" id="addAll" disabled>${t('addAll')}</button><a href="#calendar">${t('backCal')}</a></p><div id="yr" class="yr" aria-live="polite"></div><p class="msg">${t('festNote')}</p>${methodLine()}`;
  for (let m = 1; m <= 12; m++) {
    await pause(); if (mine !== run) return;
    const a = `${y}-${String(m).padStart(2, '0')}-01`, l = E.festivals(a, E.addDays(a, new Date(Date.UTC(y, m, 0)).getUTCDate() - 1), S.city).filter(f => f.yearly); all.push(...l);
    if (l.length) $('#yr').insertAdjacentHTML('beforeend', `<section><h2 class="rule">${dateFmt(a, { month: 'long' })}</h2>${listOf(l)}</section>`);
  }
  $('#addAll').disabled = false; $('#addAll').onclick = () => festIcs(all);
}
