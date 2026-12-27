/* Wording for the festival pages (built by pages.js) in this edition: which cities, and the local-language lines. */
module.exports = {
  home: 'Bengaluru', who: 'Kannada', kind: ['festivals', 'vratas'], almanac: 'panchanga',
  short: ['Bengaluru', 'London', 'Dallas', 'Sydney'],
  local: { all: 'ಹಬ್ಬಗಳ ದಿನಾಂಕಗಳು', dates: 'ದಿನಾಂಕಗಳು', on: (c, d) => `${c}: ${d}`, city: { Bengaluru: 'ಬೆಂಗಳೂರು', London: 'ಲಂಡನ್', Dallas: 'ಡಲ್ಲಾಸ್', Sydney: 'ಸಿಡ್ನಿ' }, open: 'ನಿಮ್ಮ ಊರಿನಲ್ಲಿ ಈ ದಿನದ ಒಳ್ಳೆಯ ಸಮಯ',
    rule: (m, h, a) => `${m}, ${h}. ಆ ತಿಥಿ ${a} ಇರುವ ದಿನ ಆಚರಿಸುತ್ತಾರೆ.`, differ: 'ತಿಥಿ ಪ್ರಪಂಚದಾದ್ಯಂತ ಒಂದೇ ಸಮಯಕ್ಕೆ ಬದಲಾಗುತ್ತದೆ, ಆದರೆ ಸೂರ್ಯೋದಯ ಊರಿಂದ ಊರಿಗೆ ಬದಲಾಗುತ್ತದೆ. ಆದ್ದರಿಂದ ಬೇರೆ ದೇಶದಲ್ಲಿ ಹಬ್ಬ ಒಂದು ದಿನ ಮೊದಲು ಅಥವಾ ನಂತರ ಬರಬಹುದು.',
    at: { rise: 'ಸೂರ್ಯೋದಯಕ್ಕೆ', early: 'ಬೆಳಿಗ್ಗೆ', noon: 'ಮಧ್ಯಾಹ್ನ', after: 'ಮಧ್ಯಾಹ್ನದ ನಂತರ', dusk: 'ಸೂರ್ಯಾಸ್ತದ ನಂತರ', mid: 'ಮಧ್ಯರಾತ್ರಿ', dawn: 'ಮುಂಜಾನೆ' } }
};
