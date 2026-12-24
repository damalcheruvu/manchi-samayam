// State, saved settings and small helpers. All files in src/ui/ share one scope, joined in name order by build.js.
const E = Engine, MIN = E.MIN, $ = s => document.querySelector(s), U = W.ui;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ø/g, 'o').replace(/ł/g, 'l');
const CITIES = CITY_ROWS.split('\n').map(r => { const [n, g, c, a, o, z] = r.split('|'); return { name: n, region: CITY_REGIONS[g], cc: c, lat: +a, lon: +o, tz: CITY_ZONES[z] }; });
const byName = (n, cc) => CITIES.find(c => c.name === n && c.cc === cc);
const START = { 'America/Chicago': ['Dallas', 'US'], 'America/New_York': ['Edison', 'US'], 'America/Los_Angeles': ['San Jose', 'US'], 'Europe/London': ['London', 'GB'], 'Australia/Sydney': ['Sydney', 'AU'], 'Australia/Melbourne': ['Melbourne', 'AU'], 'Asia/Dubai': ['Dubai', 'AE'], 'Asia/Singapore': ['Singapore', 'SG'], 'America/Toronto': ['Toronto', 'CA'] };
const POPULAR = [['Hyderabad', 'IN'], ['Vijayawada', 'IN'], ['Visakhapatnam', 'IN'], ['Tirupati', 'IN'], ['Dallas', 'US'], ['San Jose', 'US'], ['Edison', 'US'], ['Atlanta', 'US'], ['London', 'GB'], ['Toronto', 'CA'], ['Sydney', 'AU'], ['Melbourne', 'AU'], ['Dubai', 'AE'], ['Singapore', 'SG']];

const KEY = 'manchi-samayam', deviceTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
const isAct = id => Rules.ACTIVITIES.some(a => a.id === id), actOf = id => Rules.ACTIVITIES.find(a => a.id === id);
// The first city: a well-known one for the time zone, else the first listed city in that zone, else Hyderabad
const guessCity = () => byName(...(START[deviceTz] || ['Hyderabad', 'IN'])) && START[deviceTz] ? byName(...START[deviceTz]) : CITIES.find(c => c.tz === deviceTz && !/Kolkata|Calcutta/.test(deviceTz)) || byName('Hyderabad', 'IN');
function load() {
  let v = {}; try { v = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { }
  const okBirth = b => b && /^\d{4}-\d\d-\d\d$/.test(b.date) && b.min >= 0 && b.min < 1440 && b.city && b.city.tz, saved = v.city && v.city.tz;
  return {
    lang: v.lang === 1 ? 1 : 0, act: isAct(v.act) ? v.act : 'apply', city: saved ? v.city : guessCity(),
    from: saved ? (v.city.here ? 'gps' : v.from || 'chosen') : 'guess',      // how the city was set: gps, chosen or guess
    method: v.method === 'drik' ? 'drik' : 'surya',                           // traditional unless the user picked modern
    asked: !!v.asked,                                                         // the browser has already asked for the location once
    people: (Array.isArray(v.people) ? v.people : []).filter(p => p && p.star >= 0 && p.star < 27).slice(0, 4).map(p => ({ star: p.star, pada: p.pada >= 0 && p.pada !== null ? p.pada : null, name: String(p.name || '').slice(0, 30) })),
    births: (Array.isArray(v.births) ? v.births : []).filter(okBirth)         // only ever filled when the user ticks "remember"
  };
}
const S = { ...load(), dir: null, find: null, guest: false, chart: null, how: null };
/** Keeps settings in this browser. A city that came from a shared link is not kept. */
function save() { if (S.guest) return; try { localStorage.setItem(KEY, JSON.stringify({ lang: S.lang, act: S.act, city: S.from === 'guess' ? null : S.city, from: S.from, method: S.method, asked: S.asked, people: S.people, births: S.births })); } catch (e) { } }

const t = k => U[k][S.lang], w = (list, i) => list[i][S.lang], actName = id => W.acts[id][S.lang], fest = id => W.fest[id][S.lang];
const today = () => E.dateIn(Date.now(), S.city.tz), pause = () => new Promise(r => setTimeout(r));
const personName = i => S.people[i].name || w(W.stars, S.people[i].star);
const opt = (from, to) => ({ from, to, dir: S.dir });
const DAY_END = 21 * 60;
let run = 0;                                        // goes up on every redraw, so slow searches know when to stop
