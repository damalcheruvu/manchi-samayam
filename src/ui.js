(() => {
  'use strict';
  const E = Engine, MIN = E.MIN, $ = s => document.querySelector(s), U = W.ui;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ø/g, 'o').replace(/ł/g, 'l');
  const CITIES = CITY_ROWS.split('\n').map(r => { const [n, g, c, a, o, z] = r.split('|'); return { name: n, region: CITY_REGIONS[g], cc: c, lat: +a, lon: +o, tz: CITY_ZONES[z], key: plain(n) }; });
  const byName = (n, cc) => CITIES.find(c => c.name === n && c.cc === cc);
  const START = { 'America/Chicago': ['Dallas', 'US'], 'America/New_York': ['Edison', 'US'], 'America/Los_Angeles': ['San Jose', 'US'], 'Europe/London': ['London', 'GB'], 'Australia/Sydney': ['Sydney', 'AU'], 'Australia/Melbourne': ['Melbourne', 'AU'], 'Asia/Dubai': ['Dubai', 'AE'], 'Asia/Singapore': ['Singapore', 'SG'], 'America/Toronto': ['Toronto', 'CA'] };

  // ---------- state (only city, stars, activity and language are remembered) ----------
  const KEY = 'manchi-samayam';
  let saved = {}; try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { }
  const tz0 = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const S = {
    lang: saved.lang === 1 ? 1 : 0, act: Rules.ACTIVITIES.some(a => a.id === saved.act) ? saved.act : 'vehicle',
    city: saved.city && saved.city.tz ? saved.city : byName(...(START[tz0] || ['Hyderabad', 'IN'])),
    people: Array.isArray(saved.people) ? saved.people.filter(p => p.star >= 0 && p.star < 27) : [], dir: null, tab: 'today', date: null, find: null
  };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ lang: S.lang, act: S.act, city: S.city, people: S.people })); } catch (e) { } };
  const t = k => U[k][S.lang], w = (list, i) => list[i][S.lang], act = () => Rules.ACTIVITIES.find(a => a.id === S.act);
  const loc = () => S.lang ? 'te-IN' : 'en-GB';

  // ---------- formatting ----------
  const df = {};
  const fmt = (ms, o, k) => (df[k + S.lang + S.city.tz] || (df[k + S.lang + S.city.tz] = new Intl.DateTimeFormat(k === 'tm' ? 'en-US' : loc(), { timeZone: S.city.tz, ...o }))).format(new Date(ms));
  const time = ms => fmt(ms, { hour: 'numeric', minute: '2-digit', hour12: true }, 'tm').replace(/\u202f/g, ' ');
  const dayLong = d => new Intl.DateTimeFormat(loc(), { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(d + 'T12:00Z'));
  const range = (a, b) => { const x = time(a), y = time(b), m = x.slice(-2) === y.slice(-2); return (m ? x.slice(0, -3) : x) + ' – ' + y; };
  const timeOn = (ms, date) => time(ms) + (E.dateIn(ms, S.city.tz) !== date ? ` (${fmt(ms, { weekday: 'short' }, 'wd')})` : '');
  const rangeOn = (a, b, date) => E.dateIn(a, S.city.tz) === date && E.dateIn(b, S.city.tz) === date ? range(a, b) : timeOn(a, date) + ' – ' + timeOn(b, date);
  const tithiName = i => { const n = i === 29 ? 15 : i % 15; return n >= 14 ? w(W.tithis, n) : (i < 15 ? t('shukla') : t('krishna')) + ' ' + w(W.tithis, n); };
  const karName = k => w(W.karanas, k === 0 ? 10 : k >= 57 ? k - 50 : (k - 1) % 7);
  const cityName = c => c.here ? t('here') : [c.name, c.region && c.region !== c.name ? c.region : '', c.cc === 'GB' ? '' : c.cc].filter(Boolean).join(', ');

  // ---------- reasons ----------
  function reason(x) {
    const L = S.lang, who = S.people.length > 1 && x.who != null ? ` (${t('person')} ${x.who + 1}, ${w(W.stars, S.people[x.who].star)})` : '', q = (en, te) => (L ? te : en) + who;
    const ok = x.ok;
    switch (x.id) {
      case 'tithi': return ok ? q(`${tithiName(x.i)} is a suitable tithi`, `${tithiName(x.i)} అనుకూల తిథి`) : q(`${tithiName(x.i)} is not used for this`, `${tithiName(x.i)} ఈ పనికి పనికిరాదు`);
      case 'star': return ok ? q(`${w(W.stars, x.i)} nakshatram suits this work`, `${w(W.stars, x.i)} నక్షత్రం ఈ పనికి అనుకూలం`) : q(`${w(W.stars, x.i)} nakshatram does not suit this work`, `${w(W.stars, x.i)} నక్షత్రం ఈ పనికి అనుకూలం కాదు`);
      case 'vara': return ok ? q(`${w(W.varas, x.i)} is a suitable day`, `${w(W.varas, x.i)} అనుకూల వారం`) : q(`${w(W.varas, x.i)} is not used for this`, `${w(W.varas, x.i)} ఈ పనికి పనికిరాదు`);
      case 'masa': return ok ? q(`${w(W.masas, x.i)} is among the best months`, `${w(W.masas, x.i)} ఉత్తమ మాసం`) : q(`${w(W.masas, x.i)} masam is not used for this`, `${w(W.masas, x.i)} మాసం ఈ పనికి పనికిరాదు`);
      case 'masaOk': return q(`${w(W.masas, x.i)} is a middling month`, `${w(W.masas, x.i)} మధ్యమ మాసం`);
      case 'adhika': return q('Adhika masam', 'అధిక మాసం');
      case 'dhanur': return q('Dhanurmasam', 'ధనుర్మాసం');
      case 'guru': return q('Guru moudhyam (Jupiter too close to the sun)', 'గురు మౌఢ్యం');
      case 'shukra': return q('Shukra moudhyam (Venus too close to the sun)', 'శుక్ర మౌఢ్యం');
      case 'sankranti': return q('Sankramanam day', 'సంక్రమణ దినం');
      case 'eclipse': return q('An eclipse falls close to this (it may not be visible here)', 'గ్రహణం దగ్గరలో ఉంది (ఇక్కడ కనిపించకపోవచ్చు)');
      case 'noon': return q('This should be done before noon', 'ఇది మధ్యాహ్నం లోపు చేయాలి');
      case 'lagna': return ok ? q(`${w(W.rashis, x.i)} lagna suits this work`, `${w(W.rashis, x.i)} లగ్నం అనుకూలం`) : q(`${w(W.rashis, x.i)} lagna does not suit this work`, `${w(W.rashis, x.i)} లగ్నం అనుకూలం కాదు`);
      case 'moonLagna': return q(`Moon is in house ${x.h} from the lagna`, `లగ్నం నుండి చంద్రుడు ${x.h}వ స్థానంలో`);
      case 'gandanta': return q('Lagna sandhi (junction of two lagnas)', 'లగ్న గండాంతం');
      case 'panchaka': return q(`${W.panchaka[x.i][0]} panchakam`, `${W.panchaka[x.i][1]} పంచకం`);
      case 'shoola': return q(`Shoola towards the ${W.dirs[x.dir][0].toLowerCase()} on this day`, `ఈ రోజు ${W.dirs[x.dir][1]} దిశకు శూల`);
      case 'south': return q(`Travel south is avoided in ${w(W.stars, x.i)}`, `${w(W.stars, x.i)} నక్షత్రంలో దక్షిణ ప్రయాణం వద్దు`);
      case 'tara': return ok ? q(`${w(W.taras, x.i)} tara: good tarabalam`, `${w(W.taras, x.i)} తార: తారాబలం ఉంది`) : q(`${w(W.taras, x.i)} tara: no tarabalam`, `${w(W.taras, x.i)} తార: తారాబలం లేదు`);
      case 'chandra': return ok ? q(`Moon in house ${x.h} from the birth rashi: good chandrabalam`, `జన్మ రాశి నుండి చంద్రుడు ${x.h}వ ఇంట: చంద్రబలం ఉంది`) : q(`Moon in house ${x.h} from the birth rashi: weak chandrabalam`, `జన్మ రాశి నుండి చంద్రుడు ${x.h}వ ఇంట: చంద్రబలం తక్కువ`);
      case 'lagna8': return q('Lagna is 8th from the birth rashi', 'జన్మ రాశి నుండి అష్టమ లగ్నం');
      case 'yogaPart': return q(`Opening part of ${w(W.yogas, x.i)} yogam`, `${w(W.yogas, x.i)} యోగం మొదటి భాగం`);
      case 'yoga': return q(`${w(W.yogas, x.i)} yogam`, `${w(W.yogas, x.i)} యోగం`);
      default: return q(...W.avoid[x.id]);
    }
  }
  const reasons = x => `<ul class="why">${[...x.fail.map(r => ['no', reason(r)]), ...x.minor.map(r => ['so', reason(r)]), ...x.good.map(r => ['yes', reason({ ...r, ok: 1 })])].map(([c, s]) => `<li class="${c}">${esc(s)}</li>`).join('')}</ul>`;
  const grade = g => `<b class="g g${g}">${t('g' + g)}</b>`;

  // ---------- share ----------
  const wins = [];
  function actions(x, date) {
    const i = wins.push({ x, date }) - 1;
    const text = `${W.acts[S.act][S.lang]}: ${dayLong(date)}, ${range(x.s, x.e)} (${cityName(S.city)}). ${t('g' + x.grade)}.` + (location.protocol.startsWith('http') ? ' ' + location.href.split('#')[0] : '');
    return `<p class="acts"><button type="button" class="link" data-ics="${i}">${t('cal')}</button> <a href="https://wa.me/?text=${encodeURIComponent(text)}" target="_blank" rel="noopener">${t('wa')}</a></p>`;
  }
  function ics(i) {
    const { x } = wins[i], st = ms => new Date(ms).toISOString().replace(/[-:]|\.\d+/g, '');
    const b = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Manchi Samayam//EN', 'BEGIN:VEVENT', 'UID:' + x.s + '-' + S.act + '@manchi-samayam', 'DTSTAMP:' + st(Date.now()), 'DTSTART:' + st(x.s), 'DTEND:' + st(x.e), 'SUMMARY:' + W.acts[S.act][S.lang], 'LOCATION:' + cityName(S.city).replace(/,/g, '\\,'), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([b], { type: 'text/calendar' })); a.download = 'manchi-samayam.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e3);
  }

  // ---------- day view ----------
  let run = 0;
  const pause = () => new Promise(r => setTimeout(r));
  const today = () => E.dateIn(Date.now(), S.city.tz);
  const opt = (from, to) => ({ from, to, dir: act().travel ? S.dir : null });

  function strip(d, list, isToday) {
    const a = d.rise, b = Math.max(d.set, list.length ? list[list.length - 1].e : 0), pc = x => ((x - a) / (b - a) * 100).toFixed(2);
    let ticks = '';
    for (let h = 0; h < 24; h += 3) { const x = E.zoned(d.date, h * 60, S.city.tz); if (x > a + (b - a) * .02 && x < b - (b - a) * .04) ticks += `<i style="left:${pc(x)}%">${time(x).replace(':00', '')}</i>`; }
    const now = Date.now(), nowAt = isToday && now > a && now < b ? `<span class="now" style="left:${pc(now)}%"></span>` : '';
    return `<div class="strip" aria-hidden="true"><div class="bar">${list.filter(x => x.e > a).map(x => `<span class="s${x.grade}" style="left:${pc(Math.max(a, x.s))}%;width:${(pc(x.e) - pc(Math.max(a, x.s))).toFixed(2)}%" title="${range(x.s, x.e)}: ${t('g' + x.grade)}"></span>`).join('')}${nowAt}</div><div class="ticks">${ticks}</div>
      <div class="key">${[4, 3, 2, 1, 0].filter(g => list.some(x => x.grade === g)).map(g => `<span><i class="s${g}"></i>${t('g' + g)}</span>`).join('')}</div></div>`;
  }
  function almanac(d) {
    const limb = (l, name) => l.map((x, i) => esc(name(x.i)) + (x.e < d.next ? ` <small>${t('until')} ${timeOn(x.e, d.date)}</small>` : '')).join('<br>');
    const row = (k, v) => `<tr><th scope="row">${k}</th><td>${v}</td></tr>`;
    const groups = {}; for (const a of d.avoid) (groups[a.id] = groups[a.id] || []).push(rangeOn(a.s, a.e, d.date));
    const bh = d.karana.filter(k => E.isVishti(k.i)).map(k => rangeOn(Math.max(k.s, d.rise), Math.min(k.e, d.next), d.date)); if (bh.length) groups.bhadra = bh;
    return `<section class="alm"><h2>${t('panch')}</h2><table>
      ${row(t('sun'), time(d.rise) + ', ' + time(d.set))}
      ${row(t('year'), w(W.years, d.masa.samvatsara))}
      ${row(t('month'), (d.masa.adhika ? t('adhika') + ' ' : '') + w(W.masas, d.masa.i))}
      ${row(t('tithi'), limb(d.tithi, tithiName))}${row(t('star'), limb(d.nak, i => w(W.stars, i)))}
      ${row(t('yoga'), limb(d.yoga, i => w(W.yogas, i)))}${row(t('karana'), limb(d.karana, karName))}${row(t('moon'), limb(d.rashi, i => w(W.rashis, i)))}
      </table><h3 class="bad">${t('avoidT')}</h3><table>${Object.keys(groups).map(k => row(W.avoid[k][S.lang], groups[k].join('<br>'))).join('')}</table>
      <h3 class="ok">${t('goodT')}</h3><table>${d.amrita.length ? row(t('amrita'), d.amrita.map(a => rangeOn(a.s, a.e, d.date)).join('<br>')) : ''}${d.abhijit ? row(t('abhijit'), range(d.abhijit.s, d.abhijit.e)) : ''}</table></section>`;
  }
  async function showDay(date, isToday) {
    const id = ++run, out = $('#out'), A = act(); wins.length = 0;
    const d = E.day(date, S.city);
    if (!d) { out.innerHTML = `<p class="msg">${t('noSun')}</p>`; return; }
    const list = E.plan(date, S.city, A, S.people, opt(null, 21 * 60)), good = E.windows(list, isToday ? Date.now() : 0), best = good[0];
    let nowHtml = '';
    if (isToday) {
      const now = Date.now(), cur = (E.plan(date, S.city, A, S.people, opt(0, 1440)) || []).find(x => now >= x.s && now < x.e);
      if (cur) { const r = cur.block[0] || cur.fail[0] || cur.minor[0]; nowHtml = `<p class="nowline g${cur.grade}"><span>${t('now')}, ${time(now)}</span> ${grade(cur.grade)}${r ? ` <span>${esc(reason(r))}</span>` : ''}</p>`; }
    }
    const pass = best && best.grade > 1;
    let v = pass ? `<h2>${t(isToday ? 'bestToday' : 'bestDay')}</h2><p class="big">${range(best.s, best.e)}</p>${grade(best.grade)}${reasons(best)}${actions(best, date)}`
      : `<h2 class="nope">${t(isToday ? 'noneToday' : 'none')}</h2>${best ? `<p class="must">${t('ifMust')}: <strong>${range(best.s, best.e)}</strong></p>${reasons(best)}` : ''}`;
    if (!pass || isToday) v += `<div id="next" class="next" aria-live="polite">${t('seek')}</div>`;
    const usable = good.filter(x => x.grade > 1).sort((a, b) => a.s - b.s);
    out.innerHTML = `<p class="date">${dayLong(date)} <span>${esc(cityName(S.city))}</span></p>${nowHtml}<div class="cols"><section class="verdict">${v}
      ${strip(d, list, isToday)}${usable.length > 1 ? `<h3>${t('allDay')}</h3><ul class="wins">${usable.map(x => `<li><span>${range(x.s, x.e)}</span> ${grade(x.grade)}</li>`).join('')}</ul>` : ''}
      ${S.people.length ? '' : `<p class="hint">${t('noStar')} <button type="button" class="link" data-open>${t('addStar')}</button></p>`}</section>${almanac(d)}</div>`;
    if (!pass || isToday) {
      for (let i = 1; i <= 183; i++) {
        const dt = E.addDays(date, i), g = E.windows(E.plan(dt, S.city, A, S.people, opt(null, 21 * 60)) || [])[0];
        if (id !== run) return;
        if (g && g.grade > 2 || g && g.grade === 2 && i > 0) { $('#next').innerHTML = `${t('nextGood')}: <button type="button" class="link" data-date="${dt}">${dayLong(dt)}</button>, ${range(g.s, g.e)} ${grade(g.grade)}`; return; }
        if (i % 5 === 0) { await pause(); if (id !== run) return; }
      }
      $('#next').textContent = t('noNext');
    }
  }

  // ---------- find view ----------
  const hours = [[null, 'sunrise'], ...[4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20].map(h => [h * 60])];
  const hh = m => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', hour: 'numeric' }).format(new Date(m * MIN)).replace(/\u202f/g, ' ');
  function findForm() {
    const f = S.find || (S.find = { a: today(), b: E.addDays(today(), 90), days: 'any', from: null, to: 1260 });
    return `<form id="ff" class="sub"><label>${t('from')}<input type="date" name="a" value="${f.a}" required></label><label>${t('to')}<input type="date" name="b" value="${f.b}" required></label>
      <label>${t('days')}<select name="days">${[['any', 'anyDay'], ['we', 'weekend'], ['wd', 'weekdays']].map(([v, k]) => `<option value="${v}"${f.days === v ? ' selected' : ''}>${t(k)}</option>`).join('')}</select></label>
      <label>${t('earliest')}<select name="from">${hours.map(([m]) => `<option value="${m ?? ''}"${f.from === m ? ' selected' : ''}>${m == null ? t('sunrise') : hh(m)}</option>`).join('')}</select></label>
      <label>${t('latest')}<select name="to">${[9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24].map(h => `<option value="${h * 60}"${f.to === h * 60 ? ' selected' : ''}>${hh(h * 60)}</option>`).join('')}</select></label>
      <button class="go">${t('search')}</button></form>`;
  }
  async function search() {
    const id = ++run, f = S.find, out = $('#out'), A = act(); wins.length = 0;
    const n = (Date.parse(f.b) - Date.parse(f.a)) / E.DAY;
    if (!(n >= 0 && n <= 366)) { out.innerHTML = `<p class="msg">${t('badRange')}</p>`; return; }
    const res = [], now = Date.now();
    out.innerHTML = `<p class="msg" id="prog" aria-live="polite"></p>`;
    for (let i = 0; i <= n; i++) {
      const dt = E.addDays(f.a, i), wd = E.weekday(dt);
      if (f.days === 'any' || (f.days === 'we') === (wd === 0 || wd === 6)) { const g = E.windows(E.plan(dt, S.city, A, S.people, opt(f.from, f.to)) || [], now)[0]; if (g) res.push({ dt, g }); }
      if (i % 6 === 0) { $('#prog').textContent = t('searching') + ' ' + dayLong(dt); await pause(); if (id !== run) return; }
    }
    const rank = (x, y) => y.g.grade - x.g.grade || (x.g.grade === 1 ? x.g.fail.length - y.g.fail.length : 0) || x.g.minor.length - y.g.minor.length || (y.g.s < y.g.d.set) - (x.g.s < x.g.d.set) || (x.dt < y.dt ? -1 : 1);
    const ok = res.filter(x => x.g.grade > 1).sort(rank), near = res.filter(x => x.g.grade === 1).sort(rank).slice(0, 3);
    const li = ({ dt, g }) => `<li><div class="rd"><strong>${dayLong(dt)}</strong><span class="rt">${range(g.s, g.e)}</span>${grade(g.grade)}</div><details><summary>${t('why')}</summary>${reasons(g)}</details><p class="acts"><button type="button" class="link" data-date="${dt}">${t('open')}</button></p>${actions(g, dt)}</li>`;
    let shown = 5;
    const draw = () => { out.innerHTML = ok.length ? `<h2>${t('results')} <small>${esc(cityName(S.city))}</small></h2><ol class="res">${ok.slice(0, shown).map(li).join('')}</ol>${ok.length > shown ? `<button type="button" class="go" id="more">${t('more')} (${ok.length - shown})</button>` : ''}`
      : `<h2 class="nope">${t('noRes')}</h2><p>${t('widen')}</p>${near.length ? `<p>${t('nearest')}</p><ol class="res">${near.map(li).join('')}</ol>` : ''}`;
      if ($('#more')) $('#more').onclick = () => { shown += 10; wins.length = 0; draw(); }; };
    draw();
  }

  // ---------- city picker ----------
  function cityPicker(input, box, onPick) {
    let hits = [], cur = -1;
    const close = () => { box.hidden = true; input.setAttribute('aria-expanded', 'false'); cur = -1; };
    const draw = () => {
      const q = plain(input.value.trim()).split(',')[0];
      hits = q ? [...CITIES.filter(c => c.key.startsWith(q)), ...CITIES.filter(c => !c.key.startsWith(q) && c.key.includes(q))].slice(0, 7) : [];
      box.innerHTML = hits.length ? hits.map((c, i) => `<li role="option" id="${box.id}${i}" data-i="${i}" aria-selected="${i === cur}">${esc(cityName(c))}</li>`).join('') : q ? `<li class="none">${t('noCity')}</li>` : '';
      box.hidden = !q; input.setAttribute('aria-expanded', String(!!q));
      if (cur >= 0) input.setAttribute('aria-activedescendant', box.id + cur); else input.removeAttribute('aria-activedescendant');
    };
    const pick = i => { if (hits[i]) { onPick(hits[i]); close(); } };
    input.addEventListener('focus', () => input.select());
    input.addEventListener('input', () => { cur = -1; draw(); });
    input.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (hits.length) { cur = (cur + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length; draw(); } }
      else if (e.key === 'Enter') { e.preventDefault(); if (!box.hidden) pick(cur < 0 ? 0 : cur); } else if (e.key === 'Escape' && !box.hidden) { e.preventDefault(); close(); onPick(null); }
    });
    box.addEventListener('pointerdown', e => { const l = e.target.closest('[data-i]'); if (l) { e.preventDefault(); pick(+l.dataset.i); input.blur(); } });
    input.addEventListener('blur', () => { close(); onPick(null); });
  }

  // ---------- star dialog ----------
  let bcity = null, blank = false;
  function drawPeople() {
    const P = S.people.length && !blank ? S.people : [...S.people, { star: -1, pada: null }];
    $('#people').innerHTML = P.map((p, i) => `<fieldset data-p="${i}"><legend>${t('person')} ${i + 1}</legend><label>${t('who')}<select data-f="star"><option value="-1">${t('choose')}</option>${W.stars.map((s, k) => `<option value="${k}"${p.star === k ? ' selected' : ''}>${s[S.lang]}</option>`).join('')}</select></label>
      <label>${t('padam')}<select data-f="pada"><option value="">${t('unsure')}</option>${[0, 1, 2, 3].map(k => `<option value="${k}"${p.pada === k ? ' selected' : ''}>${k + 1}</option>`).join('')}</select></label>
      ${p.star >= 0 ? `<button type="button" class="link" data-rem="${i}">${t('rem')}</button>` : ''}</fieldset>`).join('') + (S.people.length && !blank && S.people.length < 4 ? `<button type="button" class="link" data-add>${t('addP')}</button>` : '');
  }
  function addPerson(star, pada) { blank = false; S.people.push({ star, pada }); S.people = S.people.slice(-4); changed(false); drawPeople(); }
  function calcBirth() {
    const d = $('#bd').value, un = $('#bu').checked, tm = $('#bt').value, r = $('#bres');
    if (!d || !bcity || (!un && !tm)) { r.innerHTML = `<p class="msg">${t('fill')}</p>`; return; }
    const [h, m] = (tm || '0:0').split(':').map(Number), b = E.birth(d, un ? null : h * 60 + m, bcity);
    const time2 = ms => new Intl.DateTimeFormat('en-US', { timeZone: bcity.tz, hour: 'numeric', minute: '2-digit' }).format(new Date(ms));
    if (b.options) { r.innerHTML = `<p>${b.options.length > 1 ? t('twoStars') : ''}</p>` + b.options.map(o => `<p><strong>${w(W.stars, o.star)}</strong> <small>${time2(o.s)} – ${time2(o.e)}</small> <button type="button" class="link" data-use="${o.star}">${t('use')}</button></p>`).join(''); return; }
    const L = W.letters[b.star][S.lang].split(' ');
    const other = b.edge == null ? '' : `<p class="msg">${S.lang ? `పుట్టిన సమయం నక్షత్రం మారే సమయానికి చాలా దగ్గర. కొన్ని నిమిషాల తేడా ఉంటే ${W.stars[b.edge][1]} కావచ్చు.` : `This is within 45 minutes of a star change. If the time is slightly off, or the family follows the older method, the star could be ${W.stars[b.edge][0]}.`}</p>`;
    r.innerHTML = `<table><tr><th scope="row">${t('star')}</th><td><strong>${w(W.stars, b.star)}</strong>, ${t('padam')} ${b.pada + 1}</td></tr><tr><th scope="row">${t('rashi')}</th><td>${w(W.rashis, b.rashi)}</td></tr><tr><th scope="row">${t('lagna')}</th><td>${w(W.rashis, b.lagna)}</td></tr>
      <tr><th scope="row">${t('letters')}</th><td>${L.map((x, i) => i === b.pada ? `<strong>${x}</strong>` : x).join(', ')}</td></tr></table>${other}<button type="button" class="go" data-use="${b.star}" data-pada="${b.pada}">${t('use')}</button>`;
  }

  // ---------- page ----------
  const starLabel = () => S.people.length ? S.people.map(p => w(W.stars, p.star) + (p.pada == null ? '' : ' ' + (p.pada + 1))).join(', ') : t('addStar');
  function rulesHtml() {
    const n = (l, a) => a.map(i => w(l, i)).join(', '), R = (k, v) => `<tr><th scope="row">${k}</th><td>${v}</td></tr>`;
    return Rules.ACTIVITIES.map(a => `<details><summary>${W.acts[a.id][S.lang]}</summary><table>${R(t('star'), n(W.stars, a.stars))}${R(t('days'), n(W.varas, a.days) + (a.nightDays ? ` (${n(W.varas, a.nightDays)}: ${S.lang ? 'రాత్రి మాత్రమే' : 'night only'})` : ''))}
      ${R(t('tithi'), (a.tithis || [...Array(30).keys()].filter(x => !Rules.BAD_TITHI.includes(x))).map(tithiName).join(', '))}${a.months ? R(t('month'), n(W.masas, [...a.months.best, ...a.months.ok])) : ''}${a.lagnas ? R(t('lagna'), n(W.rashis, a.lagnas)) : ''}</table></details>`).join('');
  }
  function drawShell() {
    document.documentElement.lang = S.lang ? 'te' : 'en'; document.title = `${t('name')}: ${S.lang ? 'తెలుగు పంచాంగం' : 'Telugu panchangam'}`;
    document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t); });
    $('#lang').textContent = t('other'); $('#lang').lang = S.lang ? 'en' : 'te';
    $('#act').innerHTML = Rules.ACTIVITIES.map(a => `<option value="${a.id}"${a.id === S.act ? ' selected' : ''}>${W.acts[a.id][S.lang]}</option>`).join('');
    $('#dir').innerHTML = `<option value="">${t('anyDir')}</option>` + W.dirs.map((d, i) => `<option value="${i}"${S.dir === i ? ' selected' : ''}>${d[S.lang]}</option>`).join('');
    $('#city').placeholder = $('#bp').placeholder = t('cityHint');
    document.querySelectorAll('.how').forEach((e, i) => { e.hidden = i !== S.lang; }); $('#rules').innerHTML = rulesHtml();
  }
  function changed(shell) {
    save(); if (shell) drawShell();
    $('#dirBox').hidden = !act().travel; $('#city').value = cityName(S.city); $('#star').textContent = starLabel();
    document.querySelectorAll('[role=tab]').forEach(b => { const on = b.dataset.tab === S.tab; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
    const c = $('#ctl');
    if (S.tab === 'today') { c.innerHTML = ''; showDay(today(), true); }
    else if (S.tab === 'day') {
      S.date = S.date || today();
      c.innerHTML = `<div class="sub"><button type="button" class="step" data-step="-1" aria-label="${t('prev')}">‹</button><label>${t('day')}<input type="date" id="dd" value="${S.date}"></label><button type="button" class="step" data-step="1" aria-label="${t('next')}">›</button></div>`;
      showDay(S.date, S.date === today());
    } else { c.innerHTML = findForm(); search(); }
  }
  const goDate = d => { S.tab = 'day'; S.date = d; changed(); $('#tabs').scrollIntoView({ block: 'start' }); };

  $('#lang').onclick = () => { S.lang = 1 - S.lang; changed(true); };
  $('#act').onchange = e => { S.act = e.target.value; changed(); };
  $('#dir').onchange = e => { S.dir = e.target.value === '' ? null : +e.target.value; changed(); };
  $('#star').onclick = () => { blank = false; drawPeople(); $('#dlg').showModal(); };
  cityPicker($('#city'), $('#cities'), c => { if (c) { const { key, ...rest } = c; S.city = rest; S.find = null; S.date = null; changed(); } else $('#city').value = cityName(S.city); });
  cityPicker($('#bp'), $('#bplaces'), c => { if (c) bcity = c; $('#bp').value = bcity ? cityName(bcity) : ''; });
  $('#locate').onclick = () => {
    const no = () => { $('#locmsg').textContent = t('noLoc'); };
    if (!navigator.geolocation) return no();
    navigator.geolocation.getCurrentPosition(p => { $('#locmsg').textContent = ''; S.city = { here: 1, name: '', lat: +p.coords.latitude.toFixed(2), lon: +p.coords.longitude.toFixed(2), tz: tz0 }; S.find = null; S.date = null; changed(); }, no, { timeout: 1e4 });
  };
  $('#tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) { S.tab = b.dataset.tab; changed(); } });
  $('#tabs').addEventListener('keydown', e => { const k = ['today', 'day', 'find'], i = k.indexOf(S.tab), n = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? 2 : 0; if (n) { S.tab = k[(i + n) % 3]; changed(); $('[aria-selected=true]').focus(); } });
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const s = b.dataset;
    if (s.ics) ics(+s.ics); else if (s.date) goDate(s.date); else if (s.step) { S.date = E.addDays(S.date, +s.step); changed(); $(`[data-step="${s.step}"]`).focus(); }
    else if ('open' in s) $('#star').click(); else if (s.rem) { S.people.splice(+s.rem, 1); changed(); drawPeople(); } else if ('add' in s) { blank = true; drawPeople(); $('#people fieldset:last-of-type select').focus(); }
    else if (s.use) { addPerson(+s.use, s.pada == null ? null : +s.pada); $('#bres').innerHTML = ''; $('#birth').open = false; }
  });
  $('#ctl').addEventListener('change', e => { if (e.target.id === 'dd' && e.target.value) { S.date = e.target.value; changed(); } });
  $('#ctl').addEventListener('submit', e => { e.preventDefault(); const f = new FormData(e.target); S.find = { a: f.get('a'), b: f.get('b'), days: f.get('days'), from: f.get('from') === '' ? null : +f.get('from'), to: +f.get('to') }; search(); });
  $('#people').addEventListener('change', e => {
    const i = +e.target.closest('fieldset').dataset.p, box = e.target.closest('fieldset'), star = +box.querySelector('[data-f=star]').value, pd = box.querySelector('[data-f=pada]').value;
    if (star < 0) S.people.splice(i, 1); else { S.people[i] = { star, pada: pd === '' ? null : +pd }; blank = false; }
    const f = e.target.dataset.f; changed(); drawPeople(); const again = $(`fieldset[data-p="${i}"] [data-f=${f}]`); if (again) again.focus();
  });
  $('#bcalc').onclick = calcBirth; $('#bu').onchange = e => { $('#bt').disabled = e.target.checked; };
  $('#dlg').addEventListener('click', e => { if (e.target === $('#dlg')) $('#dlg').close(); });
  setInterval(() => { if (S.tab === 'today' && !document.hidden && !$('#dlg').open && !$('#out').contains(document.activeElement)) changed(); }, 5 * MIN);
  changed(true);
})();
