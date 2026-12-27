// Find a good time: what, when, and for whom. Results refresh as soon as a choice changes.
const hh = m => noNarrow(dt('en-US', { timeZone: 'UTC', hour: 'numeric' }).format(new Date(m * MIN)));
const opts = (list, cur) => list.map(([v, s]) => `<option value="${v}"${String(v) === String(cur ?? '') ? ' selected' : ''}>${s}</option>`).join('');
const span = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => [(a + i) * 60, hh((a + i) * 60)]);
const GROUPS = ['work', 'money', 'family', 'other'];
const whatBox = cur => `<label class="wide">${t('what')}<select name="act">${GROUPS.map(g => `<optgroup label="${W.groups[g][S.lang]}">${opts([...(g === 'family' ? [['marriage', t('marriage')]] : []), ...Rules.ACTIVITIES.filter(a => a.group === g).map(a => [a.id, actName(a.id)])], cur)}</optgroup>`).join('')}</select></label>`;
/** Marriage is in the list because people look for it, but it is left to a purohit. */
function showMarriage() {
  ++run; $('#out').innerHTML = `<h1 class="title">${t('findT')}</h1><form id="ff" class="form">${whatBox('marriage')}</form><h2 class="rule gap">${t('marryT')}</h2><p class="lead">${t('marryP')}</p><p class="acts"><a class="go" href="#jathakam">${t('marryB')}</a></p>`;
  $('#ff').onsubmit = e => e.preventDefault(); $('#ff').onchange = e => { location.hash = '#find/' + e.target.value; };
}
function showFind(id) {
  if (id === 'marriage') { showMarriage(); return; }
  if (isAct(id) && id !== S.act) { S.act = id; resetFind(); save(); }
  const A = actOf(S.act), f = S.find || (S.find = { span: A.light ? '7' : A.major ? '180' : '30', a: today(), b: E.addDays(today(), 30), days: 'any', from: null, to: DAY_END });
  if (f.a < today()) f.a = today(); if (f.b < f.a) f.b = E.addDays(f.a, 30);       // dates kept from an earlier day
  $('#out').innerHTML = `<h1 class="title">${t('findT')}</h1><form id="ff" class="form">
    ${whatBox(S.act)}
    ${A.travel ? `<label class="wide">${t('dir')}<select name="dir">${opts([['', t('anyDir')], ...W.dirs.map((x, i) => [i, x[S.lang]])], S.dir)}</select></label>` : ''}
    <label class="wide">${t('when')}<select name="span">${opts([['0', t('today')], ['7', t('w7')], ['14', t('w14')], ['30', t('w30')], ['90', t('w90')], ['180', t('w180')], ['pick', t('wPick')]], f.span)}</select></label>
    ${f.span === 'pick' ? `<label>${t('from')}<input type="date" name="a" value="${f.a}" required></label><label>${t('to')}<input type="date" name="b" value="${f.b}" required></label>` : ''}
    ${S.people.length ? `<div class="wide">${whoBar()}</div>` : `<p class="wide whose">${t('noStarF')} <a href="#star">${t('addStar')}</a></p>`}
    <details class="wide"${f.days !== 'any' || f.from != null || f.to !== DAY_END ? ' open' : ''}><summary>${t('limits')}</summary><div class="form in"><label class="wide">${t('days')}<select name="days">${opts([['any', t('anyDay')], ['we', t('weekend')], ['wd', t('weekdays')]], f.days)}</select></label>
    <label>${t('earliest')}<select name="from">${opts([['', t('sunrise')], ...span(4, 20)], f.from)}</select></label><label>${t('latest')}<select name="to">${opts(span(9, 24), f.to)}</select></label></div></details></form>
    ${A.light ? `<p class="msg">${t('lightNote')}</p>` : A.major ? `<p class="msg">${t('majorNote')}</p>` : ''}${zoneLine()}<div id="res" aria-live="polite"></div>`;
  $('#ff').onsubmit = e => e.preventDefault();
  $('#ff').onchange = e => {
    const v = new FormData($('#ff')), n = e.target.name;
    if (n === 'act') { location.hash = '#find/' + v.get('act'); return; }
    Object.assign(f, { span: v.get('span'), days: v.get('days'), from: v.get('from') === '' ? null : +v.get('from'), to: +v.get('to') }); if (v.get('a')) f.a = v.get('a'); if (v.get('b')) f.b = v.get('b'); if (n !== 'dir') { f.set = true; saveFind(); }
    if (n === 'dir') S.dir = v.get('dir') === '' ? null : +v.get('dir');
    if (n === 'span') { showFind(); $('#ff [name=span]').focus(); } else search();
  };
  search();
}
async function search() {
  const mine = ++run, f = S.find, out = $('#res'), A = actOf(S.act), a = f.span === 'pick' ? f.a : today(), n = f.span === 'pick' ? (Date.parse(f.b) - Date.parse(f.a)) / E.DAY : +f.span, res = [], now = Date.now(); wins.length = 0;
  if (!(n >= 0 && n <= 366)) { out.innerHTML = `<p class="warn" role="alert">${t('badRange')}</p>`; return; }
  out.innerHTML = `<p class="msg" id="prog" role="status">${t('searching')}…</p>`; await pause(); if (mine !== run) return;
  for (let i = 0; i <= n; i++) {
    const x = E.addDays(a, i), wd = E.weekday(x);
    if (f.days === 'any' || (f.days === 'we') === (wd === 0 || wd === 6)) { const g = E.windows(E.plan(x, S.city, A, who(), opt(f.from, f.to)) || [], now)[0]; if (g) res.push({ x, g }); }
    if (i % 6 === 5) { $('#prog').textContent = `${t('searching')} ${dateFmt(x, { month: 'long', year: 'numeric' })}…`; await pause(); if (mine !== run) return; }
  }
  const light = g => g.s < g.d.set, rank = (p, q) => q.g.grade - p.g.grade || (p.g.grade === 1 ? p.g.fail.length - q.g.fail.length : 0) || p.g.minor.length - q.g.minor.length || light(q.g) - light(p.g) || (p.x < q.x ? -1 : 1);
  const ok = res.filter(r => r.g.grade > 1).sort(rank), near = res.filter(r => r.g.grade === 1).sort(rank).slice(0, 3);
  const li = ({ x, g }) => `<li><a class="rd" href="#day/${x}?act=${S.act}">${x === today() ? t('today') + ', ' : ''}${dayLong(x)}</a><p class="rt">${range(g.s, g.e)} ${grade(g.grade)}</p><details><summary>${t('why')}</summary>${reasons(g)}</details>${actions(g, x, S.act)}</li>`;
  let shown = 5;
  const draw = () => {
    wins.length = 0;
    // the best one first, then the next best, by date so that they are easy to look through
    const rest = ok.slice(1, shown).sort((p, q) => p.x < q.x ? -1 : 1);
    out.innerHTML = ok.length ? `<h2 class="rule">${t('results')}</h2><ol class="res">${li(ok[0])}</ol>${rest.length ? `<h2 class="rule gap">${t('others')}</h2><ol class="res">${rest.map(li).join('')}</ol>` : ''}${ok.length > shown ? `<button type="button" class="go" id="more">${t('more')} (${ok.length - shown})</button>` : ''}`
      : `<h2>${t('noRes')}</h2><p>${t('widen')}</p>${near.length ? `<p>${t('nearest')}</p><ol class="res">${near.map(li).join('')}</ol>` : ''}`;
    if ($('#more')) $('#more').onclick = () => { shown += 10; draw(); };
  };
  draw();
}
