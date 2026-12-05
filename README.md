<!-- ==================== HEADER ==================== -->

<p align="center">
  <img src="docs/banner.png" alt="IslamicAPI Banner">
</p>

<h1 align="center">IslamicAPI</h1>

<p align="center">
  <strong>Quran, Hadith, prayer times, 99 Names and Dua — one open API, no key needed.</strong>
</p>

<p align="center">
  Built with Node.js, Express, and Vanilla JavaScript.
  <br>
  Quran text and audio, prayer times, Qibla, Hijri calendar, hadith, tafsir, Asma-ul-Husna, and dua — aggregated from free public sources behind one clean interface.
</p>

<p align="center">
  <a href="https://github.com/raihan-rifat07/IslamicAPI">
    <img src="https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github" alt="GitHub">
  </a>
</p>

<p align="center">
  <img src="https://img.shields.io/github/stars/raihan-rifat07/IslamicAPI?style=for-the-badge&logo=github&label=Stars" alt="Stars">
  <img src="https://img.shields.io/github/forks/raihan-rifat07/IslamicAPI?style=for-the-badge&logo=github&label=Forks" alt="Forks">
  <img src="https://img.shields.io/github/issues/raihan-rifat07/IslamicAPI?style=for-the-badge&label=Issues" alt="Issues">
  <img src="https://img.shields.io/github/last-commit/raihan-rifat07/IslamicAPI?style=for-the-badge&label=Last Commit" alt="Last Commit">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-%3E%3D18-339933?style=flat-square&logo=node.js&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/Express-4.19-000000?style=flat-square&logo=express&logoColor=white" alt="Express">
  <img src="https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?style=flat-square&logo=javascript&logoColor=black" alt="JavaScript">
  <img src="https://img.shields.io/badge/version-2.0.0-C9A15E?style=flat-square" alt="Version 2.0.0">
  <img src="https://img.shields.io/badge/API%20key-not%20required-067647?style=flat-square" alt="No API key required">
</p>

<p align="center">
  <a href="#overview">Overview</a> ·
  <a href="#screenshots">Screenshots</a> ·
  <a href="#features">Features</a> ·
  <a href="#data-sources">Data Sources</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#api-reference">API Reference</a> ·
  <a href="#installation">Installation</a> ·
  <a href="#deployment">Deployment</a>
</p>

---

## Screenshots

![IslamicAPI social preview — dark green + gold, 1200×630](https://raw.githubusercontent.com/raihan-rifat07/IslamicAPI/main/public/assets/preview.png)

The image above is the project's social preview card (`public/assets/preview.png`, 1200×630, dark green + gold).

The web UI is a premium single-page app: an iOS-style floating action bar on mobile, Dhaka prayer times and Qibla on first open, hadith search with a section picker, and a hero that shows the ayah of the day.

> No public live demo is linked here — neither the Render service nor the Vercel deployment for this repo was reachable when this README was written (checked 2026-12-01). Deploy it yourself with the steps in [Deployment](#deployment).

## Overview

**IslamicAPI** aggregates free Islamic resources behind one clean interface — no API key needed. Quran (with audio recitation), prayer times, Qibla, Hijri calendar, hadith, tafsir, Asma-ul-Husna, and dua.

### Project Highlights

| Component | Technology |
|---|---|
| Backend | Node.js + Express |
| Frontend | HTML, CSS, Vanilla JavaScript |
| Cache | In-memory, 6-hour default TTL |
| Rate Limit | 90 requests / minute per IP |
| Data Model | Aggregation, not storage — almost no data of its own |
| Deployment | Render / Railway, Vercel, Docker |
| Testing | 22 unit + live integration tests |

## Features

### Quran

| Feature | Details |
|---|---|
| All 114 surahs | Metadata + full text, Arabic + English + Bengali merged |
| Single ayah | By surah/ayah or by global number (1–6236) |
| Random ayah, juz (1–30), Mushaf page (1–604) | Full text for each |
| Sajda ayahs, Quran meta | Prostration ayahs + counts and references |
| Full-text search | Arabic + translations |
| Editions | All translation editions available upstream |
| Quran.com (second source) | 114 chapters with revelation place/order, verses with Saheeh International translation, 20-resource tafsir catalogue |

### Audio

| Feature | Details |
|---|---|
| 13 reciters | Ayah + surah level audio |
| 6 bitrates | Per-ayah audio URLs |
| Playlists | Per-ayah URLs for sequential playback of a surah |

Default reciter: `ar.alafasy` (Mishary Rashid Al-Afasy).

### Prayer

| Feature | Details |
|---|---|
| Timings | By coordinates, city, or free-text address |
| Monthly calendar | Full month of timings, Gregorian or Hijri |
| Next prayer | With countdown in minutes |
| Qibla | Bearing and distance to the Kaaba, calculated locally |
| Date conversion | Gregorian → Hijri and Hijri → Gregorian |
| Methods | Calculation methods and juristic schools listed |

### Hadith, Tafsir, Names, Dua

| Feature | Details |
|---|---|
| Hadith | 10 collections, 9 languages; full-text search inside a book; section lists (Bukhari: 98); sunnah.com collection links |
| Tafsir | 27+ editions; tafsir text for a specific ayah |
| Asma-ul-Husna | All 99 Names, English + Bengali meanings |
| Dua | 22 duas across 12 categories, single dua by id |
| Daily bundle | Today's ayah + hadith + Name + Hijri date — deterministic, same for everyone all day (also powers the homepage hero) |
| Tools | Zakat calculator — 2.5% above the gold nisab (85 g) |

## Data Sources

| Feature | Source |
|---|---|
| Quran text | api.alquran.cloud (Arabic, English, Bengali and more) |
| Quran audio | cdn.islamic.network (13 reciters, ayah + surah level) |
| Prayer times | api.aladhan.com |
| Hijri calendar | api.aladhan.com |
| Qibla | Calculated locally (great-circle bearing to Kaaba) |
| Hadith | fawazahmed0/hadith-api (10 collections, 9 languages) |
| Tafsir | spa5k/tafsir_api (27+ editions) |
| Quran (2nd) | api.quran.com (chapters, verses, 20 tafsirs) |
| Asma-ul-Husna | api.islamic.app |
| Dua | Curated collection |

All sources are free and require no API key. Responses are cached in-memory (6-hour default TTL) to reduce upstream load.

## Architecture

```mermaid
flowchart LR
    UI["Web UI<br/>public/index.html<br/>hero ayah of the day<br/>prayer · hadith search · tools"]
    APP["Express app<br/>src/app.js<br/>CORS · compression<br/>90 req/min limiter"]
    ROUTES["routes/<br/>quran · qurancom · audio<br/>prayer · hadith · tafsir<br/>misc · daily · system"]
    SVC["services/<br/>quran · qurancom · audio<br/>prayer · hadith · tafsir<br/>names · daily"]
    CACHE["In-memory cache<br/>6h TTL<br/>helpers.js"]
    LOCAL["Local logic<br/>Qibla great-circle<br/>daily seed<br/>zakat math"]
    UP1["alquran.cloud<br/>Quran text"]
    UP2["api.quran.com<br/>chapters · verses"]
    UP3["api.aladhan.com<br/>prayer · Hijri"]
    UP4["hadith-api<br/>10 collections"]
    UP5["tafsir_api<br/>27+ editions"]
    UP6["islamic.network CDN<br/>recitation audio"]
    UP7["api.islamic.app<br/>99 Names"]

    UI --> APP
    APP --> ROUTES
    ROUTES --> SVC
    SVC --> CACHE
    SVC --> LOCAL
    SVC --> UP1
    SVC --> UP2
    SVC --> UP3
    SVC --> UP4
    SVC --> UP5
    SVC --> UP6
    SVC --> UP7
```

`api/index.js` is the Vercel serverless entry point wrapping the same Express app; `server.js` is the standalone entry.

### How it works

- **Aggregation, not storage.** The API holds almost no data of its own — surah metadata, reciter/bitrate rules, calculation methods, hadith book lists and the 22 duas are curated locally in `src/data/`; everything else is fetched from the free upstreams in the table above and cached in-memory for 6 hours.
- **Two Quran sources.** alquran.cloud is the primary text source (Arabic + English + Bengali merged per ayah); api.quran.com is the second source for chapters, verses with Saheeh International translation, and the 20-resource tafsir catalogue.
- **Qibla is local math.** Bearing and distance to the Kaaba are computed with a great-circle formula — no upstream call, so it works even when the prayer upstream is down.
- **Daily bundle is seeded.** `GET /api/v1/daily` picks the ayah, hadith and Name from the day's date, so every visitor sees the same bundle all day.
- **Strict validation.** Out-of-range ids return 400 instead of being silently clamped (v1 clamped surah 200 to 114). Editions are fetched once and cached, not three times per read.
- **Rate limit is real.** 90 requests/minute per IP, with `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset` headers and a `429 RATE_LIMIT_EXCEEDED` body.

### Rate Limits

Global: **90 requests / minute per IP**. Headers: `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`.

```json
{
  "success": false,
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Too many requests. Slow down.",
    "retry_after": 42
  }
}
```

## API Reference

All responses share this envelope:

```json
{
  "success": true,
  "data": { "...": "..." },
  "meta": { "request_id": "...", "timestamp": "...", "version": "2.0.0" }
}
```

Errors share one shape:

```json
{
  "success": false,
  "error": { "code": "NOT_FOUND", "message": "...", "details": null },
  "meta": { "request_id": "...", "timestamp": "...", "version": "2.0.0" }
}
```

### Quran

| Endpoint | Description |
|---|---|
| `GET /api/v1/quran/surahs` | All 114 surahs with metadata |
| `GET /api/v1/quran/surah/:number` | Full surah — Arabic + English + Bengali merged |
| `GET /api/v1/quran/surah/:number/:ayah` | Single ayah — all editions merged |
| `GET /api/v1/quran/ayah/:number` | Single ayah by global number (1–6236) |
| `GET /api/v1/quran/random` | Random ayah |
| `GET /api/v1/quran/juz/:number` | Full juz (1–30) |
| `GET /api/v1/quran/page/:number` | Full Mushaf page (1–604) |
| `GET /api/v1/quran/sajda` | Sajda (prostration) ayahs |
| `GET /api/v1/quran/meta` | Quran metadata — counts and references |
| `GET /api/v1/quran/search?q=` | Full-text search |
| `GET /api/v1/quran/editions` | All translation editions available |

Query params on surah/ayah/juz: `en=false`, `bn=false` to skip a translation; `arabicEdition=`, `enEdition=`, `bnEdition=` to override the default editions.

**Example — GET /api/v1/quran/surah/1**

```json
{
  "success": true,
  "data": {
    "number": 1,
    "name": "سورة الفاتحة",
    "englishName": "Al-Fatihah",
    "englishNameTranslation": "The Opening",
    "numberOfAyahs": 7,
    "ayahs": [
      {
        "number": 1,
        "numberInSurah": 1,
        "arabic": "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
        "translations": { "en": "In the name of Allah...", "bn": "..." }
      }
    ]
  }
}
```

### Quran.com (second source)

| Endpoint | Description |
|---|---|
| `GET /api/v1/quran/com/chapters` | 114 chapters with revelation place/order |
| `GET /api/v1/quran/com/chapter/:number/verses?translation=` | Verses with Uthmani text + translation (default Saheeh International, id 20) |
| `GET /api/v1/quran/com/tafsirs` | 20 tafsir resources |
| `GET /api/v1/quran/com/translations` | Translation catalogue |
| `GET /api/v1/quran/com/tafsir/:slug/:surah/:ayah` | Tafsir for an ayah, Quran.com source |

### Audio

| Endpoint | Description |
|---|---|
| `GET /api/v1/audio/reciters` | 13 available reciters |
| `GET /api/v1/audio/ayah/:surah/:ayah?reciter=` | Ayah audio at 6 bitrates |
| `GET /api/v1/audio/surah/:number?reciter=&bitrate=` | Full surah recitation URL |
| `GET /api/v1/audio/surah/:number/playlist?reciter=` | Per-ayah URLs for sequential playback |

### Prayer

| Endpoint | Description |
|---|---|
| `GET /api/v1/prayer/timings?lat=&lon=&method=&school=` | Prayer times by coordinates |
| `GET /api/v1/prayer/timingsByCity?city=&country=` | Prayer times by city |
| `GET /api/v1/prayer/timingsByAddress?address=` | Prayer times by free-text address |
| `GET /api/v1/prayer/calendar?lat=&lon=&year=&month=` | Full month of prayer timings |
| `GET /api/v1/prayer/hijriCalendar?lat=&lon=&year=&month=` | Full month by Hijri year/month |
| `GET /api/v1/prayer/next?lat=&lon=` | Next prayer with countdown in minutes |
| `GET /api/v1/prayer/qibla?lat=&lon=` | Bearing (degrees) and distance to the Kaaba |
| `GET /api/v1/prayer/hijri?date=DD-MM-YYYY` | Gregorian → Hijri |
| `GET /api/v1/prayer/gregorian?date=DD-MM-YYYY` | Hijri → Gregorian |
| `GET /api/v1/prayer/methods` | Calculation methods and juristic schools |

### Hadith

| Endpoint | Description |
|---|---|
| `GET /api/v1/hadith/books` | 10 collections (Bukhari, Muslim, Abu Dawud, Tirmidhi, Nasai, Ibn Majah, Malik, Nawawi 40, Qudsi 40, Dehlawi 40) |
| `GET /api/v1/hadith/:book/sections` | Section list of a book (Bukhari: 98) |
| `GET /api/v1/hadith/:book/search?q=&lang=&limit=` | Full-text search inside a book |
| `GET /api/v1/hadith/:book/:number?lang=` | Single hadith with grading (+ sunnah.com link) |
| `GET /api/v1/hadith/:book/random?lang=` | Random hadith |
| `GET /api/v1/hadith/:book/section/:num?lang=` | All hadith in a section |

`lang` accepts `eng`, `ara`, `ben`, `fra`, `ind`, `tur`, `urd` (availability varies per book).

### Tafsir

| Endpoint | Description |
|---|---|
| `GET /api/v1/tafsir/editions` | Available tafsir editions |
| `GET /api/v1/tafsir/:edition/:surah/:ayah` | Tafsir text for a specific ayah |

### Names & Dua

| Endpoint | Description |
|---|---|
| `GET /api/v1/names` | All 99 Names of Allah (English + Bengali meanings) |
| `GET /api/v1/names/:number` | Single name (1–99) |
| `GET /api/v1/names/random` | Random name |
| `GET /api/v1/dua/categories` | Dua categories (12) |
| `GET /api/v1/dua/all` | All duas (22) |
| `GET /api/v1/dua/random` | Random dua |
| `GET /api/v1/dua/:id` | Single dua by id |
| `GET /api/v1/dua/:category` | Duas filtered by category |

### Daily & Tools

| Endpoint | Description |
|---|---|
| `GET /api/v1/daily` | Today's ayah + hadith + Name + Hijri date (deterministic per day) |
| `GET /api/v1/tools/zakat?wealth=&gold_price_per_gram=&currency=` | Zakat calculator — 2.5% above the gold nisab (85 g) |

**Example — GET /api/v1/tools/zakat?wealth=2000000&gold_price_per_gram=12500&currency=BDT**

```json
{
  "success": true,
  "data": {
    "wealth": 2000000,
    "gold_price_per_gram": 12500,
    "currency": "BDT",
    "rate_percent": 2.5,
    "nisab_gold": 1062500,
    "nisab_silver": 7437500,
    "zakat_due": 50000,
    "zakat_payable": true,
    "note": "Zakat is 2.5% of wealth held for a full lunar year, due when wealth reaches the gold nisab (85g gold)."
  }
}
```

### System

| Endpoint | Description |
|---|---|
| `GET /api/v1/system/health` | Uptime, memory, cache size |
| `GET /api/v1/system/stats` | Request counters, error rate |
| `GET /api/v1` | API index — name, version, route list |

### Status codes

| Status | Meaning |
|---|---|
| `200` | Success — including empty search results (no-match search is 200 with `total: 0`, not an error) |
| `400` | Bad request — out-of-range ids (e.g. surah 200), bad date, bad coordinates, bad month |
| `404` | Unknown endpoint or resource |
| `429` | Rate limited — 90 req/min per IP |
| `502` | An upstream source failed |

## Technology Stack

<p align="center">
  <img src="https://skillicons.dev/icons?i=nodejs,express,js,html,css,vercel,docker,git,github" alt="Technology Stack">
</p>

| Technology | Purpose |
|---|---|
| Node.js 18+ | Backend runtime |
| Express 4.19 | API framework |
| HTML5 / CSS3 | Frontend structure and styling |
| JavaScript | Frontend logic |
| Vercel | Serverless deployment (`api/index.js`) |
| Render / Railway | Standalone deployment (`server.js`) |
| Docker | Containerized deployment |
| node:test | Test runner (`test/services.test.js`) |

## Installation

### Requirements

- Node.js 18+
- npm
- Internet access (all data comes from the free upstreams above)

### 1. Clone the Repository

```bash
git clone https://github.com/raihan-rifat07/IslamicAPI.git
cd IslamicAPI
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Start the Server

```bash
npm start
# UI   →  http://localhost:3000
# API  →  http://localhost:3000/api/v1
```

### 4. Run the Tests

```bash
npm test            # 22 unit + live integration tests
```

## Environment Variables

The project needs no credentials by design — no API key, no secret, no environment variable is required to run it. All upstreams are free and keyless.

## Project Structure

```text
IslamicAPI/
├── api/
│   └── index.js            # Vercel serverless entry point
├── docs/
│   └── banner.png          # README header banner
├── public/
│   ├── index.html          # Web UI (single-page app)
│   └── assets/
│       └── preview.png     # Social preview card (1200×630)
├── src/
│   ├── app.js              # Express app (CORS, compression, limiter)
│   ├── data/               # Curated local data (surah meta, reciters, duas…)
│   ├── routes/             # quran, qurancom, audio, prayer, hadith, tafsir, misc, daily, system
│   └── services/           # quran, qurancom, audio, prayer, hadith, tafsir, names, daily
├── test/
│   └── services.test.js    # 22 unit + live integration tests
├── .gitignore
├── Dockerfile
├── docker-compose.yml
├── package.json
├── README.md
├── render.yaml
├── server.js               # Standalone entry point
└── vercel.json
```

> The structure above lists the top-level files confirmed in the repo plus the `src/` / `public/` paths named in this README. It was not re-verified against a fresh file listing at rewrite time.

## Deployment

### Render / Railway

Start command: `node server.js` — or deploy from the Blueprint: `render.yaml` is included (health check `/api/v1/system/health`).

### Vercel

```bash
vercel --prod
```

`vercel.json` routes `/api/*` to `api/index.js` and everything else to the static UI.

### Docker

```bash
docker compose up --build
```

## Testing

```bash
npm test
```

`test/services.test.js` — **22 tests**, unit + live integration: Qibla from Dhaka (~278°, ~5170 km), ayah merging, dua collection (22 duas), hadith books (10), reciters (13), surah/juz/page/sajda/meta, search with no matches (200, empty), quran.com chapters/verses/tafsirs, audio playlists, prayer timings/calendar/next/qibla, hadith sections (Bukhari: 98), tafsir, names, zakat math (2,000,000 BDT at 12,500/g → 50,000 due), daily determinism, system stats counting real requests, out-of-range validation, unknown endpoint 404.

> The test count and cases above are as documented in the previous README; the suite was not re-run during this cleanup (see the report).

## Limitations & Responsible Use

- Every feature depends on a free upstream. If alquran.cloud, aladhan.com, quran.com, the hadith API or the tafsir API changes or goes down, the matching routes return `502` until the wrapper is updated. The Qibla calculation and the curated dua/names data keep working regardless.
- Translations and tafsir come from their respective sources — check the source for accuracy before quoting religious text in a publication.
- Prayer times depend on the calculation method and coordinates you pass; defaults are not a substitute for your local mosque's timetable.
- Only use the API for lawful, respectful purposes.

## Changelog

- **v2.0.0** — Daily bundle (`GET /api/v1/daily`); Quran.com as a second source (chapters, verses, 20 tafsirs); Mushaf pages, sajda ayahs, Quran meta, global ayah lookup; prayer monthly + Hijri calendars, timings by address, next prayer with countdown; hadith full-text search + section lists; Zakat calculator; 22 duas (was 16), Bengali meanings for the Names; iOS-style mobile floating action bar, Dhaka prayer times + Qibla on first open, hero ayah of the day. Bug fixes: search with no matches returned 502 (now 200, empty); `/system/stats` counted only `/system/*` requests; out-of-range ids were silently clamped instead of 400; editions were fetched uncached 3× per read; the UI called a hardcoded Vercel URL instead of its own server; try-it panels never sent query params; docs said 300 req/min (real limit: 90) and "nine" collections (there are ten); compass needle invisible in dark mode.

## Roadmap

No public roadmap is published yet. Suggestions and bug reports are welcome as GitHub issues — upstream source changes and wrapper fixes take priority.

## Contributing

1. Fork the repo and create a branch for your change.
2. Keep the UI and the API in sync — every UI action should have a matching API route.
3. Add or update tests in `test/` against the real upstream responses, not invented ones.
4. Run `npm test` before opening a pull request.
5. Never commit credentials; the project needs none by design.

## License

No license file is referenced in the current README, so no license is claimed here. Add a `LICENSE` file to the repo if you want to publish under a specific license.

---

<p align="center">
  <strong>IslamicAPI</strong>
  <br>
  Quran, Hadith, prayer times, 99 Names and Dua — one open API, no key needed.
  <br><br>
  <a href="https://github.com/raihan-rifat07/IslamicAPI">GitHub Repository</a>
  <br>
  <sub>Built with Node.js · Express · Vanilla JavaScript</sub>
</p>

---

*IslamicAPI is an independent aggregation of free public Islamic resources. It is not affiliated with alquran.cloud, quran.com, aladhan.com, or any other upstream listed above.*
