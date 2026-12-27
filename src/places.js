/* Finds a town or village by name: typed in English, Telugu or Kannada letters, with everyday misspellings.
   Names are compared by sound: long and short vowels, h after a consonant, w and v, and doubled letters count as the same. */
const Places = (() => {
  const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ø/g, 'o').replace(/ł/g, 'l').normalize('NFC');
  // Telugu and Kannada letters sit in the same order in Unicode, so one table serves both
  const VOWEL = { 5: 'a', 6: 'a', 7: 'i', 8: 'i', 9: 'u', 10: 'u', 11: 'ru', 14: 'e', 15: 'e', 16: 'ai', 18: 'o', 19: 'o', 20: 'au' }, SIGN = { 62: 'a', 63: 'i', 64: 'i', 65: 'u', 66: 'u', 67: 'ru', 68: 'ru', 70: 'e', 71: 'e', 72: 'ai', 74: 'o', 75: 'o', 76: 'au' };
  const CONS = 'kkggnccjjnttddnttddn.ppbbmyrrlllvsssh';
  /** Telugu or Kannada letters as English ones; anything else is left alone. */
  function roman(s) {
    if (!/[\u0C00-\u0CFF]/.test(s)) return s;
    let out = '', open = false;                                              // open: a consonant still waiting for its vowel
    for (const ch of s) {
      const n = ch.charCodeAt(0), o = n >= 0xC00 && n <= 0xCFF ? n & 127 : -1, c = o >= 21 && o <= 57 ? CONS[o - 21] : { 88: 'c', 89: 'j', 90: 'r', 94: 'p' }[o];
      if (o < 0) { if (n === 0x200C || n === 0x200D) continue; out += (open ? 'a' : '') + ch; open = false; }
      else if (c) { out += (open ? 'a' : '') + c; open = true; }
      else if (SIGN[o]) { out += SIGN[o]; open = false; } else if (o === 77) open = false;
      else { if (open) out += 'a'; open = false; out += VOWEL[o] || (o === 2 ? 'M' : ''); }
    }
    return (out + (open ? 'a' : '')).replace(/M(?=[a-z])/g, 'n').replace(/M/g, 'm').replace(/c/g, 'ch');
  }
  /** How a name sounds, roughly. */
  const sound = s => roman(plain(s)).replace(/[^a-z]/g, '').replace(/chh?/g, 'C').replace(/ck|q/g, 'k').replace(/c(?=[eiy])/g, 's').replace(/c/g, 'k').replace(/C/g, 'c').replace(/x/g, 'ks').replace(/z/g, 'j').replace(/w/g, 'v').replace(/ph|f/g, 'p')
    .replace(/([bdgjkpst])h/g, '$1').replace(/(?<=.)h(?=[^aeiouy])/g, '').replace(/(?<=[^aeiou])y(?=[^aeiou])/g, 'ai').replace(/ee|ie/g, 'i').replace(/oo|ou/g, 'u').replace(/(.)\1+/g, '$1').replace(/m(?=[bp])/g, 'n').replace(/(?<=..[^aeiou])[au]$/, '');
  /** The first letter and the consonants of a sound. */
  const bones = k => k.slice(0, 1).replace(/[aeiou]/, 'a') + k.slice(1).replace(/[aeiouyh]/g, '');
  const group = c => 'ckqsx'.includes(c) ? 'k' : 'vw'.includes(c) ? 'v' : 'pf'.includes(c) ? 'p' : 'jz'.includes(c) ? 'j' : 'aeiou'.includes(c) ? 'a' : c;
  function apart(a, b, most) {                                               // edits between two words, or more than `most`
    if (Math.abs(a.length - b.length) > most) return most + 1;
    let p = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(p[j] + 1, n[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (Math.min(...n) > most) return most + 1; p = n; }
    return p[b.length];
  }
  /** Reads places.txt (its format is explained in tools/places.js). */
  function read(text) {
    const out = []; let state = '', mandal = '', district = '';
    for (const l of text.split('\n')) {
      if (l[0] === '=') state = l.slice(1); else if (l[0] === '+') [mandal, district] = l.slice(1).split('|');
      else if (l) { const name = l.slice(l[4] === '*' ? 5 : 4); out.push({ name, town: l[4] === '*' ? 2 : +(name === mandal), region: [mandal, district, state].filter((x, i, a) => x && x !== name && a.indexOf(x) === i).join(', '), cc: 'IN', lat: +(11 + parseInt(l.slice(0, 2), 36) / 100).toFixed(2), lon: +(74 + parseInt(l.slice(2, 4), 36) / 100).toFixed(2), tz: 'Asia/Kolkata' }); }
    }
    return out;
  }
  /** Best matches first: [{c, tier}], tier 0 exact, up to 3 the name begins that way, 4 and 5 it is inside the name, 6 and 7 it sounds alike.
      A part after a comma narrows the area: "Kothapalle, Pakala". When equally good, the first list comes first, then towns, then mandal centres. */
  function search(q, lists, also = {}) {
    const [p, ...area] = plain(q).split(',').map(s => s.trim()), hits = []; if (!p) return hits;
    const k = sound(p), b = bones(k), g = group(k[0] || p[0]), most = k.length >= 8 ? 2 : k.length >= 5 ? 1 : 0;
    const every = f => { let n = 0; for (const list of lists) for (const c of list) { if (!c.key) { c.key = plain(c.name); c.also = c.cc === 'IN' && also[c.name] || ''; } if (!area.every(a => plain(c.region).includes(a))) continue; const t = f(c); if (t) hits.push({ c, tier: t[0], far: t[1] || 0, n: n++ + (list === lists[0] ? 0 : 3e5 - 1e5 * c.town) }); } };
    const heard = c => group(c.key[0]) === g ? c.snd ??= sound(c.key) : '';
    every(c => {
      if (c.key === p || c.also === p) return [0];
      if (c.key.startsWith(p) || c.also.startsWith(p)) return [2];
      const s = k.length > 2 && heard(c); if (s && s === k || c.also && k.length > 2 && sound(c.also) === k) return [1]; if (s && s.startsWith(k)) return [3];
      const i = p.length > 2 ? c.key.indexOf(p) : -1; return i > 0 ? [c.key[i - 1] === ' ' ? 4 : 5] : null;
    });
    if (hits.filter(h => h.tier < 4).length < 3 && k.length > 3) {
      const got = new Set(hits.map(h => h.c));
      every(c => { if (got.has(c)) return null; const s = heard(c); if (!s) return null; const far = Math.min(apart(k, s, most), c.also ? apart(k, sound(c.also), most) : 9), alike = b.length > 2 && (c.bones ??= bones(s)) === b; return far <= most ? [6, far] : alike ? [6, 3] : b.length > 3 && c.bones?.startsWith(b) ? [7, s.length] : null; });
    }
    hits.sort((x, y) => x.tier - y.tier || x.far - y.far || x.n - y.n);
    // a town can be in both lists: keep the first
    return hits.filter((h, i) => i > 40 || !hits.slice(0, i).some(o => (o.c.key === h.c.key || o.c.snd && o.c.snd === h.c.snd) && Math.hypot(o.c.lat - h.c.lat, o.c.lon - h.c.lon) < .12 && lists[0].includes(o.c)));
  }
  return { plain, roman, sound, read, search };
})();
if (typeof module === 'object' && module.exports) module.exports = Places;
