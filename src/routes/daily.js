"use strict";

const router = require("express").Router();
const daily  = require("../services/daily");
const { respond, respondError } = require("../helpers");

router.get("/", async (req, res) => {
  try {
    const result = await daily.getDaily();
    return respond(res, result);
  } catch (e) {
    return respondError(res, 502, "DAILY_FAILED", e.message);
  }
});

module.exports = router;
