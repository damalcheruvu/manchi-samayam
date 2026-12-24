# Manchi Samayam (మంచి సమయం)

A Telugu panchangam for your city. It shows today's good times and times to avoid, finds a good time for what you are planning, lists festivals and vratams by city, and finds a birth star from birth details. No login, ads, tracking or server.

## Put it on GitHub Pages
1. Create a public repository and upload everything in this folder.
2. Open **Settings > Pages**, choose **Deploy from a branch**, then `main` and `/ (root)`.
3. The site appears at `https://<username>.github.io/<repository>/` after a minute or two.

## Change it
`index.html` is generated. Edit the files in `src/`, then run `node build.js`.

| File | What it holds |
|---|---|
| `src/rules.js` | Muhurtham rules per activity. This is the file for a purohit to review. |
| `src/festivals.js` | Festival and vratam rules, also for review |
| `src/words.js` | All English and Telugu wording |
| `src/engine.js` | Panchangam calculations and grading |
| `src/surya.js` | The traditional method: Sun and Moon by the Surya Siddhanta |
| `src/ui/` | One file per page (day, find, calendar, star) plus shared parts. They share one scope and are joined in file-name order. |
| `src/style.css`, `src/template.html` | Look and page frame |
| `sw.js`, `manifest.webmanifest`, `icon-*.png` | Offline use and "Add to home screen" |

Run `npm run build` and `npm test` (no packages to install). The test compares the engine with 193 published Drik Panchang values. It also checks 552 published festival and vratam dates (`test-festivals.json`) for Hyderabad, Dallas, London and Sydney. It fails if a time is more than 2 minutes out, a planet more than 1.5 arcminutes out, a festival is on another day, or if a suggested time overlaps a blocked period. `test-traditional.js` does the same for the traditional method.

## Growing it
Calculation, rules, wording and page code are separate, so most additions touch one or two files.

| To add | Change |
|---|---|
| An activity | One entry in `src/rules.js` and its name under `acts` in `src/words.js`. The menu, search and rules list pick it up. |
| A festival | One line in `src/festivals.js` and its name under `fest` in `src/words.js` |
| Any text or a new language | `src/words.js`. Each text is an `[English, Telugu]` pair; a third language also needs the language button in `src/ui/9-app.js` changed from a toggle to a menu. |
| A city | One row in `src/cities.js` |
| Another calculation method (Vakya, or a siddhanti's own corrections) | A file like `src/surya.js` with `sun(t)` and `moon(t)`, one entry in `METHODS` in `src/engine.js`, its wording in `src/words.js`, and published values to test it against |
| Another tradition (Kannada, Tamil) | A second rules file, plus its month and period conventions in `day()` in `src/engine.js` |
| A page | A new file in `src/ui/`, a line in `TABS` and `render()` in `src/ui/9-app.js`, and a link in the `#nav` part of `src/template.html` |

The engine has no page code in it, so it can later be used unchanged from a framework, a mobile app or a server. Move to a framework when there are several pages sharing state; until then it only adds weight.

## Method and limits
- Two methods, chosen by the user. Both use amanta months and sunrise-to-sunrise days.
  - **Traditional (Poorva Paddhati), the default.** Surya Siddhanta revolutions, 24-part sine table, shrinking epicycles and the udayantara correction. No constant was adjusted to fit a panchangam. Against ap7am.com's traditional times it is about 7 minutes out on average and 13 at worst. It agrees with the Kyoto University Surya Siddhanta program to about 0.01 tithi. Siddhantis add their own corrections (bija), so printed panchangams differ from it, and from each other, by some minutes.
  - **Modern (Drik).** True positions with the Lahiri ayanamsa.
  - Sunrise, moonrise, eclipses, lagna, moudhyam and the other planets are modern in both.
- The rules follow lists attributed to Muhurta Chintamani, Kalaprakasika and related texts, as summarised by ap7am.com. **A purohit has not reviewed them.**
- Everyday tasks (applications, interviews, papers) have no rule of their own in the texts. They use a general list of stars, days and tithis, from onlinejyotish.com lesson 117, and count each mismatch as a small fault.
- Festivals by the traditional method: 54 of 61 dates match ap7am.com for 2026 and 2027. The other seven follow a different custom, listed in `test-traditional.js`. A purohit should settle Krishnashtami, Naraka Chaturdashi, Varalakshmi Vratam, Atla Tadde, Kartika Pournami and Kamadahanam.
- Not checked: planet positions in the lagna chart (including the 4th house for gruhapravesam) and kartari. Eclipses are flagged even when they are not visible locally.
- Birth charts use mean Rahu and Ketu, and dasha years of 365.25 days. The site makes no predictions from them.
- Lists of naming letters differ slightly between books (mainly Moola, Purvashadha, Uttarashadha and Shravanam).
- "Use my location" takes the time zone from the device.

## Third-party work
Astronomy Engine (MIT, Don Cross), city-timezones (MIT), WhatsApp icon from Simple Icons (CC0), Anek Telugu font (SIL OFL 1.1, licence in `vendor/`).
