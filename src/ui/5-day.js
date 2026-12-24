// Today, and any other single day
function strip(d, list, isToday) {
  const a = d.rise, b = Math.max(d.set, list.length ? list[list.length - 1].e : 0), pc = x => ((x - a) / (b - a) * 100).toFixed(2);
  let ticks = '';
  for (let h = 0; h < 24; h += 3) { const x = E.zoned(d.date, h * 60, S.city.tz); if (x > a + (b - a) * .04 && x < b - (b - a) * .04) ticks += `<i style="left:${pc(x)}%">${time(x).replace(':00', '')}</i>`; }
  const now = Date.now();
  return `<div class="strip" aria-hidden="true"><div class="bar">${list.filter(x => x.e > a).map(x => `<span class="s${x.grade}" style="left:${pc(Math.max(a, x.s))}%;width:${(pc(x.e) - pc(Math.max(a, x.s))).toFixed(2)}%" title="${range(x.s, x.e)}: ${t('g' + x.grade)}"></span>`).join('')}${isToday && now > a && now < b ? `<span class="now" style="left:${pc(now)}%"></span>` : ''}</div>
    <div class="ticks">${ticks}</div>${key([4, 3, 2, 1, 0].filter(g => list.some(x => x.grade === g)))}</div>`;
}
const key = gs => `<div class="key">${gs.map(g => `<span><i class="s${g}"></i>${t('g' + g)}</span>`).join('')}</div>`;
const limb = (d, l, name) => l.map(x => esc(name(x.i)) + (x.e < d.next ? ` <small>${t('until')} ${timeOn(x.e, d.date)}</small>` : '')).join('<br>');

function personal(d, isToday) {
  if (!S.people.length) return `<section class="mine empty"><p>${t('noStar')}</p><p class="acts"><button type="button" class="go" data-star>${t('addStar')}</button><a href="#star">${t('findBirth')}</a></p></section>`;
  return `<section class="mine"><h2>${t(isToday ? 'forStar' : 'forStarDay')}</h2>${S.people.map((p, i) => {
    const tara = limb(d, d.nak.map(x => ({ ...x, i: E.tara(p.star, x.i) })), k => `${w(W.taras, k)}: ${t([0, 2, 4, 6].includes(k) ? 'no' : 'yes')}`);
    const ch = limb(d, d.rashi.map(x => ({ ...x, i: E.rashisOf(p).map(r => (x.i - r + 12) % 12 + 1) })), hs => { const wax = d.tithi[0].i < 15, bad = hs.find(h => [4, 8, 12].includes(h)), mid = !wax && hs.find(h => [2, 5, 9].includes(h)); return `${t(bad ? 'no' : mid ? 'weak' : 'yes')}, ${S.lang ? `చంద్రుడు ${bad || mid || hs[0]}వ ఇంట` : `Moon in house ${bad || mid || hs[0]}`}`; });
    return `<h3>${esc(personName(i))}</h3><table>${row(t('tara'), tara)}${row(t('chandra'), ch)}</table>`;
  }).join('')}</section>`;
}
function almanac(d) {
  const groups = {}; for (const a of d.avoid) (groups[a.id] = groups[a.id] || []).push(rangeOn(a.s, a.e, d.date));
  const bh = d.karana.filter(k => E.isVishti(k.i)).map(k => rangeOn(Math.max(k.s, d.rise), Math.min(k.e, d.next), d.date)); if (bh.length) groups.bhadra = bh;
  return `<section><h2 class="rule">${t('panch')}</h2><table>${row(t('sun'), time(d.rise) + ', ' + time(d.set))}${row(t('year'), w(W.years, d.masa.samvatsara))}${row(t('month'), masaName(d.masa))}
    ${row(t('tithi'), limb(d, d.tithi, tithiName))}${row(t('star'), limb(d, d.nak, i => w(W.stars, i)))}${row(t('yoga'), limb(d, d.yoga, i => w(W.yogas, i)))}${row(t('karana'), limb(d, d.karana, karName))}${row(t('moon'), limb(d, d.rashi, i => w(W.rashis, i)))}</table></section>
    <section><h2 class="rule bad">${t('avoidT')}</h2><table>${Object.keys(groups).map(k => row(W.avoid[k][S.lang], groups[k].join('<br>'))).join('')}</table>
    <h2 class="rule ok gap">${t('goodT')}</h2><table>${d.amrita.length ? row(t('amrita'), d.amrita.map(a => rangeOn(a.s, a.e, d.date)).join('<br>')) : ''}${d.abhijit ? row(t('abhijit'), range(d.abhijit.s, d.abhijit.e)) : ''}</table></section>`;
}
async function showDay(date) {
  const id = ++run, isToday = date === today(), out = $('#out'), A = act(), d = E.day(date, S.city); wins.length = 0;
  const nav = `<div class="stepper"><a class="step" href="#day/${E.addDays(date, -1)}" aria-label="${t('prev')}">${icon('left')}</a><label class="when"><strong>${isToday ? t('today') : dateFmt(date, { weekday: 'long' })}</strong><span>${dateFmt(date, { day: 'numeric', month: 'long', year: 'numeric' })}</span><input type="date" id="dd" value="${date}" aria-label="${t('pick')}"></label><a class="step" href="#day/${E.addDays(date, 1)}" aria-label="${t('next')}">${icon('right')}</a></div>${isToday ? '' : `<p class="back"><a href="#today">${t('backToday')}</a></p>`}`;
  if (!d) { out.innerHTML = nav + `<p class="msg">${t('noSun')}</p>`; return; }
  const list = E.plan(date, S.city, A, S.people, opt(null, DAY_END)), good = E.windows(list, isToday ? Date.now() : 0), best = good[0], pass = best && best.grade > 1;
  let nowHtml = '';
  if (isToday) {
    const now = Date.now(), cur = (E.plan(date, S.city, A, S.people, opt(0, 1440)) || []).find(x => now >= x.s && now < x.e);
    if (cur) { const r = cur.block[0] || cur.fail[0] || cur.minor[0]; nowHtml = `<p class="nowline"><span>${t('now')}, ${time(now)}</span> ${grade(cur.grade)}${r ? ` <span>${esc(reason(r))}${r.e ? ` ${t('until')} ${time(r.e)}` : ''}</span>` : ''}</p>`; }
  }
  const usable = good.filter(x => x.grade > 1).sort((a, b) => a.s - b.s);
  let v = pass ? `<h2>${actName()}: ${t(isToday ? 'bestToday' : 'bestDay').toLowerCase()}</h2><p class="big">${range(best.s, best.e)}</p>${grade(best.grade)}${reasons(best)}${actions(best, date)}`
    : `<h2 class="nope">${t(isToday ? 'noneToday' : 'none')}</h2><p>${actName()}</p>${best ? `<p class="must">${t('ifMust')}: <strong>${range(best.s, best.e)}</strong></p><details><summary>${t('why')}</summary>${reasons(best)}</details>` : ''}`;
  if (!pass || isToday) v += `<div id="next" class="next" aria-live="polite">${t('seek')}</div>`;
  out.innerHTML = `${nav}${nowHtml}<div class="cols"><section class="verdict">${v}${strip(d, list, isToday)}${usable.length > 1 ? `<h3>${t('allDay')}</h3><ul class="wins">${usable.map(x => `<li><span>${range(x.s, x.e)}</span> ${grade(x.grade)}</li>`).join('')}</ul>` : ''}</section>${personal(d, isToday)}${almanac(d)}</div>`;
  if (pass && !isToday) return;
  for (let i = 1; i <= 183; i++) {
    const x = E.addDays(date, i), g = E.windows(E.plan(x, S.city, A, S.people, opt(null, DAY_END)) || [])[0];
    if (g && g.grade > 1) { $('#next').innerHTML = `${t('nextGood')}: <a href="#day/${x}">${dayLong(x)}</a>, ${range(g.s, g.e)} ${grade(g.grade)}`; return; }
    if (i % 5 === 0) { await pause(); if (id !== run) return; }
  }
  $('#next').textContent = t('noNext');
}
