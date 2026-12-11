"use strict";

// Quran.com (api.quran.com) as a second Quran source — mounted at
// /api/v1/quran/com/*.
const router   = require("express").Router();
const qurancom = require("../services/qurancom");
const { respond, respondError, intInRange } = require("../helpers");

router.get("/chapters", async (req, res) => {
  try {
    const list = await qurancom.getChapters(req.query.language);
    return respond(res, { total: list.length, chapters: list });
  } catch (e) {
    return respondError(res, 502, "CHAPTERS_FAILED", e.message);
  }
});

router.get("/chapter/:number/verses", async (req, res) => {
  try {
    const num = intInRange(req.params.number, 1, 114);
    if (!num) return respondError(res, 400, "INVALID_CHAPTER", "Chapter number must be between 1 and 114.");

    if (req.query.translation != null && !intInRange(req.query.translation, 1, 100000)) {
      return respondError(res, 400, "INVALID_TRANSLATION", "Translation must be a numeric resource id, e.g. 20.");
    }
    const result = await qurancom.getChapterVerses(num, { translation: req.query.translation });
    return respond(res, result);
  } catch (e) {
    return respondError(res, 502, "VERSES_FAILED", e.message);
  }
});

router.get("/tafsirs", async (req, res) => {
  try {
    const list = await qurancom.listTafsirs(req.query.language);
    return respond(res, { total: list.length, tafsirs: list });
  } catch (e) {
    return respondError(res, 502, "TAFSIRS_FAILED", e.message);
  }
});

router.get("/translations", async (req, res) => {
  try {
    const list = await qurancom.listTranslations(req.query.language);
    return respond(res, { total: list.length, translations: list });
  } catch (e) {
    return respondError(res, 502, "TRANSLATIONS_FAILED", e.message);
  }
});

router.get("/tafsir/:slug/:surah/:ayah", async (req, res) => {
  try {
    const surah = intInRange(req.params.surah, 1, 114);
    const ayah  = intInRange(req.params.ayah, 1, 286);
    if (!surah || !ayah) return respondError(res, 400, "INVALID_REFERENCE", "Provide a valid surah and ayah number.");

    const result = await qurancom.getTafsir(req.params.slug, surah, ayah);
    if (!result?.text) return respondError(res, 404, "TAFSIR_NOT_FOUND", `Tafsir not found for ${surah}:${ayah} in this edition.`);
    return respond(res, result);
  } catch (e) {
    return respondError(res, 502, "TAFSIR_FETCH_FAILED", e.message);
  }
});

module.exports = router;
