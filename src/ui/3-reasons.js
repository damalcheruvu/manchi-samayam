// Why a time was graded as it was. The sentences are in the edition's words.js, under "say".
function reason(x) {
  const ok = x.ok ? 'Ok' : 'No', n = x.who == null ? '' : personName(who()[x.who]);
  switch (x.id) {
    case 'tithi': return say('tithi' + ok, tithiName(x.i));
    case 'star': return say('star' + ok, w(W.stars, x.i));
    case 'vara': return say('vara' + ok, w(W.varas, x.i));
    case 'masa': return say('masa' + ok, w(W.masas, x.i));
    case 'masaOk': return say('masaMid', w(W.masas, x.i));
    case 'lagna': return say('lagna' + ok, w(W.rashis, x.i));
    case 'moonLagna': return say('moonLagna', x.h);
    case 'panchaka': return say('panchaka', w(W.panchaka, x.i));
    case 'shoola': return say('shoola', w(W.dirs, x.dir));
    case 'south': return say('south', w(W.stars, x.i));
    case 'tara': return say('tara' + ok, n, w(W.taras, x.i));
    case 'chandra': return say('chandra' + ok, n, x.h);
    case 'lagna8': return say('lagna8', n);
    case 'yogaPart': case 'yoga': return say(x.id, w(W.yogas, x.i));
    case 'adhika': case 'dhanur': case 'dakshina': case 'guru': case 'shukra': case 'sankranti': case 'eclipse': case 'noon': case 'gandanta': return say(x.id);
    default: return w(W.avoid, x.id);
  }
}
const reasons = x => `<ul class="why">${[...x.fail.map(r => ['no', reason(r)]), ...x.minor.map(r => ['so', reason(r)]), ...x.good.map(r => ['yes', reason({ ...r, ok: 1 })])].map(([c, s]) => `<li class="${c}">${esc(s)}</li>`).join('')}</ul>`;
const grade = g => `<b class="g g${g}">${t('g' + g)}</b>`;
