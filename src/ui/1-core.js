// State, saved settings and small helpers. All files in src/ui/ share one scope, joined in name order by build.js.
const E = Engine, Site = SITE, MIN = E.MIN, $ = s => document.querySelector(s), U = W.ui;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CITIES = CITY_ROWS.split('\n').map(r => { const [n, g, c, a, o, z] = r.split('|'); return { name: n, region: CITY_REGIONS[g], cc: c, lat: +a, lon: +o, tz: CITY_ZONES[z] }; });
const byName = (n, cc) => CITIES.find(c => c.name === n && c.cc === cc);
const START = Site.start, POPULAR = Site.popular;

const KEY = Site.key, deviceTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
const isAct = id => Rules.ACTIVITIES.some(a => a.id === id), actOf = id => Rules.ACTIVITIES.find(a => a.id === id);
// The first city: a well-known one for the time zone, else the first listed city in that zone, else the edition's own
const guessCity = () => byName(...(START[deviceTz] || Site.home)) && START[deviceTz] ? byName(...START[deviceTz]) : CITIES.find(c => c.tz === deviceTz && !/Kolkata|Calcutta/.test(deviceTz)) || byName(...Site.home);
const MOST = 12;                                    // people one browser keeps; more would not fit a row of names on a phone
const okTz = z => { try { return !!Intl.DateTimeFormat('en', { timeZone: String(z) }); } catch (e) { return false; } };
const okBirth = b => !!b && /^\d{4}-\d\d-\d\d$/.test(b.date) && !isNaN(Date.parse(b.date)) && Number.isInteger(b.min) && b.min >= 0 && b.min < 1440 && !!b.city && Number.isFinite(b.city.lat) && Number.isFinite(b.city.lon) && !!b.city.tz && okTz(b.city.tz);
const birthOf = ({ date, min, city: c }) => ({ date, min, city: { name: String(c.name || ''), region: String(c.region || ''), cc: String(c.cc || ''), lat: c.lat, lon: c.lon, tz: c.tz } });
/** One saved person, checked: a star, and if known a padam, a name and birth details. Anything unusable gives null. */
const person = p => p && Number.isInteger(p.star) && p.star >= 0 && p.star < 27 ? { star: p.star, pada: [0, 1, 2, 3].includes(p.pada) ? p.pada : null, name: String(p.name || '').trim().slice(0, 30), birth: okBirth(p.birth) ? birthOf(p.birth) : null } : null;
const sameName = (a, b) => a.toLowerCase() === b.toLowerCase();
/** Until version 8, stars and birth details were two lists. This joins each birth to its person: by name, else by star, else as a new person. */
function join(people, births, method) {
  const old = births.filter(okBirth), only = people.length === 1 && old.length === 1;
  for (const b of old) {
    const name = String(b.name || '').trim().slice(0, 30), free = people.filter(x => !x.birth), clash = x => x.name && name && !sameName(x.name, name);
    let p = name && free.find(x => sameName(x.name, name)) || only && free.find(x => !clash(x));
    if (!p) { const c = E.using(method, () => E.birth(b.date, b.min, b.city)); p = free.find(x => x.star === c.star && (x.pada == null || x.pada === c.pada) && !clash(x)); if (!p) people.push(p = { star: c.star, pada: c.pada, name, birth: null }); }
    p.name = p.name || name; p.birth = birthOf(b);
  }
  return people;
}
/** The old address sends visitors here with their saved settings in the link. They are kept only if they really came from there and nobody is saved here yet. */
(() => {
  const m = location.hash.match(/^#moved=([^&]*)&to=(.*)$/); if (!m) return;
  try { const v = decodeURIComponent(m[1]); if (v && Site.was && document.referrer.startsWith(new URL(Site.was).origin + '/') && JSON.parse(v) && !((JSON.parse(localStorage.getItem(KEY)) || {}).people || []).length) localStorage.setItem(KEY, v); } catch (e) { }
  let to = ''; try { to = decodeURIComponent(m[2]); } catch (e) { }
  history.replaceState(null, '', location.pathname + location.search + (to[0] === '#' ? to : '#today'));      // birth details must not stay in the address
})();
function load() {
  let v = {}; try { v = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { }
  const saved = v.city && v.city.tz, method = v.method === 'drik' ? 'drik' : 'surya', people = join((Array.isArray(v.people) ? v.people : []).map(person).filter(Boolean), Array.isArray(v.births) ? v.births : [], method);
  return {
    lang: v.lang === 1 ? 1 : 0, act: isAct(v.act) ? v.act : 'apply', city: saved ? v.city : guessCity(),
    from: saved ? (v.city.here ? 'gps' : v.from || 'chosen') : 'guess',      // how the city was set: gps, chosen or guess
    method,                                                                   // traditional unless the user picked modern
    asked: !!v.asked,                                                         // the browser has already asked for the location once
    people, sel: Number.isInteger(v.sel) && v.sel >= -1 && v.sel < people.length ? v.sel : people.length ? 0 : -1   // sel: whose times to show; -1 is general times
  };
}
/** What was chosen in Find a good time lasts until this tab is closed. Choices not made by the visitor follow the activity instead. */
function loadFind() {
  try { const f = JSON.parse(sessionStorage.getItem(KEY + '-find')), d = x => /^\d{4}-\d\d-\d\d$/.test(x); return f && f.set && ['0', '7', '14', '30', '90', '180', 'pick'].includes(f.span) && d(f.a) && d(f.b) && ['any', 'we', 'wd'].includes(f.days) && (f.from === null || Number.isInteger(f.from)) && Number.isInteger(f.to) ? f : null; } catch (e) { return null; }
}
const saveFind = () => { try { sessionStorage.setItem(KEY + '-find', JSON.stringify(S.find)); } catch (e) { } }, resetFind = () => { if (S.find && !S.find.set) S.find = null; };
const S = { ...load(), dir: null, find: loadFind(), guest: false, chart: null, how: null, edit: null };
/** Keeps settings in this browser. A city that came from a shared link is not kept. */
function save() { if (S.guest) return; try { localStorage.setItem(KEY, JSON.stringify({ lang: S.lang, act: S.act, city: S.from === 'guess' ? null : S.city, from: S.from, method: S.method, asked: S.asked, people: S.people, sel: S.sel })); } catch (e) { } }

const t = k => U[k][S.lang], say = (k, ...a) => W.say[k](...a)[S.lang], w = (list, i) => list[i][S.lang], actName = id => W.acts[id][S.lang], fest = id => W.fest[id][S.lang];
const today = () => E.dateIn(Date.now(), S.city.tz), pause = () => new Promise(r => setTimeout(r));
/** What to call a saved person: their name, or their star, numbered when that would be the same as someone else's. */
function personName(p) {
  if (p.name) return p.name;
  const star = w(W.stars, p.star), at = S.people.indexOf(p), n = S.people.filter((x, i) => x !== p && (x.name ? sameName(x.name, star) : x.star === p.star && i < at)).length;
  return n ? `${star} ${n + 1}` : star;
}
/** A name is optional, but once there is someone else to confuse them with, the box says what it is for. */
const nameLabel = p => t(S.people.some(x => x !== p) ? 'nameTell' : 'nameOpt');
/** The person whose times are showing, as a list of one, or an empty list for general times. */
const who = () => S.people[S.sel] ? [S.people[S.sel]] : [];
const opt = (from, to) => ({ from, to, dir: S.dir });
const DAY_END = 21 * 60;
let run = 0;                                        // goes up on every redraw, so slow searches know when to stop
