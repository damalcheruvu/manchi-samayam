// Why a time was graded as it was. English uses everyday words with the panchangam term in brackets.
function reason(x) {
  const ok = x.ok, L = S.lang, n = x.who == null ? '' : personName(x.who), q = (en, te) => L ? te : en;
  switch (x.id) {
    case 'tithi': return ok ? q(`Good lunar day (${tithiName(x.i)})`, `${tithiName(x.i)} అనుకూల తిథి`) : q(`Not a good lunar day for this (${tithiName(x.i)})`, `${tithiName(x.i)} ఈ పనికి పనికిరాదు`);
    case 'star': return ok ? q(`The day's star, ${w(W.stars, x.i)}, suits this`, `${w(W.stars, x.i)} నక్షత్రం ఈ పనికి అనుకూలం`) : q(`The day's star, ${w(W.stars, x.i)}, does not suit this`, `${w(W.stars, x.i)} నక్షత్రం ఈ పనికి అనుకూలం కాదు`);
    case 'vara': return ok ? q(`${w(W.varas, x.i)} is a good day for this`, `${w(W.varas, x.i)} అనుకూల వారం`) : q(`${w(W.varas, x.i)} is not usually chosen for this`, `${w(W.varas, x.i)} ఈ పనికి సాధారణంగా ఎంచుకోరు`);
    case 'masa': return ok ? q(`${w(W.masas, x.i)} is one of the best months for this`, `${w(W.masas, x.i)} ఉత్తమ మాసం`) : q(`Not done in the month of ${w(W.masas, x.i)}`, `${w(W.masas, x.i)} మాసం ఈ పనికి పనికిరాదు`);
    case 'masaOk': return q(`${w(W.masas, x.i)} is an average month for this`, `${w(W.masas, x.i)} మధ్యమ మాసం`);
    case 'adhika': return q('Not done in an extra month (Adhika masam)', 'అధిక మాసం');
    case 'dhanur': return q('Not done in Dhanurmasam', 'ధనుర్మాసం');
    case 'dakshina': return q('This is done between mid January and mid July (Uttarayanam)', 'ఇది ఉత్తరాయణంలో చేయాలి');
    case 'guru': return q('Jupiter is hidden by the sun (Guru moudhyam)', 'గురు మౌఢ్యం');
    case 'shukra': return q('Venus is hidden by the sun (Shukra moudhyam)', 'శుక్ర మౌఢ్యం');
    case 'sankranti': return q('The sun changes sign on this day (Sankramanam)', 'సంక్రమణ దినం');
    case 'eclipse': return q('An eclipse falls close to this (it may not be visible here)', 'గ్రహణం దగ్గరలో ఉంది (ఇక్కడ కనిపించకపోవచ్చు)');
    case 'noon': return q('This should be done before noon', 'ఇది మధ్యాహ్నం లోపు చేయాలి');
    case 'lagna': return ok ? q(`Good rising sign (${w(W.rashis, x.i)} lagna)`, `${w(W.rashis, x.i)} లగ్నం అనుకూలం`) : q(`The rising sign does not suit this (${w(W.rashis, x.i)} lagna)`, `${w(W.rashis, x.i)} లగ్నం అనుకూలం కాదు`);
    case 'moonLagna': return q(`The Moon is weakly placed (house ${x.h} from the lagna)`, `లగ్నం నుండి చంద్రుడు ${x.h}వ స్థానంలో`);
    case 'gandanta': return q('The rising sign is just changing (lagna sandhi)', 'లగ్న గండాంతం');
    case 'panchaka': return q(`A small clash between the day, star and rising sign (${W.panchaka[x.i][0]} panchakam)`, `${W.panchaka[x.i][1]} పంచకం`);
    case 'shoola': return q(`Travel ${W.dirs[x.dir][0].toLowerCase()} is avoided on this weekday (Shoola)`, `ఈ రోజు ${W.dirs[x.dir][1]} దిశకు శూల`);
    case 'south': return q(`Travel south is avoided under ${w(W.stars, x.i)}`, `${w(W.stars, x.i)} నక్షత్రంలో దక్షిణ ప్రయాణం వద్దు`);
    case 'tara': return ok ? q(`Good match with ${n}'s star (${w(W.taras, x.i)} tara)`, `${n}: ${w(W.taras, x.i)} తార, తారాబలం ఉంది`) : q(`Not a good match with ${n}'s star (${w(W.taras, x.i)} tara)`, `${n}: ${w(W.taras, x.i)} తార, తారాబలం లేదు`);
    case 'chandra': return ok ? q(`The Moon is well placed for ${n} (house ${x.h})`, `${n}: చంద్రుడు ${x.h}వ ఇంట, చంద్రబలం ఉంది`) : q(`The Moon is not well placed for ${n} (house ${x.h})`, `${n}: చంద్రుడు ${x.h}వ ఇంట, చంద్రబలం తక్కువ`);
    case 'lagna8': return q(`The rising sign is 8th from ${n}'s sign`, `${n}: జన్మ రాశి నుండి అష్టమ లగ్నం`);
    case 'yogaPart': return q(`The opening part of ${w(W.yogas, x.i)} yogam`, `${w(W.yogas, x.i)} యోగం మొదటి భాగం`);
    case 'yoga': return q(`${w(W.yogas, x.i)} yogam`, `${w(W.yogas, x.i)} యోగం`);
    default: return q(...W.avoid[x.id]);
  }
}
const reasons = x => `<ul class="why">${[...x.fail.map(r => ['no', reason(r)]), ...x.minor.map(r => ['so', reason(r)]), ...x.good.map(r => ['yes', reason({ ...r, ok: 1 })])].map(([c, s]) => `<li class="${c}">${esc(s)}</li>`).join('')}</ul>`;
const grade = g => `<b class="g g${g}">${t('g' + g)}</b>`;
