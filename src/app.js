"use strict";

const path    = require("path");
const express = require("express");
const cors    = require("cors");
const comp    = require("compression");

const RateLimiter  = require("./middleware/limiter");
const { track }    = require("./system-stats");
const quranRouter  = require("./routes/quran");
const qurancomRouter = require("./routes/qurancom");
const audioRouter  = require("./routes/audio");
const prayerRouter = require("./routes/prayer");
const hadithRouter = require("./routes/hadith");
const tafsirRouter = require("./routes/tafsir");
const miscRouter   = require("./routes/misc");
const dailyRouter  = require("./routes/daily");
const systemRouter = require("./routes/system");

const app = express();

app.set("trust proxy", 1);
app.disable("x-powered-by");
app.use(cors({ origin: "*", methods: ["GET"], allowedHeaders: ["Content-Type"] }));
app.use(comp({ level: 6 }));
app.use(express.json({ limit: "128kb" }));
// Express's extended query parser turns ?q[]=x / ?q[a]=b into arrays/objects,
// which crashed handlers calling .trim()/.toLowerCase() on them (500/502 with
// leaked internal messages). Every query value in this API is a plain string.
app.use("/api", (req, res, next) => {
  for (const v of Object.values(req.query)) {
    if (typeof v !== "string") {
      return res.status(400).json({
        success: false,
        error: { code: "INVALID_QUERY", message: "Query parameters must be plain string values." },
      });
    }
  }
  next();
});
app.use(express.static(path.join(__dirname, "..", "public"), { maxAge: "1h" }));

const globalLimiter = new RateLimiter(60 * 1000, 90);
app.use("/api", globalLimiter.middleware());
// Request/error counters for /system/stats (v1 counted only /system/*
 // hits, so the numbers were meaningless).
app.use("/api", track);

app.get(["/api", "/api/v1"], (req, res) => {
  res.json({
    success: true,
    name:    "IslamicAPI",
    version: "2.0.1",
    author:  "raihan07",
    routes: {
      "GET /api/v1/daily":                       "Ayah + hadith + Name of the day (same all day)",
      "GET /api/v1/tools/zakat?wealth=&gold_price_per_gram=": "Zakat calculator (2.5%, gold nisab 85g)",

      "GET /api/v1/quran/surahs":              "List all 114 surahs with metadata",
      "GET /api/v1/quran/surah/:number":       "Full surah — Arabic, English, Bengali merged",
      "GET /api/v1/quran/surah/:number/:ayah": "Single ayah — Arabic, English, Bengali merged",
      "GET /api/v1/quran/ayah/:number":        "Single ayah by global number (1-6236)",
      "GET /api/v1/quran/random":              "Random ayah",
      "GET /api/v1/quran/juz/:number":         "Full juz (1-30)",
      "GET /api/v1/quran/page/:number":        "Full Mushaf page (1-604)",
      "GET /api/v1/quran/sajda":               "The sajda (prostration) ayahs",
      "GET /api/v1/quran/meta":                "Quran metadata — counts and references",
      "GET /api/v1/quran/search?q=":           "Search the Quran text",
      "GET /api/v1/quran/editions":            "List all translation editions",

      "GET /api/v1/quran/com/chapters":               "Chapters from Quran.com (revelation order/place)",
      "GET /api/v1/quran/com/chapter/:number/verses": "Chapter verses, Quran.com text + translation",
      "GET /api/v1/quran/com/tafsirs":                "Quran.com tafsir catalogue (20 resources)",
      "GET /api/v1/quran/com/translations":           "Quran.com translation catalogue",
      "GET /api/v1/quran/com/tafsir/:slug/:surah/:ayah": "Tafsir for an ayah, Quran.com source",

      "GET /api/v1/audio/reciters":                 "List available reciters",
      "GET /api/v1/audio/ayah/:surah/:ayah":        "Ayah audio URLs (multi-bitrate)",
      "GET /api/v1/audio/surah/:number":            "Full surah audio URL",
      "GET /api/v1/audio/surah/:number/playlist":   "Per-ayah audio playlist for a surah",

      "GET /api/v1/prayer/timings?lat=&lon=":       "Prayer timings by coordinates",
      "GET /api/v1/prayer/timingsByCity?city=&country=": "Prayer timings by city",
      "GET /api/v1/prayer/timingsByAddress?address=": "Prayer timings by free-text address",
      "GET /api/v1/prayer/calendar?lat=&lon=&year=&month=": "Full month of prayer timings",
      "GET /api/v1/prayer/hijriCalendar?lat=&lon=&year=&month=": "Full month by Hijri year/month",
      "GET /api/v1/prayer/next?lat=&lon=":          "Next prayer with countdown in minutes",
      "GET /api/v1/prayer/qibla?lat=&lon=":         "Qibla direction and distance to Kaaba",
      "GET /api/v1/prayer/hijri?date=":             "Gregorian to Hijri date",
      "GET /api/v1/prayer/gregorian?date=":         "Hijri to Gregorian date",
      "GET /api/v1/prayer/methods":                 "Calculation methods and schools",

      "GET /api/v1/hadith/books":               "List hadith collections",
      "GET /api/v1/hadith/:book/sections":      "Section list of a book",
      "GET /api/v1/hadith/:book/search?q=":     "Full-text search inside a book",
      "GET /api/v1/hadith/:book/:number":       "Single hadith with grading",
      "GET /api/v1/hadith/:book/random":        "Random hadith from a book",
      "GET /api/v1/hadith/:book/section/:num":  "All hadith in a section",

      "GET /api/v1/tafsir/editions":              "List tafsir editions",
      "GET /api/v1/tafsir/:edition/:surah/:ayah": "Tafsir for a specific ayah",

      "GET /api/v1/names":           "All 99 Names of Allah",
      "GET /api/v1/names/:number":   "Single name (1-99)",
      "GET /api/v1/names/random":    "Random name",

      "GET /api/v1/dua/categories":  "List dua categories",
      "GET /api/v1/dua/all":         "All duas",
      "GET /api/v1/dua/random":      "Random dua",
      "GET /api/v1/dua/:id":         "Single dua by id",
      "GET /api/v1/dua/:category":   "Duas in a category",

      "GET /api/v1/system/health":   "Service health and cache stats",
      "GET /api/v1/system/stats":    "Request counters and error rate",
    },
  });
});

app.use("/api/v1/quran/com", qurancomRouter);
app.use("/api/v1/quran",  quranRouter);
app.use("/api/v1/audio",  audioRouter);
app.use("/api/v1/prayer", prayerRouter);
app.use("/api/v1/hadith", hadithRouter);
app.use("/api/v1/tafsir", tafsirRouter);
app.use("/api/v1/daily",  dailyRouter);
app.use("/api/v1",        miscRouter);
app.use("/api/v1/system", systemRouter);

app.use("/api", (req, res) => {
  res.status(404).json({
    success: false,
    error: { code: "NOT_FOUND", message: "Unknown endpoint. See /api/v1 for available routes." },
  });
});

// Unknown non-API paths get the same JSON shape, not Express's HTML page.
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: { code: "NOT_FOUND", message: "Unknown endpoint. See /api/v1 for available routes." },
  });
});

app.use((err, req, res, next) => {
  // Body-parser errors carry their own status (400 malformed JSON,
  // 413 oversize) — those are client errors, not 500s.
  const status = err.status || err.statusCode;
  if (status && status >= 400 && status < 500) {
    return res.status(status).json({
      success: false,
      error: {
        code: status === 413 ? "PAYLOAD_TOO_LARGE" : "INVALID_BODY",
        message: status === 413 ? "Request body too large." : "Malformed request body.",
      },
    });
  }
  console.error("[error]", err.stack || err.message);
  res.status(500).json({
    success: false,
    error: { code: "INTERNAL_ERROR", message: "Unexpected server error." },
  });
});

module.exports = app;
