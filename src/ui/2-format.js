// Dates, times and names as text
const loc = () => S.lang ? Site.locale : 'en-GB', dtf = {};
const dt = (l, o) => { const k = l + JSON.stringify(o); return dtf[k] || (dtf[k] = new Intl.DateTimeFormat(l, o)); };
const noNarrow = s => s.replace(/\u202f/g, ' ');
const timeIn = (ms, tz) => noNarrow(dt('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit' }).format(new Date(ms)));
const time = ms => timeIn(ms, S.city.tz);
const dateFmt = (d, o) => dt(loc(), { timeZone: 'UTC', ...o }).format(new Date(d + 'T12:00Z')).replace(/^(\d+), (?=[\u0c00-\u0c7f])/, '$1 ');       // Telugu dates come as "1, జనవరి"
const dayLong = d => dateFmt(d, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const dayShort = d => dateFmt(d, { weekday: 'short', day: 'numeric', month: 'short' });
const range = (a, b) => { const x = time(a), y = time(b); return (x.slice(-2) === y.slice(-2) ? x.slice(0, -3) : x) + ' – ' + y; };
const timeOn = (ms, date) => { const d = E.dateIn(ms, S.city.tz); return time(ms) + (d !== date ? ` (${dateFmt(d, { weekday: 'short' })})` : ''); };
const rangeOn = (a, b, date) => E.dateIn(a, S.city.tz) === date && E.dateIn(b, S.city.tz) === date ? range(a, b) : timeOn(a, date) + ' – ' + timeOn(b, date);
const whenLong = (a, b) => `${dayShort(E.dateIn(a, S.city.tz))}, ${time(a)} – ${dayShort(E.dateIn(b, S.city.tz))}, ${time(b)}`;
const tithiName = i => { const n = i === 29 ? 15 : i % 15; return n >= 14 ? w(W.tithis, n) : (i < 15 ? t('shukla') : t('krishna')) + ' ' + w(W.tithis, n); };
const karName = k => w(W.karanas, k === 0 ? 10 : k >= 57 ? k - 50 : (k - 1) % 7);
const masaName = m => (m.adhika ? t('adhika') + ' ' : '') + w(W.masas, m.i);
const placeName = c => [c.name, c.region && c.region !== c.name ? c.region : '', c.cc === 'GB' ? '' : c.cc].filter(Boolean).join(', ');
const cityName = c => c.here ? (c.near ? placeName(c.near) : t('here')) : placeName(c);
const cityShort = c => c.here ? (c.near ? c.near.name : t('here')) : c.name;
/** The name of the city's time zone: "IST" where there is a short one that holds all year, else "Eastern Time". Older browsers have only the longer kind of name. */
const zoneName = () => { const f = (n, l = loc()) => dt(l, { timeZone: S.city.tz, timeZoneName: n }).formatToParts(new Date()).find(x => x.type === 'timeZoneName').value, s = f('short', 'en-IN'); if (/^(?!GMT|UTC)[A-Z]{3,4}$/.test(s)) return s; try { return f('longGeneric'); } catch (e) { return f('long'); } };
/** Whether clocks in the chosen city show another time than this device, and if so a line that says whose times these are. */
const away = () => { const n = Date.now(); return S.city.tz !== deviceTz && (time(n) !== timeIn(n, deviceTz) || E.dateIn(n, S.city.tz) !== E.dateIn(n, deviceTz)); };
const zoneLine = () => away() ? `<p class="zone">${say('zoneT', esc(cityShort(S.city)), zoneName())}</p>` : '';
const degree = lon => { const m = Math.floor(lon % 30 * 60 + 1e-6); return `${Math.floor(m / 60)}° ${String(m % 60).padStart(2, '0')}′`; };
const row = (k, v) => `<tr><th scope="row">${k}</th><td>${v}</td></tr>`;
const icon = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${{ pin: 'M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21zM12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z', star: 'M12 3l2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z', left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', rise: 'M2 20h20M6.500 16a5.500 5.500 0 0 1 11 0M12 7.500V2M9.500 4.500L12 2l2.500 2.500M3.500 10.500l1.700 1.200M20.500 10.500l-1.700 1.200', set: 'M2 20h20M6.500 16a5.500 5.500 0 0 1 11 0M12 2v5.500M9.500 5L12 7.500 14.500 5M3.500 10.500l1.700 1.200M20.500 10.500l-1.700 1.200' }[n]}"/></svg>`;
/** "Today", "Tomorrow" or the weekday and date. */
const dayNear = d => d === today() ? t('today') : d === E.addDays(today(), 1) ? t('tomorrow') : dayShort(d);
/** Festivals this edition has a name for. */
const festivals = (a, b, c) => E.festivals(a, b, c).filter(f => W.fest[f.id]);
const table = rows => `<table>${rows.filter(Boolean).join('')}</table>`;
const until = x => S.lang ? `${x} ${t('until')}` : `${t('until')} ${x}`;
/** The method not in use. A jathakam may be worked out by another method than the rest of the site (chartMethod). */
const otherMethod = () => E.getMethod() === 'surya' ? 'drik' : 'surya';
/** One line at the bottom of every page: the method in use. It opens to what each method means and the choice between them. */
const basisHtml = () => `<details><summary><span id="basisNow" role="status">${t('line_' + S.method)}</span> <u>${t('change')}</u></summary><p>${t('basisQ')}</p>
  <div class="methods" role="group" aria-label="${t('basisQ')}">${['surya', 'drik'].map(m => `<button type="button" data-method="${m}" aria-pressed="${m === S.method}"><strong>${t('name_' + m)}</strong><span>${t('about_' + m)}</span><em>${t(m === S.method ? 'inUse' : 'switchTo')}</em></button>`).join('')}</div>
  <p class="msg">${t('basisN')}</p></details>`;
