// Page frame, address (#today, #day/2027-01-02, #find/apply, #calendar/2027-01, #year/2027, #star, #jathakam) and events
E.setRegion(Site.region);
const TABS = { today: 'today', day: 'today', find: 'find', calendar: 'calendar', month: 'calendar', year: 'calendar', star: 'star', jathakam: 'jathakam' };
function route() {
  const [path, query] = location.hash.slice(1).split('?'), [v, arg = ''] = path.split('/'), q = new URLSearchParams(query || '');
  return { view: v in TABS ? v : 'today', arg, q };
}
/** A shared link can carry its own city; it applies to this visit without replacing the saved one. */
function readShared() { const [a, o] = (route().q.get('at') || '').split(',').map(Number), c = a && CITIES.find(x => x.lat === a && x.lon === o); if (c && !(S.city.lat === a && S.city.lon === o)) { S.city = c; S.guest = true; } }
function frame() {
  const tab = TABS[route().view]; E.setMethod(S.method);
  document.documentElement.lang = S.lang ? Site.lang : 'en'; document.title = `${t('name')}: ${Site.title[S.lang]}`;
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t); }); $('#lang').textContent = t('other'); $('#lang').lang = S.lang ? 'en' : Site.lang; $('#nav').setAttribute('aria-label', t('nav'));
  $('#cityBtn').innerHTML = `${icon('pin')}<span>${esc(cityShort(S.city))}</span>`; $('#cityBtn').setAttribute('aria-label', `${t('where')} ${cityName(S.city)}`); $('#guest').hidden = !S.guest;
  document.querySelectorAll('#nav a').forEach(a => { if (a.dataset.tab === tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  document.querySelectorAll('.how').forEach((e, i) => { e.hidden = i !== S.lang; }); $('#rules').innerHTML = rulesHtml(); $('#basis').innerHTML = basisHtml();
}
function render() {
  $('#out').style.minHeight = ''; frame(); const { view, arg, q } = route(), okDay = /^\d{4}-\d\d-\d\d$/.test(arg) && !isNaN(Date.parse(arg));
  if (view === 'find') showFind(arg); else if (view === 'calendar' || view === 'month') showMonth(/^\d{4}-(0[1-9]|1[0-2])$/.test(arg) ? arg : today().slice(0, 7));
  else if (view === 'year') showYear(/^(19|20|21)\d\d$/.test(arg) ? +arg : +today().slice(0, 4)); else if (view === 'star') showStar(); else if (view === 'jathakam') showJathakam();
  else showDay(view === 'day' && okDay ? arg : today(), isAct(q.get('act')) ? q.get('act') : null);
  const on = $('.who [aria-pressed=true]'); if (on) on.parentElement.scrollLeft = on.offsetLeft - 48;      // a chosen name far along the row stays in view
}
const hadSettings = (() => { try { return !!localStorage.getItem(KEY); } catch (e) { return false; } })();
/** Call after the user changes a setting. Someone new who arrived by a shared link starts keeping their own settings here. */
const update = () => { if (!hadSettings) S.guest = false; save(); render(); };
function rulesHtml() {
  const n = (l, a) => a.map(i => w(l, i)).join(', ');
  return Rules.ACTIVITIES.filter(a => !a.light || a.id === 'other').map(a => `<details><summary>${a.light ? t('general') : actName(a.id)}</summary>${table([row(t('star'), n(W.stars, a.stars)), row(t('days'), n(W.varas, a.days) + (a.nightDays ? ` (${n(W.varas, a.nightDays)}: ${say('nightOnly')})` : '')),
    row(t('tithi'), (a.tithis || [...Array(30).keys()].filter(x => !Rules.BAD_TITHI.includes(x))).map(tithiName).join(', ')), a.months && row(t('month'), n(W.masas, [...a.months.best, ...a.months.ok])), a.lagnas && row(t('lagna'), n(W.rashis, a.lagnas))])}</details>`).join('');
}

/** Saves a language or method change, even while a shared link is showing another city. */
const keep = () => { if (S.guest) { const g = S.city; S.city = load().city; S.guest = false; save(); S.city = g; S.guest = true; render(); } else update(); };
/** Recalculates the page by the other method and keeps the reader where they are, at the bottom of the page. */
function setMethod(m) {
  if (m === S.method) return; const out = $('#out'), h = out.offsetHeight, y = $('#basis').getBoundingClientRect().top;
  S.method = m; keep(); $('#basis details').open = true; out.style.minHeight = h + 'px'; scrollBy(0, $('#basis').getBoundingClientRect().top - y); $(`#basis [data-method=${m}]`).focus({ preventScroll: true });
}
$('#lang').onclick = () => { S.lang = 1 - S.lang; keep(); };
$('#cityBtn').onclick = openCity;
$('#mine').onclick = () => { Object.assign(S, load(), { guest: false, find: null, lang: S.lang }); if (location.hash === '#today') render(); else location.hash = '#today'; };
$('#out').addEventListener('change', e => { if (e.target.id === 'dd' && e.target.value) location.hash = '#day/' + e.target.value; });
document.addEventListener('click', e => { const b = e.target.closest('[data-ics],[data-city-open],[data-method]'); if (!b) return; if (b.dataset.method) setMethod(b.dataset.method); else if (b.dataset.ics) ics(+b.dataset.ics); else openCity(); });
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));
addEventListener('hashchange', () => { readShared(); S.how = S.edit = null; render(); if (route().arg === 'add') $('#addh').scrollIntoView(); else scrollTo(0, 0); });
// keep the main page current without disturbing someone who is reading an opened section
const refresh = () => { if (route().view === 'today' && !document.hidden && !$('dialog[open]') && !$('#out details[open], #basis details[open]') && (!$('#out').contains(document.activeElement) || document.activeElement.closest('.who'))) render(); };
setInterval(refresh, 5 * MIN); document.addEventListener('visibilitychange', refresh);

// Home-screen app and offline use, only on the published site
if (location.protocol.startsWith('http') && isSecureContext && 'serviceWorker' in navigator) {
  const l = document.createElement('link'); l.rel = 'manifest'; l.href = 'manifest.webmanifest'; document.head.append(l);
  navigator.serviceWorker.register('sw.js').catch(() => { });
}
readShared(); render(); autoLocate();
