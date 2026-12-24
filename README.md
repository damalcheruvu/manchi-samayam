# Manchi Samayam (మంచి సమయం)

A Telugu panchangam and muhurtham finder. It suggests good times for an activity, in any listed city, for up to four birth stars. It also has a month view, and finds the birth star, naming letters, jathaka chakram and dasha periods from birth details. No login, ads, tracking or server.

## Put it on GitHub Pages
1. Create a public repository and upload everything in this folder.
2. Open **Settings > Pages**, choose **Deploy from a branch**, then `main` and `/ (root)`.
3. The site appears at `https://<username>.github.io/<repository>/` after a minute or two.

## Change it
`index.html` is generated. Edit the files in `src/`, then run `node build.js`.

| File | What it holds |
|---|---|
| `src/rules.js` | Muhurtham rules per activity. This is the file for a purohit to review. |
| `src/words.js` | All English and Telugu wording |
| `src/engine.js` | Panchangam calculations and grading |
| `src/ui/` | One file per page (day, find, month, star) plus shared parts. They share one scope and are joined in file-name order. |
| `src/style.css`, `src/template.html` | Look and page frame |
| `sw.js`, `manifest.webmanifest`, `icon-*.png` | Offline use and "Add to home screen" |

Run `npm run build` and `npm test` (no packages to install). The test compares the engine with 193 published Drik Panchang values. It fails if a time is more than 2 minutes out, a planet more than 1.5 arcminutes out, or if a suggested time overlaps a blocked period.

## Growing it
Calculation, rules, wording and page code are separate, so most additions touch one or two files.

| To add | Change |
|---|---|
| An activity | One entry in `src/rules.js` and its name under `acts` in `src/words.js`. The menu, search and rules list pick it up. |
| Any text or a new language | `src/words.js`. Each text is an `[English, Telugu]` pair; a third language also needs the language button in `src/ui/9-app.js` changed from a toggle to a menu. |
| A city | One row in `src/cities.js` |
| Another calculation method (Poorva Paddhati, Vakya) | `sunLon`, `moonLon` and `ayan` at the top of `src/engine.js`. Make these selectable, include the method in the cache keys, and add published values for it to `test.js`. |
| Another tradition (Kannada, Tamil) | A second rules file, plus its month and period conventions in `day()` in `src/engine.js` |
| A page (festivals, for example) | A new file in `src/ui/`, a line in `TABS` and `render()` in `src/ui/9-app.js`, and a link in the `#nav` part of `src/template.html` |

The engine has no page code in it, so it can later be used unchanged from a framework, a mobile app or a server. Move to a framework when there are several pages sharing state; until then it only adds weight.

## Method and limits
- Drik positions, Lahiri ayanamsa, amanta months, sunrise-to-sunrise days. Poorva Paddhati is not included yet.
- The rules follow lists attributed to Muhurta Chintamani, Kalaprakasika and related texts, as summarised by ap7am.com. **A purohit has not reviewed them.**
- Not checked: planet positions in the lagna chart (including the 4th house for gruhapravesam) and kartari. Eclipses are flagged even when they are not visible locally.
- Birth charts use mean Rahu and Ketu, and dasha years of 365.25 days. The site makes no predictions from them.
- Lists of naming letters differ slightly between books (mainly Moola, Purvashadha, Uttarashadha and Shravanam).
- "Use my location" takes the time zone from the device.

## Third-party work
Astronomy Engine (MIT, Don Cross), city-timezones (MIT), Anek Telugu font (SIL OFL 1.1, licence in `vendor/`).
