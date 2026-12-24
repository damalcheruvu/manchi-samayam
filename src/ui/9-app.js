// Page frame, address (#today, #day/2027-01-02, #find, #month/2027-01, #star) and events
const TABS = { today: 'today', day: 'today', find: 'find', month: 'month', star: 'star' };
function route() {
  const [path, query] = location.hash.slice(1).split('?'), [v, arg = ''] = path.split('/');
  return { view: v in TABS ? v : 'today', arg, query };
}
/** A shared link carries its own activity and city; they apply to this visit without replacing saved ones. */
function readShared(q) {
  if (!q) return; const p = new URLSearchParams(q), [a, o] = (p.get('at') || '').split(',').map(Number), c = CITIES.find(x => x.lat === a && x.lon === o);
  if (isAct(p.get('act'))) { S.act = p.get('act'); S.guest = true; } if (c) { S.city = c; S.guest = true; }
}
function render() {
  const { view, arg } = route(), tab = TABS[view], star = S.people.length ? S.people.map(p => p.name || w(W.stars, p.star) + (p.pada == null ? '' : ' ' + (p.pada + 1))).join(', ') : t('addStar');
  document.documentElement.lang = S.lang ? 'te' : 'en'; document.title = `${t('name')}: ${S.lang ? 'తెలుగు పంచాంగం' : 'Telugu panchangam'}`; document.body.dataset.view = tab;
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t); }); $('#lang').textContent = t('other'); $('#lang').lang = S.lang ? 'en' : 'te'; $('#nav').setAttribute('aria-label', t('nav'));
  $('#act').innerHTML = Rules.ACTIVITIES.map(a => `<option value="${a.id}"${a.id === S.act ? ' selected' : ''}>${W.acts[a.id][S.lang]}</option>`).join('');
  $('#dirBox').hidden = !act().travel; $('#dir').innerHTML = `<option value="">${t('anyDir')}</option>` + W.dirs.map((d, i) => `<option value="${i}"${S.dir === i ? ' selected' : ''}>${d[S.lang]}</option>`).join('');
  $('#cityBtn').innerHTML = `${icon('pin')}<span>${esc(cityShort(S.city))}</span>`; $('#cityBtn').setAttribute('aria-label', `${t('where')} ${cityName(S.city)}`);
  $('#starBtn').innerHTML = `${icon('star')}<span>${esc(star)}</span>`; $('#starBtn').setAttribute('aria-label', `${t('who')}: ${star}`); $('#guest').hidden = !S.guest;
  document.querySelectorAll('#nav a').forEach(a => { if (a.dataset.tab === tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  document.querySelectorAll('.how').forEach((e, i) => { e.hidden = i !== S.lang; }); $('#rules').innerHTML = rulesHtml();
  if (view === 'find') showFind(); else if (view === 'month') showMonth(/^\d{4}-(0[1-9]|1[0-2])$/.test(arg) ? arg : today().slice(0, 7)); else if (view === 'star') showStar();
  else showDay(view === 'day' && /^\d{4}-\d\d-\d\d$/.test(arg) && !isNaN(Date.parse(arg)) ? arg : today());
}
const hadSettings = (() => { try { return !!localStorage.getItem(KEY); } catch (e) { return false; } })();
/** Call after the user changes a setting. Someone new who arrived by a shared link starts keeping their own settings here. */
const update = (draw = true) => { if (!hadSettings) S.guest = false; save(); if (draw) render(); };
function rulesHtml() {
  const n = (l, a) => a.map(i => w(l, i)).join(', ');
  return Rules.ACTIVITIES.map(a => `<details><summary>${W.acts[a.id][S.lang]}</summary><table>${row(t('star'), n(W.stars, a.stars))}${row(t('days'), n(W.varas, a.days) + (a.nightDays ? ` (${n(W.varas, a.nightDays)}: ${S.lang ? 'రాత్రి మాత్రమే' : 'night only'})` : ''))}
    ${row(t('tithi'), (a.tithis || [...Array(30).keys()].filter(x => !Rules.BAD_TITHI.includes(x))).map(tithiName).join(', '))}${a.months ? row(t('month'), n(W.masas, [...a.months.best, ...a.months.ok])) : ''}${a.lagnas ? row(t('lagna'), n(W.rashis, a.lagnas)) : ''}</table></details>`).join('');
}

$('#lang').onclick = () => { S.lang = 1 - S.lang; update(); };
$('#act').onchange = e => { S.act = e.target.value; update(); };
$('#dir').onchange = e => { S.dir = e.target.value === '' ? null : +e.target.value; update(); };
$('#cityBtn').onclick = openCity; $('#starBtn').onclick = openStar;
$('#mine').onclick = () => { Object.assign(S, load(), { guest: false, find: null }); location.hash = '#today'; render(); };
$('#out').addEventListener('change', e => { if (e.target.id === 'dd' && e.target.value) location.hash = '#day/' + e.target.value; });
document.addEventListener('click', e => { const b = e.target.closest('[data-ics],[data-star],[data-close]'); if (!b) return; if (b.dataset.ics) ics(+b.dataset.ics); else if ('star' in b.dataset) openStar(); else document.querySelectorAll('dialog[open]').forEach(d => d.close()); });
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));
addEventListener('hashchange', () => { readShared(route().query); render(); scrollTo(0, 0); });
setInterval(() => { if (route().view === 'today' && !document.hidden && !$('dialog[open]') && !$('#out').contains(document.activeElement)) render(); }, 5 * MIN);
document.addEventListener('visibilitychange', () => { if (!document.hidden && route().view === 'today' && !$('dialog[open]')) render(); });

// Home-screen app and offline use, only on the published site
if (location.protocol.startsWith('http') && isSecureContext && 'serviceWorker' in navigator) {
  const l = document.createElement('link'); l.rel = 'manifest'; l.href = 'manifest.webmanifest'; document.head.append(l);
  navigator.serviceWorker.register('sw.js').catch(() => { });
}
readShared(route().query); render();
