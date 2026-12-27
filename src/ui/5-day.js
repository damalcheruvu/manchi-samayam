// Today's panchangam (the main page), and any other day
const key = gs => `<div class="key">${gs.map(g => `<span><i class="s${g}"></i>${t('g' + g)}</span>`).join('')}</div>`;
const limb = (d, l, name) => l.map(x => esc(name(x.i)) + (x.e < d.next ? ` <small>${until(timeOn(x.e, d.date))}</small>` : '')).join('<br>');
/** Joins neighbouring stretches with the same grade, for display. */
const joined = list => list.reduce((o, x) => { const p = o[o.length - 1]; if (p && p.grade === x.grade && x.s - p.e < MIN) p.e = x.e; else o.push({ s: x.s, e: x.e, grade: x.grade }); return o; }, []);
/** Whole minutes, rounded inwards so a good time never touches a bad one. */
const whole = x => ({ ...x, s: Math.ceil(x.s / MIN) * MIN, e: Math.floor(x.e / MIN) * MIN });
function strip(d, list, isToday) {
  const a = d.rise, b = Math.max(d.set, list.length ? list[list.length - 1].e : 0), pc = x => ((x - a) / (b - a) * 100).toFixed(2), now = Date.now();
  let ticks = '';
  for (let h = 0; h < 24; h += 3) { const x = E.zoned(d.date, h * 60, S.city.tz); if (x > a + (b - a) * .04 && x < b - (b - a) * .04) ticks += `<i style="left:${pc(x)}%">${time(x).replace(':00', '')}</i>`; }
  return `<div class="strip" aria-hidden="true"><div class="bar">${joined(list).filter(x => x.e > a).map(x => `<span class="s${x.grade}" style="left:${pc(Math.max(a, x.s))}%;width:${(pc(x.e) - pc(Math.max(a, x.s))).toFixed(2)}%"></span>`).join('')}${isToday && now > a && now < b ? `<span class="now" style="left:${pc(now)}%"></span>` : ''}</div>
    <div class="ticks">${ticks}</div>${key([4, 3, 2, 1, 0].filter(g => list.some(x => x.grade === g)))}</div>`;
}

/** "Next good time", with the day unless it is today. */
const nextLine = (date, x) => `<p class="nextg">${t('nextGoodT')}: ${date === today() ? `<strong>${range(x.s, x.e)}</strong>` : `<a href="#day/${date}">${dayNear(date)}, ${range(x.s, x.e)}</a>`}</p>`;
/** The first day after this one with a good time, up to three weeks on. */
async function nextGood(date, mine) {
  for (let i = 1; i <= 21; i++) { const d = E.addDays(date, i), x = goodOf(E.plan(d, S.city, actOf('other'), who(), opt(null, DAY_END)) || []).find(z => z.grade > 2); if (x) return nextLine(d, x); if (i % 4 === 0) { await pause(); if (mine !== run) return ''; } }
  return '';
}
/** One line on what the present moment is good for. */
function nowHtml(all) {
  const now = Date.now(), i = all.findIndex(x => now >= x.s && now < x.e), cur = all[i]; if (!cur) return '';
  let e = cur.e; for (let j = i + 1; all[j] && (all[j].grade === 0) === (cur.grade === 0) && (cur.grade === 0 || all[j].grade === cur.grade); j++) e = all[j].e;
  const names = cur.grade === 0 ? [...new Set(cur.block.map(reason))].join(', ') : '', after = cur.grade < 3 && joined(all).map(whole).find(x => x.s >= e - MIN && x.grade > 2 && x.e - x.s >= 20 * MIN), day = after && E.dateIn(after.s, S.city.tz);
  return `<section class="nowbox n${cur.grade}"><p>${away() ? say('nowIn', esc(cityShort(S.city))) : t('now')}, ${time(now)}</p><h2>${t('n' + cur.grade)}</h2><p>${names ? esc(names) + ', ' : cur.grade === 1 ? t('ordN') + ', ' : ''}${until(timeOn(e, today()))}</p>${after ? nextLine(day, after) : cur.grade < 3 ? '<p id="nextG" hidden></p>' : ''}</section>`;
}
/** Until someone is saved, says that the times are general. After that the row of names says whose they are. */
const forWhom = () => S.people.length ? '' : `<section class="ask"><p><strong>${t('genT')}</strong> ${t('genP')}</p><a class="go" href="#star">${t('addStar')}</a></section>`;
/** Good stretches of at least 20 minutes; the fair ones only when there is nothing better. */
function goodOf(list, after = 0) {
  const good = joined(list.map(x => ({ ...x, s: Math.max(x.s, after) })).filter(x => x.e - x.s >= MIN)).map(whole).filter(x => x.e - x.s >= 20 * MIN), strong = good.filter(x => x.grade > 2);
  return strong.length ? strong : good.filter(x => x.grade === 2);
}
/** The heading for a list from goodOf, which holds either good times or only fair ones. */
const goodHead = (list, left) => t(list.length && list[0].grade === 2 ? (left ? 'fairLeft' : 'fairTimes') : left ? 'goodLeft' : 'goodTimes');
/** Periods to avoid, in order; overlapping ones share one line. */
function badOf(d) {
  return d.avoid.filter(a => a.id !== 'gulika').map(a => [a.id, a]).concat(d.karana.filter(k => E.isVishti(k.i)).map(k => ['bhadra', { s: Math.max(k.s, d.rise), e: Math.min(k.e, d.next) }])).concat(d.yoga.filter(y => y.i === 16 || y.i === 26).map(y => ['yoga', { s: Math.max(y.s, d.rise), e: Math.min(y.e, d.next), i: y.i }])).filter(([, a]) => a.s < E.zoned(d.date, 1440, S.city.tz)).sort((a, b) => a[1].s - b[1].s)
    .reduce((o, [k, a]) => { const p = o[o.length - 1], n = reason({ id: k, i: a.i }); if (p && a.s <= p.e) { p.e = Math.max(p.e, a.e); if (!p.names.includes(n)) p.names.push(n); } else o.push({ s: a.s, e: a.e, names: [n] }); return o; }, []);
}
/** WhatsApp message for a whole day. Always the general times: the sender's star would be wrong for others, and is private. */
function dayMessage(d, fests) {
  const limbs = (l, nm) => l.map(x => nm(x.i) + (x.e < d.next ? ` ${until(timeOn(x.e, d.date))}` : '')).join(`, ${t('then')} `), good = goodOf(E.plan(d.date, S.city, actOf('other'), [], opt(null, DAY_END)));
  return [`*${dayLong(d.date)}*`, say('timesFor', `${placeFor(S.city)} (${zoneName()})`), fests.length && `*${fests.map(f => fest(f.id)).join(', ')}*`, '',
    `${t('tithi')}: ${limbs(d.tithi, tithiName)}`, `${t('star')}: ${limbs(d.nak, i => w(W.stars, i))}`, `${t('riseL')}: ${time(d.rise)}`, `${t('setL')}: ${time(d.set)}`, '',
    `*${goodHead(good)}*`, ...(good.length ? good.map(x => `${range(x.s, x.e)}: ${t('g' + x.grade)}`) : [t('none')]), '',
    `*${t('avoidT')}*`, ...badOf(d).map(a => `${rangeOn(a.s, a.e, d.date)}: ${a.names.join(', ')}`), '',
    `${t('shareN')} ${t('by_' + S.method)}.`, siteLink(d.date)].filter(x => x || x === '').join('\n').trim();
}
/** How the day suits the chosen person, in plain words. */
function personal(d) {
  return who().map(p => {
    const cut = [...new Set([d.rise, d.next, ...d.nak.map(x => x.e), ...d.rashi.map(x => x.e)])].filter(x => x >= d.rise && x <= d.next).sort((a, b) => a - b), seg = [];
    for (let j = 0; j + 1 < cut.length; j++) {
      const m = (cut[j] + cut[j + 1]) / 2, ta = E.tara(p.star, E.at(d.nak, m).i), h = E.rashisOf(p).map(r => (E.at(d.rashi, m).i - r + 12) % 12 + 1), badT = [0, 2, 4, 6].includes(ta), badM = h.find(z => [4, 8, 12].includes(z));
      const g = badT && badM ? 'no' : badT || badM ? 'weak' : 'yes', l = seg[seg.length - 1]; if (l && l.g === g) l.e = cut[j + 1]; else seg.push({ g, e: cut[j + 1] });
    }
    const tara = limb(d, d.nak.map(x => ({ ...x, i: E.tara(p.star, x.i) })), k => `${w(W.taras, k)}: ${t([0, 2, 4, 6].includes(k) ? 'low' : 'ok')}`), moon = limb(d, d.rashi.map(x => ({ ...x, i: E.rashisOf(p).map(r => (x.i - r + 12) % 12 + 1) })), hs => { const b = hs.find(z => [4, 8, 12].includes(z)); return `${say('house', b || hs[0])}: ${t(b ? 'low' : 'ok')}`; });
    return `<section class="mine"><h2>${p.name ? say('forP', esc(p.name)) : t('forStar')}</h2><p>${seg.map((x, j) => `<b class="p${x.g}">${t('p' + x.g)}</b>${j < seg.length - 1 ? ` ${until(timeOn(x.e, d.date))}` : ''}`).join(`, ${t('then')} `)}</p><p class="msg">${t('starOnly')}</p><details><summary>${t('why')}</summary>${table([row(t('tara'), tara), row(t('chandra'), moon)])}</details></section>`;
  }).join('');
}
const festRow = f => `<li><span>${dayNear(f.date)}</span><strong><a href="#day/${f.date}">${fest(f.id)}</a></strong></li>`;      // the link covers the whole row (style.css)
/** The best time for one activity on this day; opened from search results and shared links. */
function actCard(date, id, isToday) {
  const list = E.windows(E.plan(date, S.city, actOf(id), who(), opt(null, DAY_END)) || [], isToday ? Date.now() : 0), b = list[0];
  if (!b || b.grade < 2) return `<section class="verdict"><h2>${actName(id)}</h2><p>${t('none')}</p>${b ? `<p>${t('ifMust')}: <strong>${range(b.s, b.e)}</strong></p>` : ''}<p class="acts"><a href="#find/${id}">${t('findOther')}</a></p></section>`;
  return `<section class="verdict"><h2>${actName(id)}</h2><p class="big">${range(b.s, b.e)}</p>${grade(b.grade)}<details><summary>${t('why')}</summary>${reasons(b)}</details>${actions(b, date, id)}<p class="acts"><a href="#find/${id}">${t('findOther')}</a></p></section>`;
}
async function showDay(date, id) {
  const mine = ++run, isToday = date === today(), out = $('#out'), d = E.day(date, S.city), now = Date.now(); wins.length = 0;
  const nav = `<div class="stepper"><a class="step" href="#day/${E.addDays(date, -1)}" aria-label="${t('prev')}">${icon('left')}</a><label class="when"><strong>${isToday ? t('today') : dateFmt(date, { weekday: 'long' })}</strong><span>${dateFmt(date, isToday ? { weekday: 'long', day: 'numeric', month: 'long' } : { day: 'numeric', month: 'long', year: 'numeric' })}</span><input type="date" id="dd" value="${date}" aria-label="${t('pick')}"></label><a class="step" href="#day/${E.addDays(date, 1)}" aria-label="${t('next')}">${icon('right')}</a></div>${isToday ? '' : `<p class="back"><a href="#today">${t('backToday')}</a></p>`}`;
  if (!d) { out.innerHTML = nav + `<p class="msg">${t('noSun')}</p>`; return; }
  // in the evening, look on to midnight so the list agrees with "Right now"
  const G = actOf('other'), end = isToday && now > E.zoned(date, 20 * 60, S.city.tz) ? 1440 : DAY_END, list = E.plan(date, S.city, G, who(), opt(null, end));
  const show = goodOf(list, isToday ? now : 0), bad = badOf(d), around = isToday ? E.plan(date, S.city, G, who(), opt(0, 2160)) : [];
  // after midnight the last panchangam day is still running, so show what is running now, not what the coming sunrise will have
  const D = isToday && now < d.rise ? { ...d, rise: now, tithi: E.spans('tithi', now, d.next), nak: E.spans('nak', now, d.next), rashi: E.spans('rashi', now, d.next) } : d;
  const guli = d.avoid.find(a => a.id === 'gulika'), T = D.tithi[0], N = D.nak[0];
  const fact = (l, v, e) => `<div><dt>${l}</dt><dd>${v}${e ? `<small>${e}</small>` : ''}</dd></div>`, till = (x, l, nm) => x.e < d.next ? `${until(timeOn(x.e, date))}${l[1] ? `, ${t('then')} ${nm(l[1].i)}` : ''}` : t('allDayL');
  const sun = (k, ms) => `<div class="sun" title="${t(k + 'L')}"><dt><span class="vh">${t(k + 'L')}</span>${icon(k)}</dt><dd>${time(ms)}</dd></div>`;      // one line: the icon stands for the word
  const box = isToday && !id ? nowHtml(around) : '', slot = show.length || /nextg/i.test(box) ? '' : '<p id="nextG" hidden></p>';
  out.innerHTML = `${nav}${whoBar()}${isToday && S.from === 'guess' ? `<p class="guess">${say('from', esc(cityShort(S.city)))} <button type="button" class="link" data-city-open>${t('notThere')}</button></p>` : ''}${zoneLine()}<p id="festNow" class="festnow" hidden></p>
    <div class="cols"><div class="stack">${id ? actCard(date, id, isToday) : ''}${box}${box ? `<p class="goto">${t('planT')} <a href="#find">${t('findT')}</a></p>` : ''}
      <dl class="facts">${fact(t('tithiL'), tithiName(T.i), till(T, D.tithi, tithiName))}${fact(t('starL'), w(W.stars, N.i), till(N, D.nak, i => w(W.stars, i)))}${sun('rise', d.rise)}${sun('set', d.set)}</dl>
      ${forWhom()}<section class="times"><div><div class="rule head"><h2 class="ok">${goodHead(show, isToday)}</h2>${waIcon(dayMessage(d, []), t(isToday ? 'sendToday' : 'sendDay'), 'send')}</div>${show.length ? `<ul class="wins">${show.map(x => `<li><span>${range(x.s, x.e)}</span> ${grade(x.grade)}</li>`).join('')}</ul>${show[0].grade === 2 ? `<p class="msg">${t(isToday ? 'fairL' : 'fairN')}</p>` : ''}` : `<p class="msg">${t(isToday ? 'noneToday' : 'none')}</p>${slot}`}</div>
      <div><h2 class="rule bad">${t('avoidT')}</h2><ul class="wins">${bad.map(a => `<li${isToday && a.e < now ? ' class="past"' : ''}><span>${rangeOn(a.s, a.e, date)}</span> <small>${a.names.join(', ')}</small></li>`).join('')}</ul></div></section>${strip(d, list, isToday)}</div>
    <div class="stack"><section class="plan"><h2>${t('planT')}</h2><div class="chips">${['apply', 'interview', 'job', 'vehicle', 'gruha', 'travel'].map(a => `<a href="#find/${a}">${actName(a)}</a>`).join('')}<a href="#find">${t('moreActs')}</a></div></section>
      ${personal(D)}<section id="soon"></section></div></div>
    <details class="full"><summary>${t('fullP')}</summary>${table([row(t('year'), w(W.years, d.masa.samvatsara)), row(t('month'), masaName(d.masa)), row(t('tithi'), limb(d, d.tithi, tithiName)), row(t('star'), limb(d, d.nak, i => w(W.stars, i))), row(t('yoga'), limb(d, d.yoga, i => w(W.yogas, i))), row(t('karana'), limb(d, d.karana, karName)), row(t(isToday ? 'moonNow' : 'moon'), limb(d, d.rashi, i => w(W.rashis, i))),
      d.amrita.length && row(t('amrita'), d.amrita.map(a => rangeOn(a.s, a.e, date)).join('<br>')), d.abhijit && row(t('abhijit'), range(d.abhijit.s, d.abhijit.e)), row(W.avoid.gulika[S.lang], range(guli.s, guli.e))])}</details>`;
  await pause(); if (mine !== run) return;
  if ($('#nextG')) { const x = await nextGood(date, mine); if (mine !== run) return; if (x) $('#nextG').outerHTML = x; await pause(); if (mine !== run) return; }
  const F = festivals(date, E.addDays(date, 45), S.city), here = F.filter(f => f.date === date), next = F.filter(f => f.date > date);
  $('#send').href = waLink(dayMessage(d, here));
  if (here.length) { $('#festNow').innerHTML = here.map(f => `<strong>${fest(f.id)}</strong>`).join(', ') + here.map(f => `<small>${w(W.about, f.id)} <a href="festivals/${Festivals.slug(W.fest[f.id][0])}/">${t('elsewhere')}</a></small>`).join(''); $('#festNow').hidden = false; }
  const up = [...next.filter(f => f.yearly).slice(0, 3), ...next.filter(f => !f.yearly).slice(0, 3)].sort((a, b) => a.date < b.date ? -1 : 1);
  $('#soon').innerHTML = `<h2 class="rule">${t('soon')}</h2><ul class="fests">${up.map(festRow).join('')}</ul><p class="acts"><a href="#calendar">${t('seeCal')}</a></p>`;
}
