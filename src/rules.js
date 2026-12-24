/* Muhurtham rules, kept separate so a purohit can review or change them.
   Stars 0-26 (Ashwini..Revati). Tithis 0-29 (0 = Shukla Padyami, 14 = Pournami, 29 = Amavasya).
   Days 0-6 (Sunday..Saturday). Months 0-11 (Chaitra..Phalguna). Lagnas 0-11 (Mesha..Meena).
   panchaka: 2 Agni, 4 Raja, 6 Chora, 8 Roga (1 Mrityu is always refused). */
(function (root, v) { if (typeof module === 'object' && module.exports) module.exports = v; else root.Rules = v; })(typeof self !== 'undefined' ? self : this, (function () {
  const FIXED = [3, 11, 20, 25], SWIFT = [0, 7, 12], SOFT = [4, 13, 16, 26], MOVABLE = [6, 14, 21, 22, 23];
  const u = (...a) => [...new Set(a.flat())].sort((x, y) => x - y);
  const BEST7 = [1, 2, 4, 6, 9, 10, 12];                // Shukla 2,3,5,7,10,11,13
  const krishna = a => a.map(x => x + 15);
  const MWTF = [1, 3, 4, 5], DUAL_FIXED = [1, 2, 4, 5, 7, 8, 10, 11], ALL = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  return {
    BAD_TITHI: [0, 3, 7, 8, 13, 18, 22, 23, 27, 28, 29],
    SHOOLA: [3, 0, 2, 2, 1, 3, 0],                      // direction to avoid by weekday: 0 E, 1 S, 2 N, 3 W
    ACTIVITIES: [
      { id: 'vehicle', stars: u(MOVABLE, SWIFT, SOFT), days: MWTF, panchaka: [2, 8] },
      { id: 'gruha', major: true, stars: u(FIXED, SOFT, 22, 23), days: [1, 3, 4, 5, 6], nightDays: [0, 2],
        tithis: u(BEST7, krishna([0, 1, 2, 4, 5, 6, 9])), months: { best: [1, 2, 10, 11], ok: [7, 8] }, lagnas: DUAL_FIXED, panchaka: [2, 4] },
      { id: 'travel', travel: true, stars: [0, 4, 6, 7, 12, 16, 21, 22, 26], days: MWTF, tithis: u(BEST7, 15, krishna([1, 2, 4, 6, 9, 10])), lagnas: ALL.slice(0, 10), panchaka: [6] },
      { id: 'business', stars: u(FIXED, SWIFT, SOFT), days: [0, 1, 3, 4, 5, 6], lagnas: ALL.filter(x => x !== 10), panchaka: [2, 8] },
      { id: 'naming', stars: u(FIXED, SWIFT, MOVABLE, 4, 16, 26), days: MWTF, tithis: u(BEST7, krishna([1, 2, 4, 6, 9, 10])), lagnas: DUAL_FIXED, beforeNoon: true, panchaka: [2, 8] },
      { id: 'property', stars: [0, 3, 4, 6, 7, 11, 12, 14, 16, 20, 21, 22, 23, 25], days: [1, 3, 4, 6], panchaka: [2, 8] }
    ]
  };
})());
