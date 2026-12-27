/* What makes this edition itself. build.js, the page code and the tests read it. */
const SITE = {
  key: 'manchi-samayam',                              // storage, cache and file names; never change once published
  region: 'telugu',                                   // whose festival customs apply (see src/festivals.js)
  lang: 'te', locale: 'te-IN', font: 'anek-telugu', fontRange: 'U+0951-0952,U+0964-0965,U+0C00-0C7F,U+200C-200D,U+25CC',
  title: ['Telugu panchangam', 'తెలుగు పంచాంగం'],     // after the site name in the browser tab
  description: "Free Telugu panchangam and muhurtham finder. Today's panchangam for your city, good times for what you are planning, festival dates and birth star finder. No login, no ads.",
  appDescription: 'Good times by the Telugu panchangam, for your city and birth star',
  url: 'https://manchisamayam.github.io/',              // where it is published; link previews need the full address
  repo: 'manchisamayam/manchisamayam.github.io',          // the repository that serves it, holding only the finished site
  was: 'https://damalcheruvu.github.io/manchi-samayam/', // the address until December 2026; it forwards here with what a visitor had saved
  home: ['Hyderabad', 'IN'],                          // the city when nothing better is known
  start: { 'America/Chicago': ['Dallas', 'US'], 'America/New_York': ['Edison', 'US'], 'America/Los_Angeles': ['San Jose', 'US'], 'Europe/London': ['London', 'GB'], 'Australia/Sydney': ['Sydney', 'AU'], 'Australia/Melbourne': ['Melbourne', 'AU'], 'Asia/Dubai': ['Dubai', 'AE'], 'Asia/Singapore': ['Singapore', 'SG'], 'America/Toronto': ['Toronto', 'CA'] },
  states: ['Andhra Pradesh', 'Telangana'],            // every village of these can be found by name; elsewhere in src/places.txt, only the towns
  figures: true,                                      // aadayam and vyayam on the Jathakam page
  sister: ['Kannada panchanga', 'ಒಳ್ಳೆಯ ಸಮಯ (Olleya Samaya)', 'kn', 'https://olleyasamaya.github.io/'],
  popular: [['Hyderabad', 'IN'], ['Vijayawada', 'IN'], ['Visakhapatnam', 'IN'], ['Tirupati', 'IN'], ['Dallas', 'US'], ['San Jose', 'US'], ['Edison', 'US'], ['Atlanta', 'US'], ['London', 'GB'], ['Toronto', 'CA'], ['Sydney', 'AU'], ['Melbourne', 'AU'], ['Dubai', 'AE'], ['Singapore', 'SG']]
};
if (typeof module === 'object' && module.exports) module.exports = SITE;
