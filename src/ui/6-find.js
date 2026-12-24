// Find a date: best days in a range, within the hours and days that suit the family
const hh = m => noNarrow(dt('en-US', { timeZone: 'UTC', hour: 'numeric' }).format(new Date(m * MIN)));
const opts = (list, cur) => list.map(([v, s]) => `<option value="${v}"${v === (cur ?? '') ? ' selected' : ''}>${s}</option>`).join('');
const span = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => [(a + i) * 60, hh((a + i) * 60)]);
function showFind() {
  const f = S.find || (S.find = { a: today(), b: E.addDays(today(), 90), days: 'any', from: null, to: DAY_END });
  $('#out').innerHTML = `<h2 class="title">${t('find')}: ${actName()}</h2><form id="ff" class="form"><label>${t('from')}<input type="date" name="a" value="${f.a}" required></label><label>${t('to')}<input type="date" name="b" value="${f.b}" required></label>
    <label class="wide">${t('days')}<select name="days">${opts([['any', t('anyDay')], ['we', t('weekend')], ['wd', t('weekdays')]], f.days)}</select></label>
    <label>${t('earliest')}<select name="from">${opts([['', t('sunrise')], ...span(4, 20)], f.from)}</select></label><label>${t('latest')}<select name="to">${opts(span(9, 24), f.to)}</select></label><button class="go wide">${t('search')}</button></form><div id="res"></div>`;
  $('#ff').onsubmit = e => { e.preventDefault(); const v = new FormData(e.target); S.find = { a: v.get('a'), b: v.get('b'), days: v.get('days'), from: v.get('from') === '' ? null : +v.get('from'), to: +v.get('to') }; search(); };
  search();
}
async function search() {
  const id = ++run, f = S.find, out = $('#res'), A = act(), n = (Date.parse(f.b) - Date.parse(f.a)) / E.DAY, res = [], now = Date.now(); wins.length = 0;
  if (!(n >= 0 && n <= 366)) { out.innerHTML = `<p class="msg" role="alert">${t('badRange')}</p>`; return; }
  out.innerHTML = `<p class="msg" id="prog" role="status"></p>`;
  for (let i = 0; i <= n; i++) {
    const x = E.addDays(f.a, i), wd = E.weekday(x);
    if (f.days === 'any' || (f.days === 'we') === (wd === 0 || wd === 6)) { const g = E.windows(E.plan(x, S.city, A, S.people, opt(f.from, f.to)) || [], now)[0]; if (g) res.push({ x, g }); }
    if (i % 6 === 0) { $('#prog').textContent = `${t('searching')} ${dateFmt(x, { month: 'long', year: 'numeric' })}…`; await pause(); if (id !== run) return; }
  }
  const light = g => g.s < g.d.set, rank = (p, q) => q.g.grade - p.g.grade || (p.g.grade === 1 ? p.g.fail.length - q.g.fail.length : 0) || p.g.minor.length - q.g.minor.length || light(q.g) - light(p.g) || (p.x < q.x ? -1 : 1);
  const ok = res.filter(r => r.g.grade > 1).sort(rank), near = res.filter(r => r.g.grade === 1).sort(rank).slice(0, 3);
  const li = ({ x, g }) => `<li><a class="rd" href="#day/${x}">${dayLong(x)}</a><p class="rt">${range(g.s, g.e)} ${grade(g.grade)}</p><details><summary>${t('why')}</summary>${reasons(g)}</details>${actions(g, x)}</li>`;
  let shown = 5;
  const draw = () => {
    wins.length = 0;
    out.innerHTML = ok.length ? `<h2>${t('results')}</h2><ol class="res">${ok.slice(0, shown).map(li).join('')}</ol>${ok.length > shown ? `<button type="button" class="go" id="more">${t('more')} (${ok.length - shown})</button>` : ''}`
      : `<h2 class="nope">${t('noRes')}</h2><p>${t('widen')}</p>${near.length ? `<p>${t('nearest')}</p><ol class="res">${near.map(li).join('')}</ol>` : ''}`;
    if ($('#more')) $('#more').onclick = () => { shown += 10; draw(); };
  };
  draw();
}
