// Pieces used on more than one page: sharing, calendar files, city search, location
const wins = [];
/** The row of saved names. Tapping one shows that person's times on every page. */
const whoBar = (general = true, none = false) => !S.people.length ? '' : `<div class="who noprint" role="group" aria-label="${t('whoL')}">${[...(general ? [[-1, t('genN')]] : []), ...S.people.map((p, i) => [i, esc(personName(p))])].map(([i, n]) => `<button type="button" data-who="${i}" aria-pressed="${!none && S.sel === i}">${n}</button>`).join('')}<a href="#star/add">+ ${t('addN')}</a></div>`;
function choose(i) { S.sel = i; S.chart = S.how = null; save(); render(); const b = $(`.who [data-who="${i}"]`); if (b) b.focus({ preventScroll: true }); }
/** WhatsApp button: the icon alone, with its meaning for screen readers and on hover. Icon from Simple Icons (CC0). */
const waIcon = (text, label, id = '') => `<a class="wa"${id && ` id="${id}"`} href="${waLink(text)}" target="_blank" rel="noopener" aria-label="${label}" title="${label}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg></a>`;
const waLink = text => 'https://wa.me/?text=' + encodeURIComponent(text);
const listed = c => CITIES.find(x => x.lat === c.lat && x.lon === c.lon), nearest = p => { const far = c => Math.hypot(c.lat - p.lat, (c.lon - p.lon) * Math.cos(p.lat * Math.PI / 180)); return CITIES.reduce((a, c) => far(c) < far(a) ? c : a); };
/** The listed town that a GPS position is called by, if there is one within about 65 km. */
const townAt = p => { const { name, region, cc, lat, lon } = nearest(p); return Math.hypot(lat - p.lat, (lon - p.lon) * Math.cos(p.lat * Math.PI / 180)) < .6 ? { name, region, cc, lat, lon } : null; };
if (S.city.here && !S.city.near) S.city.near = townAt(S.city);      // saved by a version that did not keep the town
/** The place as told to someone else, for whom "My location" would mean nothing. */
const placeFor = c => c.here && !c.near ? say('nearT', placeName(nearest(c))) : cityName(c);
/** Link to a day here. With GPS or a village it carries the nearest listed city, never the exact place. */
function siteLink(date, act) {
  const c = S.city.here ? S.city.near : listed(S.city) || nearest(S.city), q = [act && 'act=' + act, c && `at=${c.lat},${c.lon}`].filter(Boolean).join('&');
  return location.protocol.startsWith('http') ? `${location.href.split('#')[0]}#day/${date}${q ? '?' + q : ''}` : '';
}
function actions(x, date, id) {
  const i = wins.push({ x, id }) - 1;
  const text = `${actName(id)}: ${dayLong(date)}, ${range(x.s, x.e)} (${placeFor(S.city)}, ${zoneName()}). ${t('g' + x.grade)}. ${siteLink(date, id)}`.trim();
  return `<p class="acts"><button type="button" class="link" data-ics="${i}">${t('cal')}</button>${waIcon(text, t('wa'))}</p>`;
}
const stamp = ms => new Date(ms).toISOString().replace(/[-:]|\.\d+/g, ''), icsText = s => s.replace(/([,;\\])/g, '\\$1');
function download(events) {
  const b = ['BEGIN:VCALENDAR', 'VERSION:2.0', `PRODID:-//${U.name[0]}//EN`, ...events.flatMap(e => ['BEGIN:VEVENT', 'UID:' + e.uid + '@' + Site.key, 'DTSTAMP:' + stamp(Date.now()), ...e.lines, 'SUMMARY:' + icsText(e.title), 'END:VEVENT']), 'END:VCALENDAR', ''].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([b], { type: 'text/calendar' })); a.download = Site.key + '.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e3);
}
const ics = i => { const { x, id } = wins[i]; download([{ uid: x.s + '-' + id, title: actName(id), lines: ['DTSTART:' + stamp(x.s), 'DTEND:' + stamp(x.e), 'LOCATION:' + icsText(placeFor(S.city))] }]); };
const festIcs = list => download(list.map(f => ({ uid: f.date + '-' + f.id, title: fest(f.id), lines: ['DTSTART;VALUE=DATE:' + f.date.replace(/-/g, ''), 'DTEND;VALUE=DATE:' + E.addDays(f.date, 1).replace(/-/g, ''), 'TRANSP:TRANSPARENT'] })));

// Smaller towns and villages are a separate file, fetched from this site only when the main list has no good match
let places = null, fetching = null;
const morePlaces = () => fetching || (fetching = fetch('places.txt').then(r => r.ok ? r.text() : Promise.reject()).then(x => { places = Places.read(x); }).catch(() => { fetching = null; }));
/** Turns an input and a list into a place search. onPick gets the place; current() gives the one to show again on leaving. */
function cityPicker(input, box, onPick, current) {
  let hits = [], cur = -1, more = false;
  const close = () => { box.hidden = true; input.setAttribute('aria-expanded', 'false'); cur = -1; };
  const draw = () => {
    const q = input.value.trim(), all = Places.search(q, places ? [CITIES, places] : [CITIES], CITY_ALSO), sure = all.some(h => h.tier < (/[\u0C00-\u0CFF]/.test(q) ? 4 : 3)); hits = all.slice(0, 5).map(h => h.c);
    const wait = !places && !sure && Places.plain(q).length > 2; if (wait) morePlaces().then(() => { if (places && !box.hidden) draw(); else if (!box.hidden && !hits.length) box.querySelector('.none').textContent = t('noCity'); });
    more = !places && sure && Places.plain(q).length > 2;
    const opt = (i, c, s) => `<li role="option" id="${box.id}${i}" data-i="${i}" aria-selected="${i === cur}"${c}>${s}</li>`;
    box.innerHTML = hits.map((c, i) => opt(i, '', esc(cityName(c)))).join('') + (more ? opt(hits.length, ' class="morep"', t('moreP')) : wait ? `<li class="none">${t('looking')}…</li>` : !hits.length ? `<li class="none">${t('noCity')}</li>` : all.filter(h => h.tier < 2).length > 5 ? `<li class="none">${t('narrow')}</li>` : '');
    box.hidden = !q; input.setAttribute('aria-expanded', String(!!q));
    if (cur >= 0) input.setAttribute('aria-activedescendant', box.id + cur); else input.removeAttribute('aria-activedescendant');
  };
  const pick = i => { if (more && i === hits.length) { cur = -1; morePlaces().then(() => { if (places) draw(); }); } else if (hits[i]) { const { name, region, cc, lat, lon, tz } = hits[i]; close(); onPick({ name, region, cc, lat, lon, tz }); } };
  input.addEventListener('focus', () => input.select());
  input.addEventListener('input', () => { cur = -1; draw(); });
  input.addEventListener('keydown', e => {
    const n = hits.length + more;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (n) { cur = (cur + (e.key === 'ArrowDown' ? 1 : -1) + n) % n; draw(); } }
    else if (e.key === 'Enter') { if (!box.hidden) { e.preventDefault(); pick(cur < 0 ? 0 : cur); } } else if (e.key === 'Escape' && !box.hidden) { e.preventDefault(); close(); }
  });
  // pressing keeps the cursor in the box. The choice waits for the finger to lift: made any sooner, the lift would tap whatever is under the list
  for (const k of ['pointerdown', 'mousedown']) box.addEventListener(k, e => e.preventDefault());
  box.addEventListener('click', e => { const l = e.target.closest('[data-i]'); if (l) pick(+l.dataset.i); });
  input.addEventListener('blur', () => { close(); const c = current(); input.value = c ? cityName(c) : ''; });
}
const combo = (id, label) => `<div class="combo"><label>${label}<input id="${id}" role="combobox" aria-expanded="false" aria-controls="${id}-l" aria-autocomplete="list" autocomplete="off" spellcheck="false" placeholder="${t('cityHint')}"></label><ul id="${id}-l" role="listbox" hidden></ul></div>`;

// ---- location and city dialog ----
/** Asks the browser for the location and uses it, rounded to about 1 km. */
function locate(onNo) {
  if (!navigator.geolocation) return onNo && onNo();
  navigator.geolocation.getCurrentPosition(p => {
    const lat = +p.coords.latitude.toFixed(2), lon = +p.coords.longitude.toFixed(2);
    S.city = { here: 1, name: '', lat, lon, tz: deviceTz, near: townAt({ lat, lon }) };
    S.from = 'gps'; S.asked = true; resetFind(); $('#cityDlg').close(); save(); frame(); if (!$('#bf') && !$('#kf')) render();
  }, () => { S.asked = true; save(); if (onNo) onNo(); }, { timeout: 1e4, maximumAge: 6e5 });
}
/** First visit: ask for the location. Later visits: refresh it quietly, only if it is in use and already allowed. */
async function autoLocate() {
  if (S.guest || !isSecureContext) return;
  if (S.from === 'guess' && !S.asked) return locate();
  if (S.from !== 'gps' || !navigator.permissions) return;
  try { if ((await navigator.permissions.query({ name: 'geolocation' })).state === 'granted') { const c = S.city; navigator.geolocation.getCurrentPosition(p => { if (S.city === c && Math.abs(p.coords.latitude - c.lat) + Math.abs(p.coords.longitude - c.lon) > .1) locate(); }, () => { }, { maximumAge: 6e5 }); } } catch (e) { }
}
function openCity() {
  $('#cityBody').innerHTML = `<h2 id="cityT" tabindex="-1" autofocus>${t('cityDlg')}</h2><p class="acts"><button type="button" class="go" id="locate">${t('locate')}</button> <span id="locmsg" role="status"></span></p>${combo('city', t('orCity'))}
    <h3>${t('popular')}</h3><div class="chips">${POPULAR.map(([n, c]) => `<button type="button" data-city="${n}|${c}">${n}</button>`).join('')}</div><p class="msg">${t('cityWhy')}</p>`;
  const set = c => { S.city = c; S.from = 'chosen'; resetFind(); $('#cityDlg').close(); update(); };
  $('#city').value = cityName(S.city); cityPicker($('#city'), $('#city-l'), set, () => S.city);
  $('#cityBody').querySelectorAll('[data-city]').forEach(b => { b.onclick = () => { const { name, region, cc, lat, lon, tz } = byName(...b.dataset.city.split('|')); set({ name, region, cc, lat, lon, tz }); }; });
  $('#locate').onclick = () => { $('#locmsg').textContent = '…'; locate(() => { if ($('#locmsg')) $('#locmsg').textContent = t('noLoc'); }); };
  $('#cityDlg').showModal();
}
