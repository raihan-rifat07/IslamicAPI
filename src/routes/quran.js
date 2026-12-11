"use strict";

const router = require("express").Router();
const quran  = require("../services/quran");
const { respond, respondError, intInRange } = require("../helpers");

function parseEditionOpts(query) {
  return {
    en: query.en !== "false",
    bn: query.bn !== "false",
    arabicEdition: query.arabicEdition,
    enEdition:     query.enEdition,
    bnEdition:     query.bnEdition,
  };
}

router.get("/surahs", async (req, res) => {
  try {
    const list = await quran.getSurahList();
    return respond(res, { total: list.length, surahs: list });
  } catch (e) {
    return respondError(res, 502, "SURAH_LIST_FAILED", e.message);
  }
});

router.get("/surah/:number", async (req, res) => {
  try {
    const num = intInRange(req.params.number, 1, 114);
    if (!num) return respondError(res, 400, "INVALID_SURAH", "Surah number must be between 1 and 114.");

    const surah = await quran.getSurah(num, parseEditionOpts(req.query));
    if (!surah) return respondError(res, 404, "SURAH_NOT_FOUND", `Surah ${num} not found.`);
    return respond(res, surah);
  } catch (e) {
    return respondError(res, 502, "SURAH_FETCH_FAILED", e.message);
  }
});

router.get("/surah/:number/:ayah", async (req, res) => {
  try {
    const num  = intInRange(req.params.number, 1, 114);
    const ayah = intInRange(req.params.ayah, 1, 286);
    if (!num || !ayah) return respondError(res, 400, "INVALID_REFERENCE", "Provide a valid surah and ayah number.");

    const result = await quran.getAyah(num, ayah, parseEditionOpts(req.query));
    if (!result) return respondError(res, 404, "AYAH_NOT_FOUND", `Ayah ${num}:${ayah} not found.`);
    return respond(res, result);
  } catch (e) {
    return respondError(res, 502, "AYAH_FETCH_FAILED", e.message);
  }
});

// Global ayah number (1-6236).
router.get("/ayah/:number", async (req, res) => {
  try {
    const num = intInRange(req.params.number, 1, 6236);
    if (!num) return respondError(res, 400, "INVALID_AYAH", "Ayah number must be between 1 and 6236.");

    const result = await quran.getAyahByNumber(num, parseEditionOpts(req.query));
    if (!result) return respondError(res, 404, "AYAH_NOT_FOUND", `Ayah ${num} not found.`);
    return respond(res, result);
  } catch (e) {
    return respondError(res, 502, "AYAH_FETCH_FAILED", e.message);
  }
});

router.get("/random", async (req, res) => {
  try {
    const result = await quran.getRandomAyah(parseEditionOpts(req.query));
    return respond(res, result);
  } catch (e) {
    return respondError(res, 502, "RANDOM_FAILED", e.message);
  }
});

router.get("/juz/:number", async (req, res) => {
  try {
    const num = intInRange(req.params.number, 1, 30);
    if (!num) return respondError(res, 400, "INVALID_JUZ", "Juz number must be between 1 and 30.");

    const result = await quran.getJuz(num, parseEditionOpts(req.query));
    if (!result) return respondError(res, 404, "JUZ_NOT_FOUND", `Juz ${num} not found.`);
    return respond(res, result);
  } catch (e) {
    return respondError(res, 502, "JUZ_FETCH_FAILED", e.message);
  }
});

router.get("/page/:number", async (req, res) => {
  try {
    const num = intInRange(req.params.number, 1, 604);
    if (!num) return respondError(res, 400, "INVALID_PAGE", "Page number must be between 1 and 604.");

    const result = await quran.getPage(num, parseEditionOpts(req.query));
    if (!result) return respondError(res, 404, "PAGE_NOT_FOUND", `Page ${num} not found.`);
    return respond(res, result);
  } catch (e) {
    return respondError(res, 502, "PAGE_FETCH_FAILED", e.message);
  }
});

router.get("/sajda", async (req, res) => {
  try {
    const ayahs = await quran.getSajda(parseEditionOpts(req.query));
    return respond(res, { total: ayahs.length, ayahs });
  } catch (e) {
    return respondError(res, 502, "SAJDA_FAILED", e.message);
  }
});

router.get("/meta", async (req, res) => {
  try {
    const meta = await quran.getMeta();
    if (!meta) return respondError(res, 502, "META_FAILED", "Could not fetch Quran metadata.");
    return respond(res, meta);
  } catch (e) {
    return respondError(res, 502, "META_FAILED", e.message);
  }
});

router.get("/search", async (req, res) => {
  try {
    const q = (req.query.q || "").trim();
    if (!q) return respondError(res, 400, "MISSING_QUERY", "Query parameter 'q' is required.");
    if (req.query.surah && req.query.surah !== "all") {
      const s = intInRange(req.query.surah, 1, 114);
      if (!s) return respondError(res, 400, "INVALID_SURAH", "Surah filter must be 'all' or 1-114.");
    }

    const results = await quran.search(q, { surah: req.query.surah, lang: req.query.lang, edition: req.query.edition });
    return respond(res, { query: q, total: results.length, results });
  } catch (e) {
    return respondError(res, 502, "SEARCH_FAILED", e.message);
  }
});

router.get("/editions", async (req, res) => {
  try {
    const { format, type } = req.query;
    if (format && !["text", "audio"].includes(format)) {
      return respondError(res, 400, "INVALID_FORMAT", "Format filter must be 'text' or 'audio'.");
    }
    if (type && !["translation", "tafsir", "transliteration", "versebyverse", "quran"].includes(type)) {
      return respondError(res, 400, "INVALID_TYPE", "Type filter must be translation, tafsir, transliteration, versebyverse or quran.");
    }
    const list = await quran.listEditions({ format: req.query.format, language: req.query.language, type: req.query.type });
    return respond(res, { total: list.length, editions: list });
  } catch (e) {
    return respondError(res, 502, "EDITIONS_FAILED", e.message);
  }
});

module.exports = router;
