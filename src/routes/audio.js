"use strict";

const router = require("express").Router();
const audio  = require("../services/audio");
const { respond, respondError, intInRange } = require("../helpers");

router.get("/reciters", (req, res) => {
  return respond(res, { total: audio.RECITERS.length, reciters: audio.RECITERS });
});

router.get("/ayah/:surah/:ayah", async (req, res) => {
  try {
    const num  = intInRange(req.params.surah, 1, 114);
    const ayah = intInRange(req.params.ayah, 1, 286);
    if (!num || !ayah) return respondError(res, 400, "INVALID_REFERENCE", "Provide a valid surah and ayah number.");

    const result = await audio.getAyahAudio(num, ayah, req.query.reciter);
    if (!result) return respondError(res, 404, "AUDIO_NOT_FOUND", `Audio for ${num}:${ayah} not found.`);
    return respond(res, result);
  } catch (e) {
    return respondError(res, 502, "AUDIO_FETCH_FAILED", e.message);
  }
});

router.get("/surah/:number", async (req, res) => {
  try {
    const num = intInRange(req.params.number, 1, 114);
    if (!num) return respondError(res, 400, "INVALID_SURAH", "Surah number must be between 1 and 114.");

    const result = await audio.getSurahAudio(num, req.query.reciter, req.query.bitrate);
    if (!result) return respondError(res, 404, "AUDIO_NOT_FOUND", `Audio for surah ${num} not found.`);
    return respond(res, result);
  } catch (e) {
    return respondError(res, 502, "AUDIO_FETCH_FAILED", e.message);
  }
});

router.get("/surah/:number/playlist", async (req, res) => {
  try {
    const num = intInRange(req.params.number, 1, 114);
    if (!num) return respondError(res, 400, "INVALID_SURAH", "Surah number must be between 1 and 114.");

    const result = await audio.getSurahAyahPlaylist(num, req.query.reciter, req.query.bitrate);
    if (!result) return respondError(res, 404, "PLAYLIST_NOT_FOUND", `Playlist for surah ${num} not found.`);
    return respond(res, result);
  } catch (e) {
    return respondError(res, 502, "PLAYLIST_FETCH_FAILED", e.message);
  }
});

module.exports = router;
