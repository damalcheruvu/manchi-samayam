/* Telugu panchangam engine, amanta months. Two methods, chosen with setMethod():
     drik   modern positions, Lahiri ayanamsa
     surya  traditional Surya Siddhanta sun and moon (src/surya.js). Sunrise, lagna, the other planets and eclipses stay modern.
   Times are epoch milliseconds. Indexes are 0-based unless stated. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../vendor/astronomy.browser.min.js'), require('./rules.js'), require('./festivals.js'), require('./surya.js'));
  else root.Engine = factory(root.Astronomy, root.Rules, root.Festivals, root.Surya);
})(typeof self !== 'undefined' ? self : this, function (A, Rules, Festivals, Surya) {
  'use strict';
  const RAD = Math.PI / 180, MIN = 6e4, HR = 36e5, DAY = 864e5, NAK = 360 / 27;
  const mod = (x, n) => ((x % n) + n) % n;

  // ---------- positions ----------
  // Lahiri ayanamsa plus nutation in longitude (positions below are "true of date", so both come off)
  const J = t => t / DAY + 2440587.5 - 2451545;             // days since J2000
  const meanAyan = t => 23.857092 + J(t) / 365.25 * 50.2882 / 3600;
  function ayan(t) {
    const d = J(t), om = (125.0445 - 0.0529538 * d) * RAD, L2 = 2 * (280.4665 + 0.98564736 * d) * RAD;
    return meanAyan(t) + (-17.2 * Math.sin(om) - 1.32 * Math.sin(L2)) / 3600;
  }
  const sunLon = t => A.SunPosition(new Date(t)).elon;
  const moonLon = t => A.EclipticGeoMoon(new Date(t)).lon;
  // sidereal sun and moon by the method in use; everything that depends on it is cached per method
  const METHODS = { drik: { sun: t => sunLon(t) - ayan(t), moon: t => moonLon(t) - ayan(t) }, surya: Surya };
  let method = 'drik';
  const setMethod = m => { method = m in METHODS ? m : 'drik'; }, getMethod = () => method;
  /** Runs f with another method, then puts the current one back. */
  const using = (m, f) => { const old = method; setMethod(m); try { return f(); } finally { method = old; } };
  const sidSun = t => METHODS[method].sun(t), sidMoon = t => METHODS[method].moon(t);
  const KIND = {
    tithi:  { step: 12,  n: 30, f: t => sidMoon(t) - sidSun(t) },
    karana: { step: 6,   n: 60, f: t => sidMoon(t) - sidSun(t) },
    nak:    { step: NAK, n: 27, f: sidMoon },
    yoga:   { step: NAK, n: 27, f: t => sidMoon(t) + sidSun(t) },
    rashi:  { step: 30,  n: 12, f: sidMoon }
  };
  const idx = (k, t) => Math.floor(mod(KIND[k].f(t), 360) / KIND[k].step) % KIND[k].n;

  function bisect(g, a, b, n) { // g(a) is the value to leave; returns first time it changes
    const v = g(a);
    for (let i = 0; i < n; i++) { const c = (a + b) / 2; if (g(c) === v) a = c; else b = c; }
    return b;
  }
  const BLOCK = 8 * DAY, cache = {};
  function crossings(k, b) {
    const key = method + k + b;
    if (cache[key]) return cache[key];
    const out = [], g = t => idx(k, t), step = 3 * HR;
    let t = b * BLOCK, v = g(t);
    for (const end = t + BLOCK; t < end; t += step) {
      const w = g(t + step);
      if (w !== v) { out.push({ t: bisect(g, t, t + step, 15), i: w }); v = w; }
    }
    return cache[key] = out;
  }
  /** Spans {i,s,e} of a limb overlapping [t0,t1]. */
  function spans(k, t0, t1) {
    const c = [];
    for (let b = Math.floor((t0 - 3 * DAY) / BLOCK); b <= Math.floor((t1 + 3 * DAY) / BLOCK); b++) c.push(...crossings(k, b));
    const out = [];
    for (let j = 0; j + 1 < c.length; j++) if (c[j + 1].t > t0 && c[j].t < t1) out.push({ i: c[j].i, s: c[j].t, e: c[j + 1].t });
    return out;
  }
  const at = (list, t) => list.find(x => t >= x.s && t < x.e);

  // ---------- civil time ----------
  const fmts = {};
  function parts(t, tz) {
    const f = fmts[tz] || (fmts[tz] = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }));
    const o = {}; for (const p of f.formatToParts(new Date(t))) o[p.type] = +p.value;
    return o;
  }
  function offset(t, tz) { const p = parts(t, tz); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(t / 1000) * 1000; }
  /** Epoch of a wall-clock time; date is 'YYYY-MM-DD', minutes counted from midnight. */
  function zoned(date, minutes, tz) {
    const [y, m, d] = date.split('-').map(Number), u = Date.UTC(y, m - 1, d) + minutes * MIN;
    let t = u - offset(u, tz); t = u - offset(t, tz); return t;
  }
  const iso = u => new Date(u).toISOString().slice(0, 10);
  const dateIn = (t, tz) => { const p = parts(t, tz); return iso(Date.UTC(p.year, p.month - 1, p.day)); };
  const addDays = (date, n) => iso(Date.parse(date + 'T00:00:00Z') + n * DAY);
  const weekday = date => new Date(date + 'T00:00:00Z').getUTCDay();

  // ---------- lagna ----------
  function lagnaLon(t, city) {
    const th = (A.SiderealTime(new Date(t)) * 15 + city.lon) * RAD, e = 23.4366 * RAD, ph = city.lat * RAD;
    return mod(Math.atan2(Math.cos(th), -(Math.sin(th) * Math.cos(e) + Math.tan(ph) * Math.sin(e))) / RAD - ayan(t), 360);
  }
  const lagnaIdx = (t, city) => Math.floor(lagnaLon(t, city) / 30);
  function lagnas(t0, t1, city) {
    const g = t => lagnaIdx(t, city), out = [], step = 10 * MIN;
    let s = t0, v = g(t0);
    for (let t = t0; t < t1; t += step) {
      const b = Math.min(t + step, t1), w = g(b);
      if (w !== v) { const x = bisect(g, t, b, 12); out.push({ i: v, s, e: x }); s = x; v = w; }
    }
    out.push({ i: v, s, e: t1 });
    return out;
  }

  // ---------- slow-moving facts ----------
  const sunRashi = t => Math.floor(mod(sidSun(t), 360) / 30);
  function masa(t, date) {                                   // t: any moment in the month; date: its civil date
    const sp = spans('tithi', t - 32 * DAY, t + 32 * DAY).filter(x => x.i === 0);
    const start = sp.filter(x => x.s <= t).pop(), next = sp.find(x => x.s > t);
    const a = sunRashi(start.s), b = sunRashi(next.s), i = (a + 1) % 12, adhika = a === b;
    const [y, m] = date.split('-').map(Number);
    const old = m <= 5 && (i >= 8 || (i === 0 && adhika));     // before Ugadi
    return { i, adhika, samvatsara: mod((old ? y - 1 : y) - 1987, 60) };
  }
  const geoLon = (b, t) => A.Ecliptic(A.GeoVector(b, new Date(t), true)).elon;
  const comb = {};
  /** Guru / Shukra moudhyam (combustion): within 11 deg, or 10 deg (8 when retrograde). */
  function moudhyam(t) {
    const k = Math.floor(t / DAY); if (comb[k]) return comb[k];
    const T = k * DAY + DAY / 2, sun = geoLon('Sun', T), sep = x => Math.abs(mod(x - sun + 180, 360) - 180);
    const v = geoLon('Venus', T), retro = mod(geoLon('Venus', T + DAY) - v + 180, 360) < 180;
    return comb[k] = { guru: sep(geoLon('Jupiter', T)) < 11, shukra: sep(v) < (retro ? 8 : 10) };
  }
  const ecl = {};
  function eclipses(year) {
    if (ecl[year]) return ecl[year];
    const out = [], end = Date.UTC(year + 1, 0, 1), from = new Date(Date.UTC(year, 0, 1));
    for (let e = A.SearchLunarEclipse(from); e.peak.date < end; e = A.NextLunarEclipse(e.peak)) if (e.kind !== 'penumbral') out.push(+e.peak.date);
    for (let e = A.SearchGlobalSolarEclipse(from); e.peak.date < end; e = A.NextGlobalSolarEclipse(e.peak)) out.push(+e.peak.date);
    return ecl[year] = out;
  }

  // ---------- one panchangam day (sunrise to sunrise) ----------
  const RAHU = [8, 2, 7, 5, 6, 4, 3], YAMA = [5, 4, 3, 2, 1, 7, 6], GULI = [7, 6, 5, 4, 3, 2, 1];
  const DURM = [[14], [9, 12], [4, -7], [8], [6, 12], [4, 9], [1, 2]]; // negative = night muhurta
  const VARJ = [[50], [24], [30], [40], [14], [21], [30], [20], [32], [30], [20], [18], [21], [20], [14], [14], [10], [14], [56, 20], [24], [20], [10], [10], [18], [16], [24], [30]];
  const AMRT = [42, 48, 54, 52, 38, 35, 54, 44, 56, 54, 44, 42, 45, 44, 38, 38, 34, 38, 44, 48, 44, 34, 34, 42, 40, 48, 54];
  const days = new Map();
  function day(date, city) {
    const key = method + date + city.lat + ',' + city.lon + city.tz;
    if (days.has(key)) return days.get(key);
    if (days.size > 1500) days.clear();
    const obs = new A.Observer(city.lat, city.lon, 0), find = (dir, t, lim) => { const x = A.SearchRiseSet('Sun', obs, dir, new Date(t), lim); return x && +x.date; };
    const rise = find(1, zoned(date, 0, city.tz), 1), set = rise && find(-1, rise, 1), next = set && find(1, set, 1);
    let d = null;
    if (rise && set && next && next - rise < 1.2 * DAY) {
      const w = weekday(date), p8 = (set - rise) / 8, m = (set - rise) / 15, n = (next - set) / 15;
      const eighth = k => ({ s: rise + (k - 1) * p8, e: rise + k * p8 });
      const nak = spans('nak', rise, next);
      const ghati = (x, g, id) => { const L = (x.e - x.s) / 60; return { id, s: x.s + g * L, e: x.s + (g + 4) * L }; };
      const inDay = x => x.e > rise && x.s < next;
      const wide = spans('nak', rise - DAY, next + DAY);
      d = {
        date, city, rise, set, next, vara: w, nak,
        tithi: spans('tithi', rise, next), yoga: spans('yoga', rise, next), karana: spans('karana', rise, next), rashi: spans('rashi', rise, next),
        avoid: [
          { id: 'rahu', ...eighth(RAHU[w]) }, { id: 'yama', ...eighth(YAMA[w]) }, { id: 'gulika', ...eighth(GULI[w]) },
          ...DURM[w].map(k => k > 0 ? { id: 'durm', s: rise + (k - 1) * m, e: rise + k * m } : { id: 'durm', s: set + (-k - 1) * n, e: set - k * n }),
          ...wide.flatMap(x => VARJ[x.i].map(g => ghati(x, g, 'varj'))).filter(inDay)
        ].sort((a, b) => a.s - b.s),
        amrita: wide.map(x => ghati(x, AMRT[x.i], 'amrita')).filter(inDay),
        abhijit: w === 3 ? null : { s: rise + 7 * m, e: rise + 8 * m },
        masa: masa(rise, date), moudhyam: moudhyam(rise),
        dhanur: sunRashi(rise) === 8, uttarayana: [9, 10, 11, 0, 1, 2].includes(sunRashi(rise)), sankranti: sunRashi(rise) !== sunRashi(next)
      };
    }
    days.set(key, d);
    return d;
  }

  // ---------- people ----------
  /** star 0-26, pada 0-3 or null -> possible moon signs */
  const rashisOf = p => p.pada == null ? [...new Set([0, 1, 2, 3].map(q => Math.floor((p.star * 4 + q) / 9)))] : [Math.floor((p.star * 4 + p.pada) / 9)];
  const tara = (star, now) => mod(now - star, 27) % 9; // 0 Janma .. 8 Parama Mitra

  // ---------- judging a moment ----------
  const PART_YOGA = { 0: 3, 5: 6, 8: 5, 9: 6, 12: 9, 14: 9, 18: 30 }; // ghatis to skip at the start
  const isVishti = k => k >= 1 && k <= 56 && (k - 1) % 7 === 6;
  /** Returns {block, fail, minor, good}: arrays of {id, ...details}. */
  function judge(t, d, L, act, people, opt) {
    const r = { block: [], fail: [], minor: [], good: [] }, w = d.vara, isDay = t >= d.rise && t < d.set;
    for (const a of d.avoid) if (t >= a.s && t < a.e) (a.id === 'gulika' ? r.minor : r.block).push({ id: a.id, e: a.e });
    const T = at(d.tithi, t), N = at(d.nak, t), Y = at(d.yoga, t), K = at(d.karana, t), M = at(d.rashi, t), lg = at(L, t);
    const gh = x => (t - x.s) / (x.e - x.s) * 60;
    if (isVishti(K.i)) r.block.push({ id: 'bhadra', e: K.e });
    if (Y.i === 16 || Y.i === 26) r.block.push({ id: 'yoga', i: Y.i, e: Y.e });
    else if (Y.i in PART_YOGA && gh(Y) < PART_YOGA[Y.i]) r.minor.push({ id: 'yogaPart', i: Y.i });

    const tn = T.i % 15 + 1;                                  // 1..15 within the paksha
    const tOK = act.tithis ? act.tithis.includes(T.i) : !Rules.BAD_TITHI.includes(T.i);
    if (!tOK || (tn === 6 && gh(T) < 9) || (tn === 12 && gh(T) < 10)) r.fail.push({ id: 'tithi', i: T.i });
    else r.good.push({ id: 'tithi', i: T.i });
    (act.stars.includes(N.i) ? r.good : r.fail).push({ id: 'star', i: N.i });
    const wOK = act.days.includes(w) || (act.nightDays && !isDay && act.nightDays.includes(w));
    (wOK ? r.good : r.fail).push({ id: 'vara', i: w });

    if (act.months) {
      if (d.masa.adhika) r.fail.push({ id: 'adhika' });
      else if (act.months.best.includes(d.masa.i)) r.good.push({ id: 'masa', i: d.masa.i });
      else if (act.months.ok.includes(d.masa.i)) r.minor.push({ id: 'masaOk', i: d.masa.i });
      else r.fail.push({ id: 'masa', i: d.masa.i });
      if (d.dhanur) r.fail.push({ id: 'dhanur' });
      if (d.moudhyam.guru) r.fail.push({ id: 'guru' });
      if (d.moudhyam.shukra) r.fail.push({ id: 'shukra' });
    }
    if (act.uttarayana && !d.uttarayana) r.fail.push({ id: 'dakshina' });
    if (d.sankranti) r.fail.push({ id: 'sankranti' });
    const near = eclipses(new Date(t).getUTCFullYear()).some(e => Math.abs(e - t) < (act.major ? 3.5 : 0.75) * DAY);
    if (near) (act.major ? r.fail : r.minor).push({ id: 'eclipse' });
    if (act.beforeNoon && t >= (d.rise + d.set) / 2) r.fail.push({ id: 'noon' });

    const soft = act.major ? r.fail : r.minor;
    if (act.lagnas && !act.lagnas.includes(lg.i)) r.fail.push({ id: 'lagna', i: lg.i });
    else if (act.lagnas) r.good.push({ id: 'lagna', i: lg.i });
    const mh = mod(M.i - lg.i, 12) + 1;
    if (mh === 6 || mh === 8 || mh === 12) soft.push({ id: 'moonLagna', h: mh });
    if ((lg.i % 4 === 3 && lg.e - t < 12 * MIN) || (lg.i % 4 === 0 && t - lg.s < 12 * MIN && lg.s > d.rise)) soft.push({ id: 'gandanta' });
    const pk = (T.i + 1 + w + 1 + N.i + 1 + lg.i + 1) % 9;
    if (pk === 1) r.fail.push({ id: 'panchaka', i: pk }); else if (act.panchaka.includes(pk)) soft.push({ id: 'panchaka', i: pk });

    if (act.travel && opt && opt.dir != null) {
      if (Rules.SHOOLA[w] === opt.dir && ![0, 7, 12, 16].includes(N.i)) r.fail.push({ id: 'shoola', dir: opt.dir });
      if (opt.dir === 1 && N.i >= 22) r.fail.push({ id: 'south', i: N.i });
    }
    people.forEach((p, who) => {
      const ta = tara(p.star, N.i);
      ([0, 2, 4, 6].includes(ta) ? r.fail : r.good).push({ id: 'tara', i: ta, who });
      const hs = rashisOf(p).map(x => mod(M.i - x, 12) + 1), waxing = T.i < 15;
      const bad = hs.find(h => [4, 8, 12].includes(h)), mid = hs.find(h => [2, 5, 9].includes(h) && !waxing);
      if (bad) r.fail.push({ id: 'chandra', h: bad, who }); else if (mid) r.minor.push({ id: 'chandra', h: mid, who }); else r.good.push({ id: 'chandra', h: hs[0], who });
      if (rashisOf(p).some(x => mod(lg.i - x, 12) === 7)) soft.push({ id: 'lagna8', who });
    });
    const faults = r.fail.length + r.minor.length;
    r.grade = r.block.length ? 0 : act.light ? Math.max(1, 4 - faults) : r.fail.length ? 1 : r.minor.length > 1 ? 2 : r.minor.length ? 3 : 4;
    r.lagna = lg.i;
    return r;
  }

  /** Judged stretches covering [a,b] within one panchangam day; neighbours with the same verdict are merged. */
  function stretches(d, act, people, opt, a, b) {
    a = Math.max(a, d.rise); b = Math.min(b, d.next);
    if (b - a < MIN) return [];
    const L = lagnas(d.rise, d.next, d.city), cut = new Set([a, b]), add = t => { if (t > a && t < b) cut.add(t); };
    for (const l of [d.tithi, d.nak, d.yoga, d.karana, d.rashi, d.avoid, L]) for (const x of l) { add(x.s); add(x.e); }
    for (const x of d.tithi) { const u = (x.e - x.s) / 60; if (x.i % 15 === 5) add(x.s + 9 * u); if (x.i % 15 === 11) add(x.s + 10 * u); }
    for (const x of d.yoga) if (x.i in PART_YOGA) add(x.s + PART_YOGA[x.i] * (x.e - x.s) / 60);
    for (const x of L) { if (x.i % 4 === 3) add(x.e - 12 * MIN); if (x.i % 4 === 0) add(x.s + 12 * MIN); }
    add(d.set); add((d.rise + d.set) / 2);
    const c = [...cut].sort((x, y) => x - y), out = [];
    for (let j = 0; j + 1 < c.length; j++) {
      const v = judge((c[j] + c[j + 1]) / 2, d, L, act, people, opt), key = v.grade + JSON.stringify([v.block, v.fail, v.minor].map(z => z.map(q => q.id + (q.i ?? q.h ?? '') + (q.who ?? ''))));
      const last = out[out.length - 1];
      if (last && last.key === key) { last.e = c[j + 1]; if (!last.lagnas.includes(v.lagna)) last.lagnas.push(v.lagna); }
      else out.push({ s: c[j], e: c[j + 1], key, lagnas: [v.lagna], d, ...v });
    }
    return out;
  }

  /** Judged stretches for a calendar date between opt.from and opt.to (minutes, from=null means sunrise). */
  function plan(date, city, act, people, opt) {
    const d = day(date, city); if (!d) return null;
    const a = opt.from == null ? d.rise : zoned(date, opt.from, city.tz), b = zoned(date, opt.to, city.tz);
    const prev = a < d.rise ? day(addDays(date, -1), city) : null;
    return [...(prev ? stretches(prev, act, people, opt, a, Math.min(b, d.rise)) : []), ...stretches(d, act, people, opt, a, b)];
  }
  const inDay = x => +(x.s >= x.d.rise && x.s < x.d.set);
  /** Usable windows, best first (daytime before night when otherwise equal). Whole minutes, never spilling into a bad period. */
  function windows(list, after, minLen = 20) {
    return list.filter(x => x.grade > 0).map(x => ({ ...x, s: Math.ceil(Math.max(x.s, after || 0) / MIN) * MIN, e: Math.floor(x.e / MIN) * MIN }))
      .filter(x => x.e - x.s >= minLen * MIN)
      .sort((x, y) => y.grade - x.grade || (x.grade === 1 ? x.fail.length - y.fail.length : 0) || x.minor.length - y.minor.length || inDay(y) - inDay(x) || (y.e - y.s) - (x.e - x.s));
  }

  // ---------- birth and jathakam ----------
  const BODIES = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
  /** Sidereal longitudes (Sun and Moon by the method in use, the others always modern): 0 Sun .. 6 Saturn, 7 Rahu, 8 Ketu (mean nodes). */
  function planets(t) {
    const lon = (b, x) => b === 'Moon' ? moonLon(x) : b === 'Sun' ? sunLon(x) : geoLon(b, x);
    const out = BODIES.map(b => ({ lon: mod(b === 'Moon' ? sidMoon(t) : b === 'Sun' ? sidSun(t) : lon(b, t) - ayan(t), 360), retro: mod(lon(b, t + DAY / 4) - lon(b, t) + 180, 360) < 180 }));
    const T = J(t) / 36525, rahu = mod(125.0445479 - 1934.1362891 * T + 0.0020754 * T * T - meanAyan(t), 360);
    out.push({ lon: rahu, retro: true }, { lon: mod(rahu + 180, 360), retro: true });
    return out;
  }
  const starOf = lon => { const q = Math.floor(lon / (NAK / 4)); return { star: q >> 2, pada: q & 3, rashi: Math.floor(lon / 30), navamsa: Math.floor(lon / (10 / 3)) % 12 }; };

  // ---------- Shani and Guru against a birth rashi (gochara) ----------
  // Fastest daily movement, a little over the true figure, so a step can never jump across a whole rashi change of a day or more
  const SLOW = { Jupiter: .25, Saturn: .135 };
  /** Stays of Jupiter or Saturn in each rashi between two moments: [{i, s, e}]. Modern positions, the same in both methods. */
  function transits(body, t0, t1) {
    const lon = t => mod(geoLon(body, t) - ayan(t), 360), g = t => Math.floor(lon(t) / 30), out = []; let s = t0, t = t0, v = g(t0);
    while (t < t1) {
      const x = lon(t) % 30, b = Math.min(t1, t + Math.max(1, Math.min(x, 30 - x) / SLOW[body]) * DAY), n = g(b);
      if (n !== v) { const e = bisect(g, t, b, 16); out.push({ i: v, s, e }); s = e; v = n; }
      t = b;
    }
    out.push({ i: v, s, e: t1 }); return out;
  }
  const house = (i, rashi) => mod(i - rashi, 12) + 1;
  /** The running or next period when a planet is in the given houses from a rashi. A planet that turns back can leave for some months and return:
      parts holds each stay, and stays less than `join` days apart count as one period. */
  function period(list, rashi, houses, now, join = 0) {
    const all = [];
    for (const x of list) {
      const h = house(x.i, rashi); if (!houses.includes(h)) continue;
      const p = all[all.length - 1], y = p && p[p.length - 1];
      if (p && x.s - y.e <= join * DAY) { if (x.s === y.e) y.e = x.e; else p.push({ s: x.s, e: x.e }); } else all.push([{ s: x.s, e: x.e }]);
    }
    const p = all.find(q => q[q.length - 1].e > now); if (!p) return null;
    return { parts: p, s: p[0].s, e: p[p.length - 1].e, started: p[0].s <= now, on: p.some(x => x.s <= now && now < x.e) };
  }
  let slow = null;
  /** Shani and Guru from a birth rashi: which house each is in now, and when the periods people ask about run. */
  function gochara(rashi, now) {
    const k = Math.floor(now / DAY); if (!slow || slow.k !== k) slow = { k, shani: transits('Saturn', now - 9 * 365.25 * DAY, now + 33 * 365.25 * DAY), guru: transits('Jupiter', now - 2 * 365.25 * DAY, now + 5 * 365.25 * DAY) };
    const next = l => l.filter(x => x.s > now).slice(0, 2).map(x => ({ rashi: x.i, house: house(x.i, rashi), s: x.s, e: x.e })), sh = at(slow.shani, now), gu = at(slow.guru, now), run = (hs, l = slow.shani, j = 400) => period(l, rashi, hs, now, j);
    return { shani: { rashi: sh.i, house: house(sh.i, rashi), until: sh.e, next: next(slow.shani) }, guru: { rashi: gu.i, house: house(gu.i, rashi), until: gu.e, next: next(slow.guru) }, sadeSati: run([12, 1, 2]), ashtama: run([8]), ardha: run([4]), guruBala: run([2, 5, 7, 9, 11], slow.guru, 0) };
  }

  /** When a star (and padam, if given) last or next ran, nearest to moment t: {s, e}. */
  function starNear(star, pada, t) {
    const gap = x => t < x.s ? x.s - t : t > x.e ? t - x.e : 0, x = spans('nak', t - 28 * DAY, t + 28 * DAY).filter(q => q.i === star).sort((a, b) => gap(a) - gap(b))[0];
    if (pada == null) return { s: x.s, e: x.e };
    const f = z => Math.floor(mod(KIND.nak.f(z) - star * NAK, 360) / (NAK / 4)), edge = k => { let a = x.s + 2 * MIN, b = x.e - 2 * MIN; for (let i = 0; i < 14; i++) { const c = (a + b) / 2; if (f(c) < k) a = c; else b = c; } return b; };
    return { s: pada === 0 ? x.s : edge(pada), e: pada === 3 ? x.e : edge(pada + 1) };
  }

  // Vimshottari: Ketu, Shukra, Ravi, Chandra, Kuja, Rahu, Guru, Shani, Budha
  const DASHA_YEARS = [7, 20, 6, 10, 7, 18, 16, 19, 17], DASHA_PLANET = [8, 5, 0, 1, 2, 7, 4, 6, 3], YEAR = 365.25 * DAY;
  const starLord = star => DASHA_PLANET[star % 9];
  /** Nine periods from birth, each {planet, s, e, sub:[{planet,s,e}]}; the first began before birth. */
  function dashas(moon, t) {
    const q = moon / NAK, first = Math.floor(q) % 9, out = [];
    let s = t - (q % 1) * DASHA_YEARS[first] * YEAR;
    for (let i = 0; i < 9; i++) {
      const k = (first + i) % 9, len = DASHA_YEARS[k] * YEAR, sub = [];
      for (let j = 0, x = s; j < 9; j++) { const m = (k + j) % 9, e = x + len * DASHA_YEARS[m] / 120; sub.push({ planet: DASHA_PLANET[m], s: x, e }); x = e; }
      out.push({ planet: DASHA_PLANET[k], s, e: s + len, sub }); s += len;
    }
    return out;
  }
  /** The panchangam day a moment belongs to (before sunrise is still the previous day). */
  function dayAt(t, city) { const date = dateIn(t, city.tz), d = day(date, city); return d && t < d.rise ? day(addDays(date, -1), city) : d; }

  /** minutes = null when the birth time is unknown: returns only the possible stars. */
  function birth(date, minutes, city) {
    if (minutes == null) {
      const a = zoned(date, 0, city.tz), b = zoned(date, 1440, city.tz);
      return { options: spans('nak', a, b).map(x => ({ star: x.i, s: Math.max(x.s, a), e: Math.min(x.e, b) })) };
    }
    const t = zoned(date, minutes, city.tz), sp = spans('nak', t, t + 1)[0], pl = planets(t), moon = pl[1].lon, lagna = lagnaLon(t, city), d = dayAt(t, city), T = spans('tithi', t, t + 1)[0];
    const L = lagnas(t - 15 * MIN, t + 15 * MIN, city);
    return {
      ...starOf(moon), t, planets: pl.map(p => ({ ...p, ...starOf(p.lon) })), lagna: { lon: lagna, ...starOf(lagna) }, dashas: dashas(moon, t),
      tithi: T.i, vara: d ? d.vara : null, masa: masa(t, date),
      edge: Math.min(t - sp.s, sp.e - t) < 45 * MIN ? (t - sp.s < sp.e - t ? mod(sp.i - 1, 27) : (sp.i + 1) % 27) : null,
      lagnaEdge: L.length > 1 ? L.map(x => x.i).find(i => i !== Math.floor(lagna / 30)) : null
    };
  }
  /** Next date on which a tithi of a lunar month is running at sunrise (or, if it misses every sunrise, the day it begins). */
  function tithiDay(m, tithi, from, city) {
    const t0 = zoned(from, 0, city.tz);
    for (const x of spans('tithi', t0, t0 + 400 * DAY)) {
      if (x.i !== tithi) continue;
      const mid = (x.s + x.e) / 2, k = masa(mid, dateIn(mid, city.tz));
      if (k.i !== m || k.adhika) continue;
      for (const dt of [dateIn(x.s, city.tz), dateIn(x.e, city.tz)]) { const d = day(dt, city); if (d && d.rise >= x.s && d.rise < x.e && dt >= from) return dt; }
      const dt = dateIn(x.s, city.tz); if (dt >= from) return dt;
    }
    return null;
  }

  // ---------- festivals and vratams ----------
  const riseMoon = {};
  function moonrise(d) {
    const k = d.date + d.city.lat + ',' + d.city.lon; if (k in riseMoon) return riseMoon[k];
    const x = A.SearchRiseSet('Moon', new A.Observer(d.city.lat, d.city.lon, 0), 1, new Date(d.set - 3 * HR), 1);
    return riseMoon[k] = x ? +x.date : null;
  }
  const POINT = {
    rise: d => d.rise, early: d => d.rise + (d.set - d.rise) / 5, noon: d => (d.rise + d.set) / 2, after: d => d.rise + (d.set - d.rise) * .7,
    dusk: d => d.set + 10 * MIN, mid: d => (d.set + d.next) / 2, moon: moonrise, dawn: d => d.rise - 1.5 * HR
  };
  /** The day {date} on which tithi span x is observed under rule r. */
  function observed(x, r, city) {
    const c = []; let begins = null, dawn = null, most = 0, longest = null;
    for (let dt = addDays(dateIn(x.s, city.tz), -1), end = dateIn(x.e, city.tz); dt <= end; dt = addDays(dt, 1)) {
      const d = day(dt, city); if (!d) continue;
      if (x.s >= d.rise && x.s < d.next) begins = dt;
      if (!dawn && d.rise >= x.s && d.rise < x.e) dawn = dt;
      if (r.at === 'evening') { const len = Math.min(x.e, d.set + (d.next - d.set) / 5) - Math.max(x.s, d.set); if (len > 0 && len >= most) { most = len; longest = dt; } continue; }
      const p = POINT[r.at](d); if (p != null && p >= x.s && p < x.e) c.push(d);
    }
    const best = r.also ? c.filter(d => { const p = POINT[r.also](d); return p >= x.s && p < x.e; }) : [], l = best.length ? best : c;
    return l.length ? l[r.last ? l.length - 1 : 0].date : longest || (r.at === 'early' ? begins : dawn) || begins;
  }
  /** Festivals and vratams [{id, date, yearly}] with from <= date <= to, in date order. */
  /** Region whose festival customs apply: 'telugu' or 'kannada'. */
  let custom = {};
  const setRegion = r => { custom = r === 'kannada' ? Festivals.KANNADA : {}; };
  function festivals(from, to, city) {
    const out = [], t0 = zoned(from, 0, city.tz) - 3 * DAY, t1 = zoned(to, 1440, city.tz) + 9 * DAY, add = (id, date, yearly) => { if (date && date >= from && date <= to) out.push({ id, date, yearly }); };
    for (const x of spans('tithi', t0, t1)) {
      const yr = Festivals.YEARLY.filter(r => r.t === x.i), mo = Festivals.MONTHLY.filter(r => r.t === x.i), k = yr.length || x.i === 10 || x.i === 14 ? masa((x.s + x.e) / 2, dateIn(x.s, city.tz)) : null;
      if (k && !k.adhika) {
        for (const r of yr) if (r.m === k.i) add(r.id, observed(x, { ...r, ...custom[r.id] }, city), true);
        if (x.i === 14 && k.i === 4) { let f = observed(x, { at: 'rise' }, city); if (f && custom.varalakshmi) f = addDays(f, -1); while (f && weekday(f) !== 5) f = addDays(f, -1); add('varalakshmi', f, true); }
        if (x.i === 14 && k.i === 11) { const h = holika(x, city); add('kama', h, true); if (h) add('holi', addDays(h, 1), true); }
      }
      for (const r of mo) {
        let date = observed(x, r, city), id = r.id, yearly = false;
        if (id === 'eka' && date) {                                // if Dwadashi misses the next sunrise, the fast moves a day earlier
          const d = day(date, city), n = d && day(addDays(date, 1), city);
          if (n && d.rise >= x.s && spans('tithi', n.rise, n.rise + 1)[0].i % 15 === 12) date = addDays(date, -1);
        }
        if (x.i === 10) { const d = date && day(date, city); if (d && d.dhanur) { id = 'mukkoti'; yearly = true; } else if (!k.adhika && k.i === 3) { id = 'toli'; yearly = true; } }
        if (!(id === 'shi' && masa((x.s + x.e) / 2, dateIn(x.s, city.tz)).i === 10)) add(id, date, yearly);
      }
    }
    for (let y = +from.slice(0, 4); y <= +to.slice(0, 4); y++) {   // the sun enters Makara; after sunset counts as the next day
      let a = Date.UTC(y, 0, 10), b = Date.UTC(y, 0, 20); if (sunRashi(a) !== 8) continue;
      const t = bisect(sunRashi, a, b, 24), dt = dateIn(t, city.tz), d = day(dt, city), s = d && t >= d.set ? addDays(dt, 1) : dt;
      add('bhogi', addDays(s, -1), true); add('sankranti', s, true); add('kanuma', addDays(s, 1), true);
    }
    return out.sort((p, q) => p.date < q.date ? -1 : p.date > q.date ? 1 : q.yearly - p.yearly);
  }
  /** Kamadahanam: Pournami evening; the next evening if Bhadra fills the night and Pournami lasts through most of the next day. */
  function holika(x, city) {
    const date = observed(x, { at: 'dusk' }, city), d = date && day(date, city), n = d && day(addDays(date, 1), city);
    return n && x.s + (x.e - x.s) / 2 > POINT.mid(d) && x.e > n.rise + (n.set - n.rise) * .875 ? n.date : date;
  }

  /** Aadayam, vyayam, rajapujyam and avamanam for a rashi, as Telugu panchangams print them for the year that begins at Ugadi.
      Income counts the Ashtottari years of the rashi's lord and of the year's king (the lord of the weekday of Ugadi); respect counts the
      rashi's number and the king's. x3 +5, divided by 15 or 7: the remainder is the first figure, and the quotient treated the same way the
      second. When nothing remains, panchangams differ on the quotient for avamanam, so both are given. Always by the traditional method
      and Hyderabad, so the figures are the same for everyone. test.js compares it with printed tables for five years. */
  const YEARS_OF = [6, 15, 8, 17, 19, 21, 10], LORD_DAY = [2, 5, 3, 1, 0, 3, 5, 2, 4, 6, 6, 4], ugadis = {};
  const ugadiOf = y => ugadis[y] || (ugadis[y] = using('surya', () => festivals(`${y}-03-01`, `${y}-04-30`, { lat: 17.385, lon: 78.4867, tz: 'Asia/Kolkata' }).find(f => f.id === 'ugadi').date));
  function ugadiFigures(date) {
    let y = +date.slice(0, 4); if (date < ugadiOf(y)) y--;
    const king = YEARS_OF[weekday(ugadiOf(y))], step = (z, m) => (z * 3 + 5) % m || m;
    return { from: ugadiOf(y), next: ugadiOf(y + 1), samvatsara: mod(y - 1987, 60), rashis: LORD_DAY.map((l, r) => {
      const a = (YEARS_OF[l] + king) * 3 + 5, b = (r + 1 + king) * 3 + 5, k = Math.floor(b / 7);
      return { income: a % 15 || 15, expense: step(Math.floor(a / 15), 15), respect: b % 7 || 7, disrespect: b % 7 ? [step(k, 7)] : [step(k, 7), step(k - 1, 7)] };
    }) };
  }

  return { setRegion, setMethod, getMethod, using, festivals, ugadiFigures, starNear, day, dayAt, plan, windows, birth, planets, transits, gochara, dashas, starLord, starOf, tithiDay, spans, zoned, dateIn, addDays, weekday, tara, rashisOf, lagnas, isVishti, moudhyam, at, parts, MIN, DAY };
});
