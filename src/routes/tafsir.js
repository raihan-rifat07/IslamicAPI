"use strict";

const router = require("express").Router();
const tafsir = require("../services/tafsir");
const { respond, respondError, intInRange } = require("../helpers");

router.get("/editions", async (req, res) => {
  try {
    const list = await tafsir.listEditions();
    return respond(res, { total: list.length, editions: list });
  } catch (e) {
    return respondError(res, 502, "EDITIONS_FAILED", e.message);
  }
});

router.get("/:edition/:surah/:ayah", async (req, res) => {
  try {
    const surah = intInRange(req.params.surah, 1, 114);
    const ayah  = intInRange(req.params.ayah, 1, 286);
    if (!surah || !ayah) return respondError(res, 400, "INVALID_REFERENCE", "Provide a valid surah and ayah number.");

    const result = await tafsir.getTafsir(req.params.edition, surah, ayah);
    if (!result?.text) return respondError(res, 404, "TAFSIR_NOT_FOUND", `Tafsir not found for ${surah}:${ayah} in this edition.`);
    return respond(res, result);
  } catch (e) {
    return respondError(res, 502, "TAFSIR_FETCH_FAILED", e.message);
  }
});

module.exports = router;
