# IslamicAPI

Comprehensive Islamic resources API — no API key needed.
Quran (with audio recitation), prayer times, Qibla, Hijri calendar, hadith, tafsir, Asma-ul-Husna, and dua — aggregated behind one clean interface.

## v2.0.0 — what's new

- **Daily bundle** — `GET /api/v1/daily`: today's ayah + hadith + Name + Hijri date, same for everyone all day (also powers the homepage hero).
- **Quran.com as a second source** — chapters with revelation order, verses with Saheeh International translation, 20-resource tafsir catalogue.
- **Mushaf pages, sajda ayahs, Quran meta, global ayah lookup** (`/quran/page/1`, `/quran/sajda`, `/quran/meta`, `/quran/ayah/2`).
- **Prayer**: monthly calendar, Hijri calendar, timings by free-text address, next prayer with countdown.
- **Hadith**: full-text search inside a book, section lists (Bukhari: 98), sunnah.com collection links.
- **Tools**: Zakat calculator (`/api/v1/tools/zakat`).
- **Dua**: 22 duas (was 16), single dua by id, 12 categories. **Names**: Bengali meanings added.
- **UI**: iOS-style floating action bar on mobile, Dhaka prayer times + Qibla on first open, hadith search + section picker, hero shows the ayah of the day.
- **Bugs fixed**: search with no matches returned 502 (now 200, empty); `/system/stats` counted only `/system/*` requests; out-of-range ids (e.g. surah 200) were silently clamped to 114 instead of 400; editions were fetched uncached 3× per read; the UI called a hardcoded Vercel URL instead of its own server; try-it panels never sent query params; docs said 300 req/min (real limit: 90) and "nine" collections (there are ten); compass needle invisible in dark mode.

---

## Data Sources

| Feature       | Source                                    |
|---------------|--------------------------------------------|
| Quran text    | api.alquran.cloud (Arabic, English, Bengali and more) |
| Quran audio   | cdn.islamic.network (13 reciters, ayah + surah level) |
| Prayer times  | api.aladhan.com                            |
| Hijri calendar| api.aladhan.com                            |
| Qibla         | Calculated locally (great-circle bearing to Kaaba) |
| Hadith        | fawazahmed0/hadith-api (10 collections, 9 languages) |
| Tafsir        | spa5k/tafsir_api (27+ editions)            |
| Quran (2nd)   | api.quran.com (chapters, verses, 20 tafsirs) |
| Asma-ul-Husna | api.islamic.app                            |
| Dua           | Curated collection                         |

All sources are free and require no API key. Responses are cached in-memory to reduce upstream load.

---

## Run Locally

```bash
git clone https://github.com/raihan-rifat07/IslamicAPI.git
cd IslamicAPI
npm install
npm start
# UI   →  http://localhost:3000
# API  →  http://localhost:3000/api/v1
```

---

## Docker

```bash
docker compose up --build
```

---

## Deploy

### Render / Railway
Start command: `node server.js` — or deploy from the Blueprint: `render.yaml` is included (health check `/api/v1/system/health`).

### Vercel
```bash
vercel --prod
```

---

## API Reference

All responses share this envelope:

```json
{
  "success": true,
  "data": { ... },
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

### Quran.com (second source)

| Endpoint | Description |
|---|---|
| `GET /api/v1/quran/com/chapters` | 114 chapters with revelation place/order |
| `GET /api/v1/quran/com/chapter/:number/verses?translation=` | Verses with Uthmani text + translation (default Saheeh International, id 20) |
| `GET /api/v1/quran/com/tafsirs` | 20 tafsir resources |
| `GET /api/v1/quran/com/translations` | Translation catalogue |
| `GET /api/v1/quran/com/tafsir/:slug/:surah/:ayah` | Tafsir for an ayah, Quran.com source |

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

### Audio

| Endpoint | Description |
|---|---|
| `GET /api/v1/audio/reciters` | 13 available reciters |
| `GET /api/v1/audio/ayah/:surah/:ayah?reciter=` | Ayah audio at 6 bitrates |
| `GET /api/v1/audio/surah/:number?reciter=&bitrate=` | Full surah recitation URL |
| `GET /api/v1/audio/surah/:number/playlist?reciter=` | Per-ayah URLs for sequential playback |

Default reciter: `ar.alafasy` (Mishary Rashid Al-Afasy).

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
| `GET /api/v1/tools/zakat?wealth=&gold_price_per_gram=&currency=` | Zakat calculator — 2.5% above the gold nisab (85g) |

### System

| Endpoint | Description |
|---|---|
| `GET /api/v1/system/health` | Uptime, memory, cache size |
| `GET /api/v1/system/stats` | Request counters, error rate |

---

## Rate Limits

Global: 90 requests / minute per IP. Headers: `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`.

---

## Project Structure

```
IslamicAPI/
├── test/
│   └── services.test.js         Unit + live integration tests (`npm test`, 22 tests)
├── render.yaml                  Render Blueprint (health check /api/v1/system/health)
├── src/
│   ├── app.js
│   ├── helpers.js               Cache, HTTP client, response envelope
│   ├── system-stats.js          Shared request/error counters
│   ├── data/
│   │   ├── surahs.js            Offline fallback surah metadata
│   │   ├── reciters.js          13 reciters + CDN bitrate rules
│   │   ├── calcMethods.js       Prayer calculation methods
│   │   ├── hadithBooks.js       10 hadith collections + language map
│   │   └── duas.js              Curated dua collection
│   ├── services/
│   │   ├── quran.js             alquran.cloud wrapper + multi-edition merge
│   │   ├── qurancom.js          api.quran.com wrapper (chapters, verses, tafsirs)
│   │   ├── audio.js             CDN URL builder (ayah/surah, 6 bitrates)
│   │   ├── prayer.js            Aladhan wrapper + local Qibla calculation
│   │   ├── hadith.js            fawazahmed0/hadith-api wrapper
│   │   ├── daily.js             Seeded daily bundle (ayah + hadith + name)
│   │   └── tafsir.js            spa5k/tafsir_api wrapper
│   ├── middleware/
│   │   └── limiter.js
│   └── routes/
│       ├── quran.js, qurancom.js, audio.js, prayer.js, hadith.js, tafsir.js, misc.js, daily.js, system.js
├── public/
│   └── index.html               Premium web UI
├── api/index.js                 Vercel serverless entry
├── server.js
├── Dockerfile, docker-compose.yml, vercel.json
└── .gitignore
```

---

**Author:** raihan07
