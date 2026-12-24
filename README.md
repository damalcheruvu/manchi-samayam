# Manchi Samayam (మంచి సమయం)

A Telugu panchangam for your city. It shows today's good times and times to avoid, finds a good time for what you are planning, lists festivals and vratams by city, and finds a birth star from birth details. No login, ads, tracking or server.

The same code also builds **Olleya Samaya (ಒಳ್ಳೆಯ ಸಮಯ)**, a Kannada edition for Bengaluru and most of Karnataka.

## Put it on GitHub Pages
1. Create a public repository and upload everything in this folder.
2. Open **Settings > Pages**, choose **Deploy from a branch**, then `main` and `/ (root)`.
3. The site appears at `https://<username>.github.io/<repository>/` after a minute or two.

## Change it
`index.html` is generated. Edit the files in `src/`, then run `node build.js`. The Telugu site is written to this folder, and the others to `out/<edition>/`. That folder is not committed: its contents go in the repository that publishes that edition.

| File | What it holds |
|---|---|
| `src/rules.js` | Muhurtham rules per activity. This is the file for a purohit to review. |
| `src/festivals.js` | Festival and vratam rules, also for review |
| `src/editions/<name>/words.js` | All wording of that edition, English and local. Only festivals named here are shown. |
| `src/editions/<name>/site.js` | Its language, font, home city, popular places and storage key |
| `src/editions/<name>/how.html` | Its "Rules, sources and privacy" text |
| `src/engine.js` | Panchangam calculations and grading |
| `src/surya.js` | The traditional method: Sun and Moon by the Surya Siddhanta |
| `src/ui/` | One file per page (day, find, calendar, star) plus shared parts. They share one scope and are joined in file-name order. |
| `src/style.css`, `src/template.html` | Look and page frame |
| `src/sw.js`, `icon-*.png` | Offline use and "Add to home screen" (`sw.js` and `manifest.webmanifest` are generated) |

Run `npm run build` and `npm test` (no packages to install). The test compares the engine with 193 published Drik Panchang values. It also checks 552 published festival and vratam dates (`test-festivals.json`) for Hyderabad, Dallas, London and Sydney. It fails if a time is more than 2 minutes out, a planet more than 1.5 arcminutes out, a festival is on another day, or if a suggested time overlaps a blocked period. `test-traditional.js` does the same for the traditional method, and `test-kannada.js` for the Kannada edition. `npm test` also fails if an edition lacks any wording.

## Growing it
Calculation, rules, wording and page code are separate, so most additions touch one or two files.

| To add | Change |
|---|---|
| An activity | One entry in `src/rules.js` and its name under `acts` in each edition's `words.js`. The menu, search and rules list pick it up. |
| A festival | One line in `src/festivals.js` and its name under `fest` in the editions that keep it |
| Any text | Each edition's `words.js`. Each text is an `[English, local]` pair. |
| A city | One row in `src/cities.js` |
| Another calculation method (Vakya, or a siddhanti's own corrections) | A file like `src/surya.js` with `sun(t)` and `moon(t)`, one entry in `METHODS` in `src/engine.js`, its wording in each `words.js`, and published values to test it against |
| Another edition with the same calendar (Marathi) | A folder in `src/editions/` with the three files above, its font in `vendor/`, and any festival customs in `src/festivals.js` |
| An edition with a different calendar (Tamil, coastal Karnataka) | The same, plus solar months in `day()` in `src/engine.js` |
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
- Kannada edition, against the printed Sringeri Matha Kannada panchanga for 2022-23, 2024-25, 2025-26 and 2026-27: of 2,644 tithi and nakshatra end times, half are within 6 minutes and 90% within 11.3 by the traditional method (the modern method is typically 113 minutes out). 43 lone values are more than 20 minutes out, with the ones before and after agreeing, so they look like misprints or misreadings. About 245 more were left out because the panchanga's clock time and ghatis did not agree. 49 of 49 Ekadashis and 90 of 94 festival dates match. The Bangalore Press almanac (Mallige Panchanga Darshini) does not state its method, but all 62 end times in its January 2023 page fit the traditional one: typically 4.6 minutes out and 16 at worst, against 194 and 376 for the modern method. It has not been compared with the Ontikoppal panchanga.
- Not checked: planet positions in the lagna chart (including the 4th house for gruhapravesam) and kartari. Eclipses are flagged even when they are not visible locally.
- Birth charts use mean Rahu and Ketu, and dasha years of 365.25 days. The site makes no predictions from them.
- Lists of naming letters differ slightly between books (mainly Moola, Purvashadha, Uttarashadha and Shravanam).
- "Use my location" takes the time zone from the device.

## Third-party work
Astronomy Engine (MIT, Don Cross), city-timezones (MIT), WhatsApp icon from Simple Icons (CC0), Anek Telugu and Anek Kannada fonts (SIL OFL 1.1, licence in `vendor/`).
