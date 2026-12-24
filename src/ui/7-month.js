// Month view: best grade per day, important tithis, and days to note for the chosen stars
const SPECIAL = { 10: 'eka', 25: 'eka', 14: 'pou', 29: 'ama', 18: 'san', 28: 'shi' };
async function showMonth(ym) {
  const id = ++run, out = $('#out'), A = act(), first = ym + '-01', [y, m] = ym.split('-').map(Number), n = new Date(Date.UTC(y, m, 0)).getUTCDate(), lead = E.weekday(first), now = today();
  const shift = k => new Date(Date.UTC(y, m - 1 + k, 1)).toISOString().slice(0, 7), a = E.zoned(first, 0, S.city.tz), b = E.zoned(E.addDays(first, n), 0, S.city.tz);
  const days = Array.from({ length: n }, (_, i) => { const x = E.addDays(first, i); return { x, d: E.day(x, S.city) }; });
  const inM = x => x.e > a && x.s < b, li = (l, s) => `<li><strong>${l}</strong><span>${whenLong(s.s, s.e)}</span></li>`;
  const masas = [...new Set(days.filter(q => q.d).map(q => masaName(q.d.masa)))].join(', ');
  const tithis = E.spans('tithi', a, b).filter(x => x.i in SPECIAL && inM(x)).map(x => li(W.special[SPECIAL[x.i]][S.lang], x)).join('');
  const mine = S.people.map((p, i) => {
    const R = E.rashisOf(p), j = E.spans('nak', a, b).filter(x => x.i === p.star).map(x => li(t('janmaD'), x)), c = E.spans('rashi', a, b).filter(x => R.some(r => (x.i - r + 12) % 12 === 7)).map(x => li(t('ashtama'), x));
    return `<h3>${esc(personName(i))}</h3><ul class="spans">${[...j, ...c].join('')}</ul>`;
  }).join('');
  out.innerHTML = `<div class="stepper"><a class="step" href="#month/${shift(-1)}" aria-label="${t('prevM')}">${icon('left')}</a><h2 class="when"><strong>${dateFmt(first, { month: 'long', year: 'numeric' })}</strong><span>${masas}</span></h2><a class="step" href="#month/${shift(1)}" aria-label="${t('nextM')}">${icon('right')}</a></div>
    <div class="cols"><section><p class="msg">${t('monthFor')} <strong>${actName()}</strong></p><div class="grid">${[0, 1, 2, 3, 4, 5, 6].map(i => `<span class="dow">${dateFmt(E.addDays('2023-01-01', i), { weekday: 'short' })}</span>`).join('')}${'<span></span>'.repeat(lead)}
    ${days.map(({ x, d }) => { const T = d && d.tithi[0].i, k = d && SPECIAL[T]; return `<a href="#day/${x}" id="c${x}" class="cell${x === now ? ' is' : ''}"${x === now ? ' aria-current="date"' : ''}><b>${+x.slice(8)}</b>${k === 'pou' || k === 'ama' ? `<i class="moon ${k}"></i>` : ''}<small>${d ? w(W.tithis, T === 29 ? 15 : T % 15) + '<br>' + w(W.stars, d.nak[0].i) : ''}</small><u></u></a>`; }).join('')}</div>${key([4, 3, 2, 1])}<p class="key"><span><i class="moon pou"></i>${W.special.pou[S.lang]}</span><span><i class="moon ama"></i>${W.special.ama[S.lang]}</span></p></section>
    <section><h2 class="rule">${t('tithiDays')}</h2><ul class="spans">${tithis}</ul><p class="msg">${t('tithiNote')}</p>${mine ? `<h2 class="rule gap">${t('starDays')}</h2>${mine}` : `<p class="acts"><button type="button" class="link" data-star>${t('addStar')}</button></p>`}</section></div>`;
  for (let i = 0; i < n; i++) {
    const { x, d } = days[i], cell = $('#c' + x); if (!d) continue;
    const g = E.windows(E.plan(x, S.city, A, S.people, opt(null, DAY_END)))[0], k = g ? g.grade : 1;
    cell.querySelector('u').className = 's' + k; cell.setAttribute('aria-label', `${dayLong(x)}, ${tithiName(d.tithi[0].i)}, ${w(W.stars, d.nak[0].i)}. ${t('g' + k)}`);
    if (i % 4 === 3) { await pause(); if (id !== run) return; }
  }
}
