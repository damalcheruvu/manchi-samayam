// Jathakam: what is running now and what is coming, in plain traditional meanings, then the birth chart. The planet tables are only in the printout.
const CELL = [11, 0, 1, 2, 10, null, null, 3, 9, null, null, 4, 8, 7, 6, 5];       // South Indian layout, fixed rashis
function chakram(b, title, f) {
  const at = r => [...(f(b.lagna) === r ? [9] : []), ...b.planets.flatMap((p, i) => f(p) === r ? [i] : [])];
  return `<figure class="chak"><div>${CELL.map((r, k) => r == null ? (k === 5 ? `<figcaption>${title}</figcaption>` : '') : `<p class="${f(b.lagna) === r ? 'lag' : ''}"><small>${w(W.rashis, r)}</small>${at(r).map(i => `<abbr title="${i === 9 ? t('lagna') : w(W.planets, i)}">${w(W.short, i)}</abbr>`).join(' ')}</p>`).join('')}</div></figure>`;
}
/** The birth rashi of a saved star. Without the padam, some stars fall in two rashis, so both are named. */
const rashiName = p => `${E.rashisOf(p).map(r => w(W.rashis, r)).join(` ${t('or')} `)} ${t('rashi').toLowerCase()}`;
const monthYear = ms => dt(loc(), { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(ms));
const starPada = (s, p) => w(W.stars, s) + (p == null ? '' : ` ${t('padam').toLowerCase()} ${p + 1}`);

const running = (b, now) => { const i = b.dashas.findIndex(x => now >= x.s && now < x.e), m = b.dashas[i], k = m ? m.sub.findIndex(x => now >= x.s && now < x.e) : -1; return m && { m, a: m.sub[k], next: m.sub[k + 1] || (b.dashas[i + 1] || { sub: [] }).sub[0], nextM: b.dashas[i + 1] }; };

// Good houses by Phaladeepika 26 and Brihat Samhita 104. Mixed: the books call them bad, astrologers today often do not
const GOOD = { shani: [3, 6, 11], guru: [2, 5, 7, 9, 11] }, MIXED = { shani: [9, 10], guru: [1, 4, 10] }, rate = (k, h) => GOOD[k].includes(h) ? 'G' : MIXED[k].includes(h) ? 'M' : 'C';
const dayY = ms => dateFmt(E.dateIn(ms, S.city.tz), { day: 'numeric', month: 'short', year: 'numeric' }).replace(/,(?=\d)/, ', ');
const monY = ms => dateFmt(E.dateIn(ms, S.city.tz), { month: 'short', year: 'numeric' });
const tag = x => `<span class="rate ${{ G: 'pyes', M: 'pmid', C: 'pweak' }[x]}">${t('tag' + x)}</span>`;
/** Said beside whatever follows the birth details when the saved star, which the rest follows, is another one. */
const fromB = b => b.alt ? ` <small class="hs">(${t('fromB')})</small>` : '';
/** Shani and Guru together. The old books have no such sum: this only counts the two labels. */
const both = (s, g) => { const p = { G: 1, M: 0, C: -1 }, n = p[rate('shani', s)] + p[rate('guru', g)]; return ['sumC', 'sumS', 'sumM', 'sumP', 'sumG'][n + 2]; }, SUM = { sumG: 'pyes', sumP: 'pyes', sumM: 'pmid', sumS: 'pweak', sumC: 'pweak' };
/** The answer first: how things stand now, and when that changes. */
function gist(g, rashi) {
  const now = both(g.shani.house, g.guru.house), end = Math.min(g.shani.next.at(-1).e, g.guru.next.at(-1).e), at = (p, x) => (p.next.findLast(z => z.s <= x) || p).house;
  const turn = [...g.shani.next, ...g.guru.next].map(z => z.s).filter(x => x < end).sort((a, b) => a - b).find(x => both(at(g.shani, x), at(g.guru, x)) !== now), then = turn && both(at(g.shani, turn), at(g.guru, turn));
  return `<div class="gist"><p class="${SUM[now]}">${t(now)}</p>${turn ? `<p>${say('sumNext', dayY(turn), `<strong>${t(then)}</strong>`)}</p>` : ''}<small>${say('sumFrom', w(W.rashis, rashi))}</small></div>`;
}
const linked = planet => say('linked', w(W.dashaM, planet));
/** What is running and what comes next, for one birth rashi. b and o are the birth by the chosen and the other method, if known. */
function reading(rashi, b, o) {
  const now = Date.now(), g = E.gochara(rashi, now), sade = g.sadeSati, inSade = h => [12, 1, 2].includes(h), items = [], ahead = [], pl = i => w(W.planets, i);
  const item = (h, until, text, good) => items.push(`<li><h3>${h}${!good ? '' : ` ${tag(good)}`}</h3>${until ? `<small>${until}</small>` : ''}<p>${text}</p></li>`), add = (s, date, h, text, good) => ahead.push({ s, x: `<li><time>${date}</time><div><strong>${h}</strong>${!good ? '' : ` ${tag(good)}`}<p>${text}</p></div></li>` });
  const house = h => ` <small class="hs">(${say('fromR', h)})</small>`, sadeEnd = h => inSade(h) && sade ? ' ' + say('sadeTo', monY(sade.e)) : '';
  item(pl(6), until(dayY(g.shani.until)), w(W.shaniM, g.shani.house - 1) + sadeEnd(g.shani.house) + house(g.shani.house), rate('shani', g.shani.house));
  item(pl(4), until(dayY(g.guru.until)), w(W.guruM, g.guru.house - 1) + house(g.guru.house), rate('guru', g.guru.house));
  if (b) {
    const r = running(b, now), z = running(o, now);
    // a dasha gets a meaning only when both methods give the same one
    if (r && z) {
      const m = r.m.planet === z.m.planet, a = m && r.a.planet === z.a.planet;
      if (m) item(say('mahaT', pl(r.m.planet)), until(monthYear(r.m.e)), linked(r.m.planet) + fromB(b));
      if (a) item(say('antarT', pl(r.a.planet)), until(monthYear(r.a.e)), linked(r.a.planet) + fromB(b));
      if (a && r.next) { const main = r.next.s >= r.m.e; add(r.next.s, monthYear(r.next.s), say('begins', say(main ? 'mahaT' : 'antarT', pl(r.next.planet))), linked(r.next.planet) + fromB(b)); }
    }
  }
  const easy = E.spans('rashi', now, now + 60 * 864e5).filter(x => x.e > now && (x.i - rashi + 12) % 12 === 7).slice(0, 2), range2 = x => `${dayY(x.s)} – ${dayY(x.e)}`;
  add(easy[0].s, easy.map(x => whenLong(x.s, x.e)).join('<br>'), t('ashtama').replace(/^.*\((.*)\)$/, '$1'), t('easyD'));
  for (const x of g.shani.next.slice(0, 1)) add(x.s, range2(x), pl(6), w(W.shaniM, x.house - 1) + sadeEnd(x.house) + house(x.house), rate('shani', x.house));
  for (const x of g.guru.next) add(x.s, range2(x), pl(4), w(W.guruM, x.house - 1) + house(x.house), rate('guru', x.house));
  if (sade && !sade.started && !(g.shani.next[0] && g.shani.next[0].s >= sade.s)) add(sade.s, `${monY(sade.s)} – ${monY(sade.e)}`, t('sadeS'), w(W.shaniM, 11), 'C');
  return `<h2 class="rule">${t('nowH')}</h2>${gist(g, rashi)}<ul class="now">${items.join('')}</ul><p class="msg">${t('genM')}</p><h2 class="rule gap">${t('aheadT')}</h2><ul class="ahead">${ahead.sort((p, q) => p.s - q.s).map(x => x.x).join('')}</ul>`;
}
/** The figures panchangams print at Ugadi, for one rashi or two, with the coming year's from two months before. */
function ugadiHtml(rs) {
  if (!Site.figures) return '';
  const now = today(), a = E.ugadiFigures(now), list = [[a, 'ugT', a.next], ...(E.addDays(now, 60) >= a.next ? [[E.ugadiFigures(a.next), 'ugNx', a.next]] : [])], or = x => x.join(` ${t('or')} `), K = ['ugIn', 'ugOut', 'ugRes', 'ugDis'], v = x => [x.income, x.expense, x.respect, or(x.disrespect)];
  const d = x => dateFmt(x, { day: 'numeric', month: 'short', year: 'numeric' });
  return `<section class="part">${list.map(([f, k, day]) => `<h2 class="rule">${say(k, w(W.years, f.samvatsara), d(day))}</h2>${rs.map(r => `${rs.length > 1 ? `<h3>${say('ifRashi', w(W.rashis, r))}</h3>` : ''}<dl class="ug">${v(f.rashis[r]).map((x, i) => `<div><dt>${t(K[i])}</dt><dd>${x}</dd></div>`).join('')}</dl>`).join('')}
    <p class="msg">${t('ugN')}</p><details class="noprint"><summary>${t('ugAll')}</summary><table class="ugt"><tr><th scope="col">${t('rashi')}</th>${K.map(k => `<th scope="col">${t(k).replace(/ \(.*/, '')}</th>`).join('')}</tr>${f.rashis.map((x, i) => `<tr${rs.includes(i) ? ' class="cur"' : ''}><th scope="row">${w(W.rashis, i)}</th>${v(x).map(z => `<td>${String(z).replace(/ .* /, ' / ')}</td>`).join('')}</tr>`).join('')}</table><p class="msg">${t('ugM')}</p></details>`).join('')}</section>`;
}
/** Where the two methods put a birth in different periods now, says so; the page above then gives no meaning. */
function differs(b, o) {
  const now = Date.now(), [T, D] = (E.getMethod() === 'surya' ? [b, o] : [o, b]).map(x => running(x, now)); if (!T || !D) return '';
  const k = T.m.planet !== D.m.planet ? 'm' : T.a.planet !== D.a.planet ? 'a' : ''; return k && `<p class="msg">${t(k === 'm' ? 'maha' : 'antar')}: ${say('differ', w(W.planets, T[k].planet), monthYear(T[k].e), w(W.planets, D[k].planet), monthYear(D[k].e))}</p>`;
}
/** The same for a star that may fall in two rashis, with where the meanings come from. */
const readingHtml = (rashis, b, o) => `<section class="part">${rashis.length === 1 ? reading(rashis[0], b, o) : rashis.map((r, i) => `<details${i ? '' : ' open'}><summary>${say('ifRashi', w(W.rashis, r))}</summary>${reading(r, b, o)}</details>`).join('')}<details class="noprint"><summary>${t('srcT')}</summary><p class="msg">${t('srcP')}</p></details></section>`;
/** The 12 houses from the lagna: what each stands for and which planets are in it. */
const housesHtml = b => `<ol class="houses">${W.houseM.map((x, k) => { const r = (b.lagna.rashi + k) % 12, P = b.planets.flatMap((p, i) => p.rashi === r ? [w(W.planets, i)] : []); return `<li><span>${x[S.lang]}</span><small>${w(W.rashis, r)}${P.length ? `: <b>${P.join(', ')}</b>` : ''}</small></li>`; }).join('')}</ol>`;
/** Shani and Guru counted from one birth rashi. */
function gocharaTable(rashi) {
  const now = Date.now(), g = E.gochara(rashi, now), day = dayY, mon = monY;
  const FAR = now + 10 * 365.25 * 864e5;
  const say1 = (p, far) => {
    if (!p || (far && p.s > FAR)) return t('notNow');            // a period decades away is no help to anyone
    const later = p.parts.filter(x => x.e > now), back = later[0], gaps = later.slice(1).map((x, i) => say('gapFT', day(later[i].e), day(x.s)));
    return p.on ? `<strong>${say('runYes', day(p.e))}</strong>${gaps.length ? ` <small>${say('runGap', gaps.join(', '))}</small>` : ''}` : p.started ? `<strong>${say('runBreak', day(back.s))}</strong> <small>${say('runTo', day(p.e))}</small>` : say('runNext', mon(p.s), mon(p.e));
  };
  const where = (i, x) => row(w(W.planets, i), say('placed', w(W.rashis, x.rashi), x.house, day(x.until)));
  return table([where(6, g.shani), row(t('sadeS'), say1(g.sadeSati)), row(t('ashtaS'), say1(g.ashtama, true)), row(t('ardhaS'), say1(g.ardha, true)), where(4, g.guru), row(t('guruB'), say1(g.guruBala))]);
}
/** Plain text of the chart, for WhatsApp. */
function shareText(q, b, p) {
  const r = running(b, Date.now()), f = p => p.map((x, i) => `${w(W.planets, i)}: ${w(W.rashis, x.rashi)}`).join('\n');
  return [t('navJ') + (q.name ? ': ' + q.name : ''), `${dayLong(q.date)}, ${timeIn(b.t, q.city.tz)}, ${cityName(q.city)}`, `${t('star')}: ${starPada(b.star, b.pada)}`, b.alt && `${t('savedIs')} ${starPada(p.star, p.pada)}`, `${t('rashi')}: ${w(W.rashis, b.rashi)}`, `${t('lagna')}: ${w(W.rashis, b.lagna.rashi)}`,
    r && `${t('dasha')}: ${w(W.planets, r.m.planet)}, ${w(W.planets, r.a.planet)} (${until(monthYear(r.a.e))})`, '', f(b.planets), '', t('by_' + E.getMethod()), Site.url].filter(x => x != null && x !== false).join('\n');
}
const warnHtml = b => b.edge == null ? '' : `<p class="warn">${say('edge', w(W.stars, b.edge))}</p>`;
/** The method for one person's jathakam: the one in use, unless only the other gives the star saved for them. The star a family uses then agrees with the chart. */
function chartMethod(q, p) {
  if (!p) return S.method;
  const L = [S.method, S.method === 'surya' ? 'drik' : 'surya'].map(m => ({ m, b: E.using(m, () => E.birth(q.date, q.min, q.city)) })), star = x => x.b.star === p.star;
  return (L.find(x => star(x) && (p.pada == null || x.b.pada === p.pada)) || L.find(x => star(x) && E.rashisOf(p).includes(x.b.rashi)) || L[0]).m;
}
/** The whole page for one birth. p is the saved person it belongs to, if any. */
/** Buttons that keep a new chart. Each says whose record it changes; a person already saved changes only by their own button. */
function keepHtml() {
  const { of, not } = S.chart, p = of || not, btn = (k, c, l) => `<button type="button" class="${c}" data-keep="${k}">${l}</button>`;
  if (!p) return btn('new', 'go', t('saveJ'));
  const upd = say('updP', esc(personName(p))), add = t('saveNew'); return of ? btn('of', 'go', upd) + btn('new', 'link', add) : btn('new', 'go', add) + btn('of', 'link', upd);
}
function chartHtml(q, p) {
  const b = E.birth(q.date, q.min, q.city), now = Date.now(), used = p && p.star === b.star && p.pada === b.pada, nb = b.masa.adhika ? null : E.tithiDay(b.masa.i, b.tithi, today(), S.city), mine = p ? E.rashisOf(p) : [b.rashi], rs = mine.includes(b.rashi) ? [b.rashi] : mine;     // the saved star decides the rashi, as it does for good times
  // people are often told a star that the birth details do not give; the page then leads with theirs and says what follows which
  const useT = x => p ? say('useFor', esc(personName(p)), starPada(x.star, x.pada)) : t('useO');
  const alt = b.alt = !!p && (p.star !== b.star || !mine.includes(b.rashi)), own = alt ? p : b, L = W.letters[own.star][S.lang].split(' ');
  const o = E.using(otherMethod(), () => E.birth(q.date, q.min, q.city)), same = o.star === b.star && o.pada === b.pada, rashiOf = x => w(W.rashis, x.rashi) + ' ' + t('rashi').toLowerCase();
  const lagna = `${w(W.rashis, b.lagna.rashi)} ${t('lagna').toLowerCase()}${b.lagnaEdge != null ? ` <small>(${say('lagnaEdge', w(W.rashis, b.lagnaEdge))})</small>` : ''}`;
  const head = alt ? `<h2 class="big">${starPada(p.star, p.pada)}</h2><p class="padam">${rashiName(p)} · ${lagna}</p>` : `<h2 class="big">${w(W.stars, b.star)}</h2><p class="padam">${t('padam')} ${b.pada + 1}, ${rashiOf(b)} · ${lagna}</p>`;
  // one line says how this was worked out and what the other method gives. The rest is there for those who ask why
  const use = x => `<button type="button" class="link" data-use="${x.star},${x.pada}">${useT(x)}</button>`, gives = `${t('gives_' + otherMethod())} <strong>${starPada(o.star, o.pada)}</strong>${o.rashi === b.rashi ? '' : `, ${rashiOf(o)}`}.`;
  const how = alt ? `<div class="alt"><p>${t('birthGives')} <strong>${starPada(b.star, b.pada)}</strong>, ${rashiOf(b)}.</p><p>${t('altDo')}</p><details><summary>${t('why')}</summary><p>${t('altWhy')}</p><p>${t('line_' + E.getMethod())}. ${same ? '' : gives}</p>${warnHtml(b)}<p class="acts">${use(b)}${same ? '' : use(o)}</p></details></div>`
    : same ? warnHtml(b) : `<details class="by"><summary>${t('line_' + E.getMethod())}${p ? t('fitS') : '.'} ${gives} <u>${t('why')}</u></summary><p>${t('bothWhy')}${o.rashi === b.rashi ? ' ' + t('sameR') : ''}</p>${warnHtml(b)}<p class="acts">${use(o)}</p></details>`;
  const D = b.dashas, cur = D.find(x => now >= x.s && now < x.e), sub = cur && cur.sub.find(x => now >= x.s && now < x.e);
  return `<h1 class="title">${t('titleJ')}</h1>${whoBar(false, !p)}
    <div class="sum gap"><p>${q.name ? esc(q.name) + ', ' : ''}${dayLong(q.date)}, ${timeIn(b.t, q.city.tz)}, ${esc(cityName(q.city))}</p>${head}${how}<p class="acts">${S.chart ? keepHtml() : used ? `<span class="ok">✓ ${t('using')}</span>` : ''}${p && !used && !alt ? `<span>${t('savedIs')} <strong>${starPada(p.star, p.pada)}</strong></span><button type="button" class="link" data-use="${b.star},${b.pada}">${useT(b)}</button>` : ''}<button type="button" class="link" data-edit>${t('editB')}</button>${p && p.birth && !S.chart ? `<button type="button" class="link" data-forget>${t('forget')}</button>` : ''}</p>${S.chart ? `<p class="msg">${t('saveWhy')}</p>` : ''}</div>
    ${readingHtml(rs, b, o)}${ugadiHtml(rs)}
    <section class="part"><h2 class="rule">${t('chakram')}</h2><div class="charts">${chakram(b, t('rashiC'), p => p.rashi)}</div><p class="msg">${alt ? t('fromB') + ' ' : ''}${t('chHow')}</p>
    <details class="noprint"><summary>${t('houseT')}</summary>${housesHtml(b)}</details>
    <details class="noprint"><summary>${t('meanT')}</summary><dl class="mean">${['star', 'rashi', 'lagna', 'dasha'].map(k => `<dt>${t(k)}</dt><dd>${t('mean_' + k)}</dd>`).join('')}</dl><p class="msg">${W.short.map((x, i) => `${x[S.lang]} ${i === 9 ? t('lagna') : w(W.planets, i)}`).join(', ')}</p></details>
    <details class="topr"><summary>${t('allP')}</summary><h3>${t('dasha')}</h3>${D.map(x => `<details class="das${x === cur ? ' cur' : ''}"><summary><span>${w(W.planets, x.planet)}</span><small>${monthYear(Math.max(x.s, b.t))} – ${monthYear(x.e)}</small></summary><ul class="wins">${x.sub.filter(z => z.e > b.t).map(z => `<li${z === sub ? ' class="cur"' : ''}><span>${w(W.planets, z.planet)}</span><small>${monthYear(Math.max(z.s, b.t))} – ${monthYear(z.e)}</small></li>`).join('')}</ul></details>`).join('')}<p class="msg">${alt ? t('fromB') + ' ' : ''}${t('dashaN')}</p>${differs(b, o)}${rs.map(r => `<h3>${t('gochT')} (${w(W.rashis, r)})</h3>${gocharaTable(r)}`).join('')}<p class="msg">${t('gochN')}</p></details></section>
    <section class="part"><h2 class="rule">${t('nameT')}</h2>
    ${table([row(t('letters'), L.map((x, i) => i === own.pada ? `<strong class="pick">${x}</strong>` : x).join(', ')), row(t('tithiB'), tithiName(b.tithi) + ', ' + masaName(b.masa)), nb && row(t('nextB'), `<a href="#day/${nb}">${dayLong(nb)}</a> <small>(${esc(cityShort(S.city))})</small>`)])}</section>
    <section class="part noprint"><h2 class="rule">${t('takeT')}</h2><p class="acts"><button type="button" class="go" data-print>${t('print')}</button>${waIcon(shareText(q, b, p), t('wa'))}</p><p class="msg">${t('takeN')}</p></section>
    <details class="full noprint" id="told"${q.told ? ' open' : ''}><summary>${t('toldT')}</summary><p class="lead">${t('toldP')}</p><div class="form in"><label>${t('star')}<select id="ts">${opts([['', t('choose')], ...W.stars.map((x, i) => [i, x[S.lang]])])}</select></label><label>${t('padam')}<select id="tp">${opts([['', t('unsure')], ...[0, 1, 2, 3].map(i => [i, i + 1])])}</select></label></div><div id="tr" aria-live="polite"></div></details>
    <div class="ponly"><section><h2 class="rule">${t('born')}</h2>${table([row(t('lagna'), w(W.rashis, b.lagna.rashi) + (b.lagnaEdge != null ? ` <small>${say('lagnaEdge', w(W.rashis, b.lagnaEdge))}</small>` : '')), row(t('lord'), w(W.planets, E.starLord(b.star))), row(t('deity'), w(W.deities, b.star)), b.vara != null && row(t('vara'), w(W.varas, b.vara)), row(t('year'), w(W.years, b.masa.samvatsara))])}</section>
    <section class="full"><h2 class="rule">${t('navC')}</h2><div class="charts">${chakram(b, t('navC'), p => p.navamsa)}</div></section>
    <section class="full"><h2 class="rule">${t('planetT')}</h2><table class="pl"><tr><th scope="col">${t('planet')}</th><th scope="col">${t('rashi')}</th><th scope="col">${t('star')}</th></tr>${[[t('lagna'), b.lagna], ...b.planets.map((p, i) => [w(W.planets, i), p])].map(([n, p], i) => `<tr><th scope="row">${n}${p.retro && i < 8 && i > 0 ? ` <small>${t('retro')}</small>` : ''}</th><td>${w(W.rashis, p.rashi)}<br><small>${degree(p.lon)}</small></td><td>${w(W.stars, p.star)} ${p.pada + 1}</td></tr>`).join('')}</table></section></div>`;
}
/** Explains the gap between the calculated star and the one a family uses. */
function told(q, star, pada) {
  const tz = q.city.tz, at = E.zoned(q.date, q.min, tz), x = E.starNear(star, pada, at), name = starPada(star, pada), f = ms => `${dateFmt(E.dateIn(ms, tz), { day: 'numeric', month: 'long', year: 'numeric' })}, ${timeIn(ms, tz)}`;
  const gap = at < x.s ? x.s - at : at >= x.e ? at - x.e : 0, h = Math.floor(gap / 36e5), m = Math.round(gap % 36e5 / MIN), len = (h ? `${h} ${t('hrs')} ` : '') + `${m} ${t('mins')}`, dm = d => dateFmt(d, { day: 'numeric', month: 'long' });
  const other = [-1, 1].map(k => E.addDays(q.date, k)).find(y => { const z = E.zoned(y, q.min, tz); return z >= x.s && z < x.e; }), half = [q.min - 720, q.min + 720].find(z => z >= 0 && z < 1440), flip = half != null && (z => z >= x.s && z < x.e)(E.zoned(q.date, half, tz));
  const b = E.birth(q.date, q.min, q.city), o = E.using(otherMethod(), () => E.birth(q.date, q.min, q.city)), fits = z => z.star === star && (pada == null || z.pada === pada), near = [b, o].find(z => z.star === star), tr = pada == null ? null : Math.floor((star * 4 + pada) / 9);
  const why = !gap ? say('match') : fits(o) ? t('fits_' + otherMethod())
    : near ? say('padamOnly', near.pada + 1) + (tr !== near.rashi ? ' ' + say('byRashi', name, w(W.rashis, tr), near.pada + 1, w(W.rashis, near.rashi)) : '')
    : say(...(other ? ['otherDay', dm(other)] : flip ? ['ampm'] : gap < 4 * 36e5 ? ['small'] : ['big']));
  return `<p>${say('ran', name, f(x.s), f(x.e))}${gap ? ' ' + say(at < x.s ? 'after' : 'before', len) : ''}</p><p class="warn">${why}</p><p class="acts"><button type="button" class="go" data-use="${star},${pada == null ? '' : pada}">${t('useTold')}</button></p><p class="msg">${t('toldN')}</p>`;
}
/** The person whose jathakam page is open, if any. */
const chartFor = () => route().view === 'jathakam' ? S.chart ? S.chart.of || S.chart.not : who()[0] || null : null;
/** Birth details belong to that person only while the name in the form is still theirs. Another name, or none, means someone else. */
const isTheirs = (p, name) => !!p && sameName(p.name, name);
let bcity = null;
const birthForm = v => `<form id="bf" class="form"><label>${t('dob')}<input type="date" name="date" min="1900-01-01" max="${today()}" value="${v.date || ''}" required></label><label>${t('tob')}<input type="time" name="time" value="${v.min == null ? '' : String(Math.floor(v.min / 60)).padStart(2, '0') + ':' + String(v.min % 60).padStart(2, '0')}"></label>
    <label class="chk wide"><input type="checkbox" name="un"><span>${t('noTime')}</span></label><div class="wide">${combo('bp', t('pob'))}</div><label class="wide">${nameLabel(chartFor())}<input name="name" maxlength="30" autocomplete="off" value="${esc(v.name || '')}"></label><p class="msg wide">${t('priv2')}</p><button class="go wide">${t(v.saved ? 'saveCh' : route().view === 'jathakam' ? 'showJ' : 'calc')}</button></form><div id="bres" role="status"></div>`;
/** Connects the birth form. A finished form opens My jathakam. */
function wireBirth(v) {
  const f = $('#bf'); if (!f) return; bcity = v.city || null;
  $('#bp').value = bcity ? cityName(bcity) : ''; cityPicker($('#bp'), $('#bp-l'), c => { bcity = c; $('#bp').value = cityName(c); }, () => bcity);
  const go = f.querySelector('.go'), usual = go.textContent;
  f.un.onchange = () => { const no = f.un.checked; f.time.disabled = no; go.textContent = no ? t('calc') : usual; };
  f.onsubmit = e => {
    e.preventDefault(); const nm = f.querySelector('[name=name]').value.trim();
    if (!f.date.value || !bcity || (!f.un.checked && !f.time.value)) { $('#bres').innerHTML = `<p class="warn">${t('fill')}</p>`; return; }
    const [h, m] = (f.time.value || '0:0').split(':').map(Number), rec = { name: nm, date: f.date.value, min: f.un.checked ? null : h * 60 + m, city: bcity };
    if (rec.min == null) {
      const o = E.birth(rec.date, null, bcity).options;
      $('#bres').innerHTML = `${o.length > 1 ? `<p>${t('twoStars')}</p>` : ''}<ul class="wins">${o.map(x => `<li><span><strong>${w(W.stars, x.star)}</strong> <small>${timeIn(x.s, bcity.tz)} – ${timeIn(x.e, bcity.tz)}</small></span><button type="button" class="link" data-use="${x.star},">${t('use')}</button></li>`).join('')}</ul>`; return;
    }
    // a change to saved details is saved; a new chart is shown first and saved from there
    const p = chartFor(), mine = isTheirs(p, nm);
    if (v.saved && mine) saveBirth(rec, p); else { S.chart = { ...rec, of: mine ? p : null, not: mine ? null : p }; S.how = null; }
    if (route().view === 'jathakam') { showJathakam(); scrollTo(0, 0); } else location.hash = '#jathakam';
  };
}
/** Stores birth details with a saved person, whose own name stays, or as a new person. False when there is no room for another. */
function saveBirth(rec, p) {
  const calc = b => E.birth(b.date, b.min, b.city), fits = c => p.star === c.star && (p.pada == null || p.pada === c.pada);
  if (!p && S.people.length >= MOST) return false;
  if (p) { E.using(chartMethod(p.birth || rec, p), () => { if (fits(calc(p.birth || rec))) { const c = calc(rec); p.star = c.star; p.pada = c.pada; } }); p.name = p.name || rec.name; p.birth = birthOf(rec); }   // a star the family gave is left alone
  else { const c = calc(rec); S.people.push(p = { star: c.star, pada: c.pada, name: rec.name, birth: birthOf(rec) }); }
  S.sel = S.people.indexOf(p); S.chart = S.how = null; save(); return true;
}
function showJathakam() {
  ++run; const out = $('#out'), p = S.chart ? S.chart.of : who()[0], q = S.chart || (p && p.birth && { ...p.birth, name: p.name, saved: true });
  if (q && S.how !== 'edit') {
    const m = chartMethod(q, p); out.innerHTML = E.using(m, () => chartHtml(q, p)); if (m !== S.method) $('#basisNow').textContent = `${t('restBy')} ${t('name_' + S.method)}`;
    const go = () => { $('#tr').innerHTML = $('#ts').value === '' ? '' : E.using(m, () => told(q, +$('#ts').value, $('#tp').value === '' ? null : +$('#tp').value)); }; $('#ts').onchange = go; $('#tp').onchange = go; return;
  }
  const v = q || { name: p ? p.name : '' }, R = p ? E.rashisOf(p) : [];
  out.innerHTML = `<h1 class="title">${t('titleJ')}</h1>${whoBar(false, !p)}${p && !q ? `<p class="padam sub">${starPada(p.star, p.pada)} · ${rashiName(p)}</p>${readingHtml(R)}${ugadiHtml(R)}<h2 class="rule gap">${t('chakram')}</h2>` : ''}<p class="lead">${t(p && !q ? 'needB' : 'chartNeeds')}</p>${birthForm(v)}`;
  wireBirth(v);
}

/** The printout is for a purohit, so it has every date open and the planet tables that the page leaves out. */
let shut = [];
addEventListener('beforeprint', () => { shut = [...document.querySelectorAll('.topr:not([open])')]; shut.forEach(d => d.open = true); });
addEventListener('afterprint', () => { shut.forEach(d => d.open = false); shut = []; });
