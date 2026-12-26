// My star: the birth stars that good times are checked against
function showStar() {
  ++run; const out = $('#out'), how = S.how === 'birth' ? 'birth' : 'know', full = S.people.length > 3;
  out.innerHTML = `<h1 class="title">${t('starTitle')}</h1><p class="lead">${t('starIntro')}</p>
    ${S.people.length ? `<h2 class="rule gap">${t('savedS')}</h2><ul class="wins saved">${S.people.map((p, i) => `<li><span>${p.name ? `<strong>${esc(p.name)}</strong>, ` : ''}${w(W.stars, p.star)}${p.pada == null ? '' : `, ${t('padam').toLowerCase()} ${p.pada + 1}`} · ${rashiName(p)}</span><button type="button" class="link" data-rem="${i}" aria-label="${t('rem')}: ${esc(personName(i))}">${t('rem')}</button></li>`).join('')}</ul><p><a href="#jathakam"><b>${t('seeJ')}</b></a></p>` : ''}
    <h2 class="rule gap">${t(S.people.length ? 'addP' : 'addStar')}</h2>${full ? `<p class="msg">${t('full')}</p>` : `<div class="seg" role="group"><button type="button" data-how="know" aria-pressed="${how === 'know'}">${t('iKnow')}</button><button type="button" data-how="birth" aria-pressed="${how === 'birth'}">${t('iBirth')}</button></div>`}
    ${full ? '' : how === 'birth' ? birthForm({}) : `<form id="kf" class="form"><label>${t('starQ')}<select name="star" required>${opts([['', t('choose')], ...W.stars.map((x, i) => [i, x[S.lang]])])}</select></label><label>${t('padam')}<select name="pada">${opts([['', t('unsure')], ...[0, 1, 2, 3].map(i => [i, i + 1])])}</select></label><label class="wide">${t('nameOpt')}<input name="name" maxlength="30" autocomplete="off"></label><button class="go wide">${t('saveS')}</button></form>`}`;
  const k = $('#kf'); if (k) k.onsubmit = e => { e.preventDefault(); if (k.star.value !== '') addPerson(+k.star.value, k.pada.value === '' ? null : +k.pada.value, k.name.value.trim()); };
  wireBirth({});
}
function addPerson(star, pada, name) {
  const onStar = route().view === 'star', full = S.people.length > 3, there = S.people.some(p => p.star === star && p.pada === pada && p.name === name);
  if (!full && !there) S.people.push({ star, pada, name });
  S.how = null; save(); render(); scrollTo(0, 0);
  $(onStar ? '#out .lead' : '#out .title').insertAdjacentHTML('afterend', full && !there ? `<p class="warn" role="status">${t('full')} <a href="#star">${t('navStar')}</a></p>` : `<p class="warn" role="status"><b class="ok">✓ ${t('savedMsg')}</b> <a href="#today">${t('goToday')}</a> <a href="#find">${t('goFind')}</a></p>`);
}
$('#out').addEventListener('click', e => {
  const b = e.target.closest('[data-b],[data-del],[data-edit],[data-use],[data-rem],[data-how],[data-newb],[data-print]'); if (!b) return; const s = b.dataset;
  if (s.b) { S.chart = { ...S.births[+s.b], keep: true }; S.how = null; showJathakam(); scrollTo(0, 0); }
  else if (s.del) { S.births.splice(+s.del, 1); S.chart = null; save(); showJathakam(); scrollTo(0, 0); }
  else if (s.rem) { S.people.splice(+s.rem, 1); save(); showStar(); }
  else if (s.how) { S.how = s.how; showStar(); $(`[data-how=${s.how}]`).focus(); }
  else if ('newb' in s) { S.chart = null; S.how = 'new'; showJathakam(); scrollTo(0, 0); }
  else if ('edit' in s) { S.chart = { keep: S.births.some(x => sameBirth(x, S.chart || S.births[0])), ...(S.chart || S.births[0]), edit: true }; showJathakam(); scrollTo(0, 0); }
  else if ('print' in s) printChart();
  else { const [star, pada] = s.use.split(','), f = $('#bf'), n = f ? f.querySelector('[name=name]').value.trim() : (S.chart || S.births[0] || {}).name || ''; addPerson(+star, pada === '' ? null : +pada, n); }
});
