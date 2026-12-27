// Family: the saved people. Good times, days to note and the jathakam follow the one chosen in the row of names.
const starForm = p => `<form id="kf" class="form"><label class="wide">${nameLabel(p)}<input name="name" maxlength="30" autocomplete="off" value="${esc(p.name || '')}"></label><label>${t('starQ')}<select name="star" required>${opts([['', t('choose')], ...W.stars.map((x, i) => [i, x[S.lang]])], p.star)}</select></label><label>${t('padam')}<select name="pada">${opts([['', t('unsure')], ...[0, 1, 2, 3].map(i => [i, i + 1])], p.pada)}</select></label><p class="acts wide"><button class="go">${t('saveS')}</button>${S.edit == null ? '' : `<button type="button" class="link" data-cancel>${t('cancel')}</button>`}</p></form>`;
function showStar() {
  ++run; const out = $('#out'), E1 = S.edit != null && S.people[S.edit], how = S.how === 'birth' ? 'birth' : 'know', full = S.people.length >= MOST;
  out.innerHTML = `<h1 class="title">${t('titleF')}</h1><p class="lead">${t('starIntro')}</p>
    ${S.people.length ? `<h2 class="rule gap">${t('savedS')}</h2><ul class="wins saved">${S.people.map((p, i) => `<li><p><strong>${esc(personName(p))}</strong><span>${starPada(p.star, p.pada)} · ${rashiName(p)}</span>${p.birth ? `<small>${t('hasB')}</small>` : ''}</p><p class="acts"><button type="button" class="link" data-see="${i}" aria-label="${t('navJ')}: ${esc(personName(p))}">${t('navJ')}</button><button type="button" class="link" data-change="${i}" aria-label="${t('change')}: ${esc(personName(p))}">${t('change')}</button><button type="button" class="link" data-rem="${i}" aria-label="${t('rem')}: ${esc(personName(p))}">${t('rem')}</button></p></li>`).join('')}</ul>` : ''}
    <h2 class="rule gap" id="addh">${E1 ? `${t('change')}: ${esc(personName(E1))}` : t(S.people.length ? 'addP' : 'addStar')}</h2>${E1 ? starForm(E1) : full ? `<p class="msg">${t('full')}</p>` : `<div class="seg" role="group"><button type="button" data-how="know" aria-pressed="${how === 'know'}">${t('iKnow')}</button><button type="button" data-how="birth" aria-pressed="${how === 'birth'}">${t('iBirth')}</button></div>${how === 'birth' ? birthForm({}) : starForm({})}`}
    <h2 class="rule gap">${t('copyT')}</h2><p class="lead">${t('copyP')}</p><p class="acts">${S.people.length ? `<button type="button" class="go" data-copy>${t('saveC')}</button>` : ''}<label class="link file">${t('restC')}<input type="file" id="rest"></label></p><p id="restm" role="status"></p>`;
  const k = $('#kf'); if (k) k.onsubmit = e => {
    e.preventDefault(); if (k.star.value === '') return; const star = +k.star.value, pada = k.pada.value === '' ? null : +k.pada.value, name = k.querySelector('[name=name]').value.trim();
    if (E1) { Object.assign(E1, { star, pada, name }); S.edit = null; save(); render(); scrollTo(0, 0); } else addPerson(star, pada, name);
  };
  $('#rest').onchange = e => { const f = e.target.files[0]; if (f) restore(f); };
  wireBirth({});
}
/** Adds a person, chooses them and says so. */
function addPerson(star, pada, name, birth = null) {
  const full = S.people.length >= MOST;
  if (!full) { S.people.push({ star, pada, name, birth }); S.sel = S.people.length - 1; S.chart = S.how = null; save(); }
  tellSaved(full);
}
function tellSaved(full) {
  render(); scrollTo(0, 0);
  $('#out .title').insertAdjacentHTML('afterend', full ? `<p class="warn" role="status">${t('full')} <a href="#star">${t('navStar')}</a></p>` : `<p class="warn" role="status"><b class="ok">✓ ${t('savedMsg')}</b> <a href="#today">${t('goToday')}</a> <a href="#find">${t('goFind')}</a></p>`);
}
/** A copy is a small file that the user keeps. It never leaves the device unless they send it. */
function saveCopy() {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: Site.key, saved: today(), people: S.people }, null, 1)], { type: 'application/json' })); a.download = `${Site.key}-${today()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e3);
}
/** Adds the people in a copy to those already here. Nobody is replaced, and someone already here is not added twice. */
async function restore(file) {
  let list = null; try { if (file.size < 2e5) { const v = JSON.parse(await file.text()); if (Array.isArray(v.people)) list = v.people.map(person).filter(Boolean); } } catch (e) { }
  if (!list || !list.length) { $('#restm').innerHTML = `<span class="warn">${t('badFile')}</span>`; $('#rest').value = ''; return; }
  let n = 0, left = 0; const key = b => b && `${b.date} ${b.min} ${b.city.lat} ${b.city.lon}`;
  for (const p of list) {
    const x = S.people.find(z => sameName(z.name, p.name) && z.star === p.star && z.pada === p.pada && (!z.birth || !p.birth || key(z.birth) === key(p.birth)));
    if (x) { if (!x.birth && p.birth) { x.birth = p.birth; n++; } } else if (S.people.length < MOST) { S.people.push(p); n++; } else left++;
  }
  if (S.sel < 0 && n) S.sel = 0; save(); showStar(); $('#restm').innerHTML = `<b class="ok">✓ ${say('restored', n)}</b>${left ? ` ${t('full')}` : ''}`;
}
$('#out').addEventListener('click', e => {
  const b = e.target.closest('[data-who],[data-see],[data-change],[data-cancel],[data-rem],[data-how],[data-copy],[data-edit],[data-forget],[data-keep],[data-use],[data-print]'); if (!b) return; const s = b.dataset;
  if (s.who) choose(+s.who);
  else if (s.see) { S.sel = +s.see; S.chart = S.how = null; save(); location.hash = '#jathakam'; }
  else if (s.change) { S.edit = +s.change; showStar(); $('#addh').scrollIntoView(); }
  else if ('cancel' in s) { S.edit = null; showStar(); scrollTo(0, 0); }
  else if (s.rem) {
    const i = +s.rem; if (!confirm(say('askRem', personName(S.people[i])))) return;
    if (S.chart && [S.chart.of, S.chart.not].includes(S.people[i])) S.chart = null; S.people.splice(i, 1); S.edit = null; S.sel = S.sel === i ? (S.people.length ? 0 : -1) : S.sel > i ? S.sel - 1 : S.sel; save(); showStar();
  }
  else if (s.how) { S.how = s.how; showStar(); $(`[data-how=${s.how}]`).focus(); }
  else if ('copy' in s) saveCopy();
  else if ('edit' in s) { S.how = 'edit'; showJathakam(); scrollTo(0, 0); }
  else if (s.keep) tellSaved(!saveBirth(S.chart, s.keep === 'of' ? S.chart.of || S.chart.not : null));
  else if ('forget' in s) { who()[0].birth = null; save(); showJathakam(); scrollTo(0, 0); }
  else if ('print' in s) print();
  else {
    const [star, pada] = s.use.split(',').map(x => x === '' ? null : +x), f = $('#bf'), at = chartFor(), p = f ? isTheirs(at, f.querySelector('[name=name]').value.trim()) ? at : null : S.chart ? S.chart.of : at;
    const birth = !f && S.chart ? birthOf(S.chart) : null;         // a star chosen on a chart is saved with that chart
    if (p) { p.star = star; p.pada = pada; if (birth) p.birth = birth; S.chart = S.how = null; save(); showJathakam(); scrollTo(0, 0); } else addPerson(star, pada, f ? f.querySelector('[name=name]').value.trim() : (S.chart || {}).name || '', birth);
  }
});
