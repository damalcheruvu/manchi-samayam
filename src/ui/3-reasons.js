// Why a time was graded as it was, in words
function reason(x) {
  const L = S.lang, who = S.people.length > 1 && x.who != null ? ` (${personName(x.who)})` : '', q = (en, te) => (L ? te : en) + who;
  const ok = x.ok;
  switch (x.id) {
    case 'tithi': return ok ? q(`${tithiName(x.i)} is a suitable tithi`, `${tithiName(x.i)} అనుకూల తిథి`) : q(`${tithiName(x.i)} is not used for this`, `${tithiName(x.i)} ఈ పనికి పనికిరాదు`);
    case 'star': return ok ? q(`${w(W.stars, x.i)} nakshatram suits this work`, `${w(W.stars, x.i)} నక్షత్రం ఈ పనికి అనుకూలం`) : q(`${w(W.stars, x.i)} nakshatram does not suit this work`, `${w(W.stars, x.i)} నక్షత్రం ఈ పనికి అనుకూలం కాదు`);
    case 'vara': return ok ? q(`${w(W.varas, x.i)} is a suitable day`, `${w(W.varas, x.i)} అనుకూల వారం`) : q(`${w(W.varas, x.i)} is not used for this`, `${w(W.varas, x.i)} ఈ పనికి పనికిరాదు`);
    case 'masa': return ok ? q(`${w(W.masas, x.i)} is among the best months`, `${w(W.masas, x.i)} ఉత్తమ మాసం`) : q(`${w(W.masas, x.i)} masam is not used for this`, `${w(W.masas, x.i)} మాసం ఈ పనికి పనికిరాదు`);
    case 'masaOk': return q(`${w(W.masas, x.i)} is a middling month`, `${w(W.masas, x.i)} మధ్యమ మాసం`);
    case 'adhika': return q('Adhika masam', 'అధిక మాసం');
    case 'dhanur': return q('Dhanurmasam', 'ధనుర్మాసం');
    case 'guru': return q('Guru moudhyam (Jupiter too close to the sun)', 'గురు మౌఢ్యం');
    case 'shukra': return q('Shukra moudhyam (Venus too close to the sun)', 'శుక్ర మౌఢ్యం');
    case 'sankranti': return q('Sankramanam day', 'సంక్రమణ దినం');
    case 'eclipse': return q('An eclipse falls close to this (it may not be visible here)', 'గ్రహణం దగ్గరలో ఉంది (ఇక్కడ కనిపించకపోవచ్చు)');
    case 'noon': return q('This should be done before noon', 'ఇది మధ్యాహ్నం లోపు చేయాలి');
    case 'lagna': return ok ? q(`${w(W.rashis, x.i)} lagna suits this work`, `${w(W.rashis, x.i)} లగ్నం అనుకూలం`) : q(`${w(W.rashis, x.i)} lagna does not suit this work`, `${w(W.rashis, x.i)} లగ్నం అనుకూలం కాదు`);
    case 'moonLagna': return q(`Moon is in house ${x.h} from the lagna`, `లగ్నం నుండి చంద్రుడు ${x.h}వ స్థానంలో`);
    case 'gandanta': return q('Lagna sandhi (junction of two lagnas)', 'లగ్న గండాంతం');
    case 'panchaka': return q(`${W.panchaka[x.i][0]} panchakam`, `${W.panchaka[x.i][1]} పంచకం`);
    case 'shoola': return q(`Shoola towards the ${W.dirs[x.dir][0].toLowerCase()} on this day`, `ఈ రోజు ${W.dirs[x.dir][1]} దిశకు శూల`);
    case 'south': return q(`Travel south is avoided in ${w(W.stars, x.i)}`, `${w(W.stars, x.i)} నక్షత్రంలో దక్షిణ ప్రయాణం వద్దు`);
    case 'tara': return ok ? q(`${w(W.taras, x.i)} tara: good tarabalam`, `${w(W.taras, x.i)} తార: తారాబలం ఉంది`) : q(`${w(W.taras, x.i)} tara: no tarabalam`, `${w(W.taras, x.i)} తార: తారాబలం లేదు`);
    case 'chandra': return ok ? q(`Moon in house ${x.h} from the birth rashi: good chandrabalam`, `జన్మ రాశి నుండి చంద్రుడు ${x.h}వ ఇంట: చంద్రబలం ఉంది`) : q(`Moon in house ${x.h} from the birth rashi: weak chandrabalam`, `జన్మ రాశి నుండి చంద్రుడు ${x.h}వ ఇంట: చంద్రబలం తక్కువ`);
    case 'lagna8': return q('Lagna is 8th from the birth rashi', 'జన్మ రాశి నుండి అష్టమ లగ్నం');
    case 'yogaPart': return q(`Opening part of ${w(W.yogas, x.i)} yogam`, `${w(W.yogas, x.i)} యోగం మొదటి భాగం`);
    case 'yoga': return q(`${w(W.yogas, x.i)} yogam`, `${w(W.yogas, x.i)} యోగం`);
    default: return q(...W.avoid[x.id]);
  }
}
const reasons = x => `<ul class="why">${[...x.fail.map(r => ['no', reason(r)]), ...x.minor.map(r => ['so', reason(r)]), ...x.good.map(r => ['yes', reason({ ...r, ok: 1 })])].map(([c, s]) => `<li class="${c}">${esc(s)}</li>`).join('')}</ul>`;
const grade = g => `<b class="g g${g}">${t('g' + g)}</b>`;

