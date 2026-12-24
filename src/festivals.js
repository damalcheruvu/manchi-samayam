/* Festival and vratam rules, kept separate so a purohit can review or change them.
   m: lunar month 0-11 (Chaitra..Phalguna, amanta, never an adhika month); t: tithi 0-29 (0 = Shukla Padyami, 14 = Pournami, 29 = Amavasya).
   at: the part of the day the tithi must be running:
     rise  sunrise            early  a fifth of the way through daylight     noon  midday
     after afternoon          dusk   shortly after sunset                    mid   midnight
     evening  the day with more of the first fifth of the night
     moon  moonrise           dawn   about an hour and a half before sunrise
   If it runs at that time on two days the first is used, or the last with last:1. If on neither, the day it runs at
   sunrise ('early': the day it begins), or failing that the day it begins. */
(function (root, v) { if (typeof module === 'object' && module.exports) module.exports = v; else root.Festivals = v; })(typeof self !== 'undefined' ? self : this, {
  YEARLY: [
    { id: 'ugadi', m: 0, t: 0, at: 'rise' },
    { id: 'rama', m: 0, t: 8, at: 'noon' },
    { id: 'akshaya', m: 1, t: 2, at: 'early' },
    { id: 'narasimha', m: 1, t: 13, at: 'dusk' },
    { id: 'hanuman', m: 1, t: 24, at: 'rise' },
    { id: 'guru', m: 3, t: 14, at: 'rise' },
    { id: 'rakhi', m: 4, t: 14, at: 'early', last: 1 },
    { id: 'krishna', m: 4, t: 22, at: 'rise' },
    { id: 'vinayaka', m: 5, t: 3, at: 'noon' },
    { id: 'mahalaya', m: 5, t: 29, at: 'after' },
    { id: 'navaratri', m: 6, t: 0, at: 'rise' },
    { id: 'ashtami', m: 6, t: 7, at: 'rise' },
    { id: 'navami', m: 6, t: 8, at: 'after' },
    { id: 'dasara', m: 6, t: 9, at: 'after' },
    { id: 'atla', m: 6, t: 17, at: 'rise' },
    { id: 'naraka', m: 6, t: 28, at: 'dawn' },
    { id: 'diwali', m: 6, t: 29, at: 'dusk' },
    { id: 'nagula', m: 7, t: 3, at: 'noon' },
    { id: 'kartika', m: 7, t: 14, at: 'rise' },
    { id: 'subrahmanya', m: 8, t: 5, at: 'rise' },
    { id: 'vasanta', m: 10, t: 4, at: 'early' },
    { id: 'ratha', m: 10, t: 6, at: 'dawn' },
    { id: 'shivaratri', m: 10, t: 28, at: 'mid', also: 'dusk' }
  ],
  // every fortnight or month
  MONTHLY: [
    { id: 'eka', t: 10, at: 'rise', last: 1 }, { id: 'eka', t: 25, at: 'rise', last: 1 },
    { id: 'prad', t: 12, at: 'evening' }, { id: 'prad', t: 27, at: 'evening' },
    { id: 'san', t: 18, at: 'moon' }, { id: 'shi', t: 28, at: 'mid' },
    { id: 'pou', t: 14, at: 'rise' }, { id: 'ama', t: 29, at: 'rise' }
  ]
});
