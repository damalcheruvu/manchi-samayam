/* Sun and Moon by the Surya Siddhanta, the text behind the traditional (Poorva Paddhati) panchangams.
   Constants are the text's own revolutions in a mahayuga. The steps (24-part sine table, epicycles that shrink) follow
   Reingold and Dershowitz, "Calendrical Calculations". Longitudes are sidereal, so no ayanamsa is needed.
   Takes and returns: t in epoch milliseconds, longitude in degrees. */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else root.Surya = f(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CIVIL_DAYS = 1577917828, SUN = 4320000, MOON = 57753336, MOON_APOGEE = 488203, SUN_APOGEE = 77 + 17 / 60;
  const KALI = 588465.5, UJJAIN = 75.7683333 / 360;                     // midnight at Ujjain, 18 Feb 3102 BCE (Julian day), and its longitude
  const RAD = Math.PI / 180, mod = (x, n) => ((x % n) + n) % n;
  const SINE = Array.from({ length: 25 }, (_, k) => { const e = 3438 * Math.sin(k * 3.75 * RAD); return Math.round(e + .215 * Math.sign(e) * Math.sign(Math.abs(e) - 1716)) / 3438; });
  const step = k => { k = mod(k, 96); return k <= 24 ? SINE[k] : k <= 48 ? SINE[48 - k] : k <= 72 ? -SINE[k - 48] : -SINE[96 - k]; };
  const sin = d => { const e = d / 3.75, f = Math.floor(e), x = e - f; return x * step(f + 1) + (1 - x) * step(f); };
  const arcsin = a => { if (a < 0) return -arcsin(-a); let p = 0; while (a > SINE[p]) p++; return p ? 3.75 * (p - 1 + (a - SINE[p - 1]) / (SINE[p] - SINE[p - 1])) : 0; };
  const mean = (d, rev) => mod(d * rev / CIVIL_DAYS, 1) * 360;
  /** Days since Kali Yuga began, with the udayantara correction: the part of the equation of time that comes from the
      tilt of the sun's path (24 degrees in the text; precession 54 seconds a year from Kali 3600). At most about 10 minutes. */
  const day = t => {
    const d = t / 864e5 + 2440587.5 + UJJAIN - KALI, L = (mean(d, SUN) + (d * SUN / CIVIL_DAYS - 3600) * 54 / 3600) * RAD;
    const ra = Math.atan2(Math.sin(L) * Math.cos(24 * RAD), Math.cos(L));
    return d + (mod((L - ra) / RAD + 180, 360) - 180) / 360;
  };
  const corrected = (m, apogee, size, shrink) => { const s = sin(m - apogee); return mod(m - arcsin(s * size / 360 * (1 - Math.abs(s) * shrink)), 360); };
  return {
    sun: t => corrected(mean(day(t), SUN), SUN_APOGEE, 14, 1 / 42),
    moon: t => { const d = day(t); return corrected(mean(d, MOON), 90 + mean(d, MOON_APOGEE), 32, 1 / 96); }
  };
});
