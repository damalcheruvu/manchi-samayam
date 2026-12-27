/* Wording for the festival pages (built by pages.js) in this edition: which cities, and the local-language lines. */
module.exports = {
  home: 'Hyderabad', who: 'Telugu', kind: ['festivals', 'vratams'], almanac: 'panchangam',
  short: ['Hyderabad', 'London', 'Dallas', 'Sydney'],
  local: { all: 'పండుగల తేదీలు', dates: 'తేదీలు', on: (c, d) => `${c}: ${d}`, city: { Hyderabad: 'హైదరాబాద్', London: 'లండన్', Dallas: 'డల్లాస్', Sydney: 'సిడ్నీ' }, open: 'మీ ఊరిలో ఈ రోజు మంచి సమయాలు',
    rule: (m, h, a) => `${m}, ${h}. ఆ తిథి ${a} ఉండే రోజున జరుపుకుంటారు.`, differ: 'తిథి ప్రపంచమంతా ఒకేసారి మారుతుంది, కానీ సూర్యోదయం ఊరిని బట్టి మారుతుంది. అందుకే వేరే దేశంలో పండుగ ఒక రోజు ముందు లేదా తర్వాత రావచ్చు.',
    at: { rise: 'సూర్యోదయానికి', early: 'ఉదయం పూట', noon: 'మధ్యాహ్నం', after: 'మధ్యాహ్నం తర్వాత', dusk: 'సూర్యాస్తమయం తర్వాత', mid: 'అర్ధరాత్రి', dawn: 'తెల్లవారుజామున' } }
};
