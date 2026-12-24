/* Muhurtham rules, kept separate so a purohit can review or change them.
   Stars 0-26 (Ashwini..Revati). Tithis 0-29 (0 = Shukla Padyami, 14 = Pournami, 29 = Amavasya).
   Days 0-6 (Sunday..Saturday). Months 0-11 (Chaitra..Phalguna). Lagnas 0-11 (Mesha..Meena).
   panchaka: 2 Agni, 4 Raja, 6 Chora, 8 Roga (1 Mrityu is always refused).
   group: where it sits in the menu. major: a ceremony, judged most strictly.
   light: an everyday task with no rule of its own in the texts (sending an application, signing papers). It uses the general
   lists for good work, and an unsuitable day, star or tithi counts as one fault instead of ruling the time out. */
(function (root, v) { if (typeof module === 'object' && module.exports) module.exports = v; else root.Rules = v; })(typeof self !== 'undefined' ? self : this, (function () {
  const FIXED = [3, 11, 20, 25], SWIFT = [0, 7, 12], SOFT = [4, 13, 16, 26], MOVABLE = [6, 14, 21, 22, 23];
  const u = (...a) => [...new Set(a.flat())].sort((x, y) => x - y);
  const BEST7 = [1, 2, 4, 6, 9, 10, 12];                // Shukla 2,3,5,7,10,11,13
  const krishna = a => a.map(x => x + 15);
  const MWTF = [1, 3, 4, 5], DUAL_FIXED = [1, 2, 4, 5, 7, 8, 10, 11], ALL = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  // general list of good stars and weekdays (onlinejyotish.com lesson 117), plus Ashwini, which every per-work list includes
  const GENERAL = { stars: [0, 3, 4, 6, 7, 11, 12, 13, 14, 16, 20, 21, 22, 23, 25, 26], days: MWTF, panchaka: [2, 8], light: true };
  const both = a => u(a, krishna(a));
  return {
    BAD_TITHI: [0, 3, 7, 8, 13, 18, 22, 23, 27, 28, 29],
    SHOOLA: [3, 0, 2, 2, 1, 3, 0],                      // direction to avoid by weekday: 0 E, 1 S, 2 N, 3 W
    ACTIVITIES: [
      { id: 'apply', group: 'work', ...GENERAL },
      { id: 'interview', group: 'work', ...GENERAL },
      { id: 'job', group: 'work', stars: u(SWIFT, SOFT), days: [0, 3, 4, 5], panchaka: [4] },
      { id: 'study', group: 'work', stars: [0, 4, 5, 6, 7, 12, 13, 14, 21, 22, 23], days: [3, 4, 5], tithis: both([1, 2, 4, 5, 9, 10]), lagnas: ALL.filter(x => x % 3 !== 1), panchaka: [8] },
      { id: 'business', group: 'work', stars: u(FIXED, SWIFT, SOFT), days: [0, 1, 3, 4, 5, 6], lagnas: ALL.filter(x => x !== 10), panchaka: [2, 8] },
      { id: 'sign', group: 'money', ...GENERAL },
      { id: 'vehicle', group: 'money', stars: u(MOVABLE, SWIFT, SOFT), days: MWTF, panchaka: [2, 8] },
      { id: 'gold', group: 'money', stars: u(FIXED, SWIFT, SOFT, 6, 14), days: [3, 4, 5], panchaka: [] },
      { id: 'property', group: 'money', stars: [0, 3, 4, 6, 7, 11, 12, 14, 16, 20, 21, 22, 23, 25], days: [1, 3, 4, 6], panchaka: [2, 8] },
      { id: 'gruha', group: 'family', major: true, stars: u(FIXED, SOFT, 22, 23), days: [1, 3, 4, 5, 6], nightDays: [0, 2],
        tithis: u(BEST7, krishna([0, 1, 2, 4, 5, 6, 9])), months: { best: [1, 2, 10, 11], ok: [7, 8] }, lagnas: DUAL_FIXED, panchaka: [2, 4] },
      { id: 'naming', group: 'family', stars: u(FIXED, SWIFT, MOVABLE, 4, 16, 26), days: MWTF, tithis: u(BEST7, krishna([1, 2, 4, 6, 9, 10])), lagnas: DUAL_FIXED, beforeNoon: true, panchaka: [2, 8] },
      { id: 'akshara', group: 'family', stars: [0, 5, 6, 12, 13, 14, 16, 21, 26], days: MWTF, tithis: both([1, 2, 4, 6, 9, 10, 11]), lagnas: ALL.filter(x => x % 3 !== 1), uttarayana: true, panchaka: [8] },
      { id: 'travel', group: 'other', travel: true, stars: [0, 4, 6, 7, 12, 16, 21, 22, 26], days: MWTF, tithis: u(BEST7, 15, krishna([1, 2, 4, 6, 9, 10])), lagnas: ALL.slice(0, 10), panchaka: [6] },
      { id: 'other', group: 'other', ...GENERAL }
    ]
  };
})());
