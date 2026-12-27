/* What makes this edition itself. build.js, the page code and the tests read it. Covers Bengaluru and most of Karnataka; not coastal or matha-specific customs. */
const SITE = {
  key: 'olleya-samaya',                               // storage, cache and file names; never change once published
  region: 'kannada',                                  // whose festival customs apply (see src/festivals.js)
  lang: 'kn', locale: 'kn-IN', font: 'anek-kannada', fontRange: 'U+0951-0952,U+0964-0965,U+0C80-0CFF,U+200C-200D,U+25CC',
  title: ['Kannada panchanga', 'ಕನ್ನಡ ಪಂಚಾಂಗ'],       // after the site name in the browser tab
  description: "Free Kannada panchanga and muhurta finder. Today's panchanga for your city, good times for what you are planning, festival dates and birth star finder. No login, no ads.",
  appDescription: 'Good times by the Kannada panchanga, for your city and birth star',
  url: 'https://olleyasamaya.github.io/',              // where it is published; link previews need the full address
  repo: 'olleyasamaya/olleyasamaya.github.io',          // the repository that serves it, holding only the finished site
  was: 'https://damalcheruvu.github.io/olleya-samaya/', // the address until December 2026; it forwards here with what a visitor had saved
  home: ['Bengaluru', 'IN'],                          // the city when nothing better is known
  start: { 'America/Chicago': ['Dallas', 'US'], 'America/New_York': ['Edison', 'US'], 'America/Los_Angeles': ['San Jose', 'US'], 'Europe/London': ['London', 'GB'], 'Australia/Sydney': ['Sydney', 'AU'], 'Australia/Melbourne': ['Melbourne', 'AU'], 'Asia/Dubai': ['Dubai', 'AE'], 'Asia/Singapore': ['Singapore', 'SG'], 'America/Toronto': ['Toronto', 'CA'] },
  states: ['Karnataka'],                              // every village of these can be found by name; elsewhere in src/places.txt, only the towns
  figures: false,                                     // the Ugadi figures are checked against Telugu panchangams only
  sister: ['Telugu panchangam', 'మంచి సమయం (Manchi Samayam)', 'te', 'https://manchisamayam.github.io/'],
  popular: [['Bengaluru', 'IN'], ['Mysuru', 'IN'], ['Hubballi', 'IN'], ['Shivamogga', 'IN'], ['Davanagere', 'IN'], ['Belagavi', 'IN'], ['San Jose', 'US'], ['Dallas', 'US'], ['Edison', 'US'], ['London', 'GB'], ['Toronto', 'CA'], ['Sydney', 'AU'], ['Dubai', 'AE'], ['Singapore', 'SG']]
};
if (typeof module === 'object' && module.exports) module.exports = SITE;
