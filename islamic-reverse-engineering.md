# IslamicAPI — Reverse Engineering Report (v2.0.0)

**Project:** IslamicAPI v2.0.0 (was v1.0.0, Node/Express) — Quran, audio recitation,
prayer times, Qibla, Hijri calendar, hadith, tafsir, Asma-ul-Husna, dua.
**Date:** 2026-11-30 · **UI:** unchanged design, new sections in the same style.
**Tests:** `npm test` — 22/22 pass (unit + live integration, real upstreams).
**Deploy:** `render.yaml` included (Render Blueprint, health check
`/api/v1/system/health`). Start command: `node server.js`. No env vars required.

---

## 1. Live probe of the v1 upstreams (2026-11-30, logged out, no keys)

All v1 sources are free and keyless. Every one answered 200 from this VM:

| Source | Probe | Result |
|---|---|---|
| alquran.cloud | `/surah/1`, `/page/1/quran-uthmani`, `/sajda/quran-uthmani`, `/meta`, `/ayah/2/quran-uthmani`, `/juz/30/quran-uthmani` | All 200. Page 1 = 7 ayahs. Sajda = **15** ayahs (not 14). Meta: 6236 ayahs, 114 surahs. |
| alquran.cloud search | `/search/zzzzqqqx/all/en.sahih` | **404** "Nothing matching your search was found.." — v1 turned this into a 502. |
| api.aladhan.com | `/timings/30-11-2026` (Dhaka), `/calendar/2026/11`, `/hijriCalendar/1447/9`, `/timingsByAddress/30-11-2026?address=Dhaka`, `/gToH/30-11-2026` | All 200. Dhaka 30-11: Fajr 05:03, Maghrib 17:11, Isha 18:26. Hijri today: 20-06-1448. |
| aladhan bad input | `/timingsByCity?city=NowhereXYZ` → **302** (error page); `/timings/99-99-2026` → **200 with TODAY's timings** | Upstream silently ignores an invalid date — the API must validate it. |
| fawazahmed0/hadith-api (jsdelivr) | `eng-bukhari/1.json`, `eng-muslim.json` (4.3 MB), `eng-bukhari.json` (5.1 MB, 7589 hadiths, 98 sections) | All 200. `sections.json` → **404** (no index file; the section map lives inside each full-book file's `metadata.sections`). |
| spa5k/tafsir_api (jsdelivr) | `/tafsir/editions.json` | 200, **123 editions** (v1's "27+" was stale). File `en-tafisr-ibn-kathir/1/1.json` = 200, 60 KB. |
| api.islamic.app | `/asma-al-husna`, `/asma-al-husna/1` | 200, 99 names. Single-name responses also carry `i18n.bn.meaning` (Bengali) — v1 dropped it. |
| api.quran.com (NEW source) | `/chapters`, `/verses/by_chapter/1?translations=20&fields=text_uthmani`, `/resources/tafsirs`, `/resources/translations`, `/tafsirs/en-tafisr-ibn-kathir/by_ayah/1:1` | All 200. Chapters 114. Translation id **20** = Saheeh International (131 returns nothing). Tafsir text lives at top-level `tafsir.text`, not inside `verses["1:1"]` (that only has an id). Tafsir catalogue = 20 resources. |

Qibla check (local math, verified): Dhaka (23.8103, 90.4125) → bearing **277.57°**,
distance **5,172 km** to the Kaaba.

---

## 2. New in v2.0.0

**Daily bundle** — `GET /api/v1/daily`: today's ayah + hadith (Bukhari) + Name +
Hijri date, seeded per calendar day (same for every user, all day). The homepage
hero now shows the ayah of the day; "New" loads a random one.

**Quran.com — second Quran source** (`/api/v1/quran/com/*`):
`/chapters` (revelation place/order, bismillah_pre), `/chapter/:n/verses`
(Uthmani text + Saheeh International, `?translation=` to change, footnote
`<sup>` tags stripped), `/tafsirs` (20), `/translations` (126), `/tafsir/:slug/:surah/:ayah`.

**Quran (alquran.cloud)** — `/ayah/:number` (global 1–6236), `/page/:number`
(Mushaf 1–604), `/sajda`, `/meta`.

**Prayer (AlAdhan)** — `/timingsByAddress?address=`, `/calendar?lat=&lon=&year=&month=`
(full month), `/hijriCalendar?lat=&lon=&year=&month=` (Hijri month),
`/next?lat=&lon=` (next prayer + countdown in minutes).

**Hadith** — `/:book/sections` (Bukhari: 98), `/:book/search?q=&lang=&limit=`
(full-text scan of the whole book, max 50; full-book JSON cached, max 2 books,
12h), `sunnah_collection_url` on every hadith (collection page only —
hadith-api numbering does not always match sunnah.com numbering, so no deep links).

**Tools** — `/api/v1/tools/zakat?wealth=&gold_price_per_gram=&currency=`:
2.5% above the gold nisab (85g); also reports the silver nisab (595g).
Caller supplies the live gold price — there is no reliable keyless gold API.

**Names & Dua** — names now include `meaning_bn`; duas 16 → **22** (after wudu,
knowledge, when sick, after sneezing, when angry, Ayat al-Kursi), 12 categories,
new `GET /dua/:id` (v1 had `byId()` in the data module but no route for it).

---

## 3. Bugs fixed (all verified by tests)

1. **Search with no matches → 502.** Upstream answers 404; v2 returns 200 with
   `total: 0, results: []`.
2. **`/system/stats` counted only `/system/*` requests.** Tracking middleware
   moved to `/api` (new `src/system-stats.js`); live check: 11 requests, 1 error.
3. **Out-of-range ids silently clamped.** `/quran/surah/200` returned surah 114.
   New strict `intInRange()` helper — 200, 0, 9999, month 13, method 99 are now 400.
4. **Editions fetched uncached 3× per read.** `fetchEdition` now uses the day-TTL
   cache (editions are static text).
5. **Playlist fetched the whole surah (3 editions) just for ayah numbers.**
   Now built from the cached surah list as a running offset (surah 2 starts at
   global ayah 8, verified).
6. **UI called a hardcoded Vercel URL** (`API_BASE`). Now same-origin `/api/v1`,
   so the UI works on Render/local even if the Vercel deployment is stale/down.
7. **Try-it panels never sent query params.** Templates for timingsByCity,
   hadith search and zakat had no `{param}` placeholders — fixed.
8. **Docs lied:** rate limit "300/min" (real: 90/min), "nine" collections
   (there are ten). Both fixed; limiter now also sends a `Retry-After` header.
9. **Prayer date validation.** AlAdhan returns *today's* timings for an invalid
   date (`99-99-2026` → 200); v2 validates DD-MM-YYYY as a real date → 400.
   Lat/lon are range-checked too (-90..90, -180..180). Unknown hadith book is
   now 400, not 502.
10. **Compass needle invisible in dark mode** (hardcoded `#000` on a dark card).
    Now reads CSS variables at draw time.
11. **Dua "All" fired one request per category** (9+). Now a single `/dua/all`.
12. **Quran.com tafsir 404.** Text is at top-level `tafsir.text`, not in
    `verses["1:1"]` — fixed after reading the real response shape.

---

## 4. UI changes (same design, same CSS system)

- **Mobile: iOS-style floating action bar.** Frosted-glass pill (82% cream +
  `blur(20px) saturate(180%)`), 32px radius, floats 14px above the bottom edge
  (safe-area aware), 5 × 48px circular buttons, active = ink circle. Measured:
  290×60 at y=770 on a 390px phone. Toasts now sit above the bar.
  First pass stretched the buttons into ovals (flex:1) — fixed to fixed circles.
- **Prayer view auto-loads Dhaka** on first open — by coordinates, so the Qibla
  compass renders too (277.57° · 5,172 km). City/country inputs prefill
  Dhaka / Bangladesh.
- **Hadith view**: search box ("Search inside this book…", 20 results for
  "prayer") + section dropdown (99 options for Bukhari).
- **Hero**: ayah of the day from `/daily` (Al-Hajj 22:54 on 2026-11-30).
- **Theme**: no saved theme → follows the OS preference (was always light).
- **Docs**: nav + endpoint sections for every new route, rate-limit table fixed,
  changelog v2.0.0, badge v2.

---

## 5. Verified (2026-11-30)

- `npm test` **22/22 pass** — unit (qibla, merge, clamp, duas, books, reciters)
  + live integration against the real upstreams (no mocks).
- Live server (port 3200): surahs 114, surah 1 = 7 ayahs, global ayah 2,
  page 1, sajda 15, meta 6236/114, search "mercy" > 0 / no-match 0,
  quran.com chapters 114 + verses 7 + tafsirs 20 + Ibn Kathir 1:1 (60 KB text),
  playlist surah 2 = 286 ayahs (global 8–293), Dhaka timings Fajr 05:03,
  calendar Nov 2026 = 30 days, hijriCalendar 1447/9 ≥ 29 days, next prayer,
  qibla 277.57°, hadith Bukhari 1 + sections 98 + search, tafsir editions 123,
  names 99 (+ `meaning_bn`), duas 22, zakat 2,000,000 BDT @ 12,500/g → 50,000 due,
  daily bundle deterministic (same ayah twice), stats counting real requests,
  surah 200 → 400.
- Playwright desktop (1280×800) + mobile (390×844): hero 198 chars, 114 surah
  cards, surah 2 → 286 ayahs, prayer auto-Dhaka (next: Maghrib 17:11, compass
  drawn), 10 book chips, hadith 339 chars, 99 section options, search 20
  results, 99 name tiles, 22 dua cards, floating bar 290×60 with 48px circles,
  **0 page errors, 0 failed local requests**.

Known VM artifact (not an app bug): this VM's headless browser cannot reach any
external host (Google Fonts, jsdelivr icons all fail with
ERR_TUNNEL_CONNECTION_FAILED), so icon glyphs and webfonts are missing in the
screenshots — curl/Node reach the same URLs fine, real browsers/Render unaffected.

## 6. Known limits

- Hadith search scans a whole-book JSON (~4–6 MB) on first use per book; first
  search takes a few seconds, then cached (12h, max 2 books).
- AlAdhan answers 302 for an unknown city — surfaced as 502 TIMINGS_FAILED.
- Tafsir editions list is 123 upstream; the 8-entry fallback list is used only
  if the upstream is down.
- Zakat needs the caller to supply the live gold price per gram.
- Docker build unverified.
