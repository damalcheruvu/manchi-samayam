// Pieces used on more than one page: sharing, city search, star picker
const wins = [];
function actions(x, date) {
  const i = wins.push({ x, date }) - 1, at = S.city.here ? '' : `&at=${S.city.lat},${S.city.lon}`;
  const link = location.protocol.startsWith('http') ? ` ${location.href.split('#')[0]}#day/${date}?act=${S.act}${at}` : '';
  const text = `${actName()}: ${dayLong(date)}, ${range(x.s, x.e)} (${cityName(S.city)}). ${t('g' + x.grade)}.${link}`;
  return `<p class="acts"><button type="button" class="link" data-ics="${i}">${t('cal')}</button><a href="https://wa.me/?text=${encodeURIComponent(text)}" target="_blank" rel="noopener">${t('wa')}</a></p>`;
}
function ics(i) {
  const { x } = wins[i], st = ms => new Date(ms).toISOString().replace(/[-:]|\.\d+/g, ''), txt = s => s.replace(/([,;\\])/g, '\\$1');
  const b = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Manchi Samayam//EN', 'BEGIN:VEVENT', 'UID:' + x.s + '-' + S.act + '@manchi-samayam', 'DTSTAMP:' + st(Date.now()), 'DTSTART:' + st(x.s), 'DTEND:' + st(x.e), 'SUMMARY:' + txt(actName()), 'LOCATION:' + txt(cityName(S.city)), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([b], { type: 'text/calendar' })); a.download = 'manchi-samayam.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e3);
}

/** Turns an input and a list into a city search. onPick gets the city; current() gives the city to show again on leaving. */
function cityPicker(input, box, onPick, current) {
  let hits = [], cur = -1;
  const close = () => { box.hidden = true; input.setAttribute('aria-expanded', 'false'); cur = -1; };
  const draw = () => {
    const q = plain(input.value.trim()).split(',')[0];
    for (const c of CITIES) c.key = c.key || plain(c.name);
    hits = q ? [...CITIES.filter(c => c.key.startsWith(q)), ...CITIES.filter(c => !c.key.startsWith(q) && c.key.includes(q))].slice(0, 6) : [];
    box.innerHTML = hits.length ? hits.map((c, i) => `<li role="option" id="${box.id}${i}" data-i="${i}" aria-selected="${i === cur}">${esc(cityName(c))}</li>`).join('') : `<li class="none">${t('noCity')}</li>`;
    box.hidden = !q; input.setAttribute('aria-expanded', String(!!q));
    if (cur >= 0) input.setAttribute('aria-activedescendant', box.id + cur); else input.removeAttribute('aria-activedescendant');
  };
  const pick = i => { if (hits[i]) { const { key, ...c } = hits[i]; close(); onPick(c); } };
  input.addEventListener('focus', () => input.select());
  input.addEventListener('input', () => { cur = -1; draw(); });
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (hits.length) { cur = (cur + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length; draw(); } }
    else if (e.key === 'Enter') { if (!box.hidden) { e.preventDefault(); pick(cur < 0 ? 0 : cur); } } else if (e.key === 'Escape' && !box.hidden) { e.preventDefault(); close(); }
  });
  box.addEventListener('pointerdown', e => { e.preventDefault(); const l = e.target.closest('[data-i]'); if (l) pick(+l.dataset.i); });
  input.addEventListener('blur', () => { close(); const c = current(); input.value = c ? cityName(c) : ''; });
}
const combo = (id, label) => `<div class="combo"><label>${label}<input id="${id}" role="combobox" aria-expanded="false" aria-controls="${id}-l" aria-autocomplete="list" autocomplete="off" spellcheck="false" placeholder="${t('cityHint')}"></label><ul id="${id}-l" role="listbox" hidden></ul></div>`;

// ---- city dialog ----
function openCity() {
  $('#cityBody').innerHTML = `<h2 id="cityT" tabindex="-1" autofocus>${t('cityDlg')}</h2>${combo('city', t('where'))}<button type="button" class="link" id="locate">${t('locate')}</button> <span id="locmsg" role="status"></span>
    <h3>${t('popular')}</h3><div class="chips">${POPULAR.map(([n, c]) => `<button type="button" data-city="${n}|${c}">${n}</button>`).join('')}</div><p class="msg">${t('cityWhy')}</p>`;
  const set = c => { S.city = c; S.find = null; $('#cityDlg').close(); update(); };
  $('#city').value = cityName(S.city); cityPicker($('#city'), $('#city-l'), set, () => S.city);
  $('#cityBody').querySelectorAll('[data-city]').forEach(b => { b.onclick = () => { const { key, ...c } = byName(...b.dataset.city.split('|')); set(c); }; });
  $('#locate').onclick = () => {
    const no = () => { if ($('#locmsg')) $('#locmsg').textContent = t('noLoc'); };
    if (!navigator.geolocation) return no();
    navigator.geolocation.getCurrentPosition(p => set({ here: 1, name: '', lat: +p.coords.latitude.toFixed(2), lon: +p.coords.longitude.toFixed(2), tz: deviceTz }), no, { timeout: 1e4 });
  };
  $('#cityDlg').showModal();
}

// ---- star dialog ----
let blank = false;
function drawPeople() {
  const P = S.people.length && !blank ? S.people : [...S.people, { star: -1, pada: null, name: '' }];
  $('#starBody').innerHTML = `<h2 id="starT" tabindex="-1" autofocus>${t('dlg')}</h2>` + P.map((p, i) => `<fieldset data-p="${i}"><legend>${t('person')} ${i + 1}</legend>
    <label>${t('who')}<select data-f="star"><option value="-1">${t('choose')}</option>${W.stars.map((s, k) => `<option value="${k}"${p.star === k ? ' selected' : ''}>${s[S.lang]}</option>`).join('')}</select></label>
    <label>${t('padam')}<select data-f="pada"><option value="">${t('unsure')}</option>${[0, 1, 2, 3].map(k => `<option value="${k}"${p.pada === k ? ' selected' : ''}>${k + 1}</option>`).join('')}</select></label>
    ${p.star >= 0 ? `<label class="wide">${t('nameOpt')}<input data-f="name" maxlength="30" value="${esc(p.name || '')}" autocomplete="off"></label><button type="button" class="link" data-rem="${i}">${t('rem')}</button>` : ''}</fieldset>`).join('')
    + `<p class="acts">${S.people.length && !blank && S.people.length < 4 ? `<button type="button" class="link" data-add>${t('addP')}</button>` : ''}<a href="#star" data-close>${t('findBirth')}</a></p>`;
}
function openStar() { blank = false; drawPeople(); $('#starDlg').showModal(); }
$('#starBody').addEventListener('change', e => {
  const box = e.target.closest('fieldset'), i = +box.dataset.p, v = f => { const x = box.querySelector(`[data-f=${f}]`); return x ? x.value : ''; };
  if (+v('star') < 0) S.people.splice(i, 1); else S.people[i] = { star: +v('star'), pada: v('pada') === '' ? null : +v('pada'), name: v('name').trim() };
  blank = false; const f = e.target.dataset.f; update(); drawPeople(); const again = $(`fieldset[data-p="${i}"] [data-f=${f}]`); if (again && f !== 'name') again.focus();
});
$('#starBody').addEventListener('click', e => {
  const b = e.target.closest('[data-rem],[data-add]'); if (!b) return;
  if (b.dataset.rem) { S.people.splice(+b.dataset.rem, 1); update(); drawPeople(); } else { blank = true; drawPeople(); $('#starBody fieldset:last-of-type select').focus(); }
});
