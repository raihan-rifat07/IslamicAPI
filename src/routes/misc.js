"use strict";

const router = require("express").Router();
const names  = require("../services/names");
const duas   = require("../data/duas");
const { respond, respondError, intInRange } = require("../helpers");

router.get("/names", async (req, res) => {
  try {
    const list = await names.listNames();
    return respond(res, { total: list.length, names: list });
  } catch (e) {
    return respondError(res, 502, "NAMES_FAILED", e.message);
  }
});

router.get("/names/random", async (req, res) => {
  try {
    const result = await names.getRandomName();
    return respond(res, result);
  } catch (e) {
    return respondError(res, 502, "NAMES_FAILED", e.message);
  }
});

router.get("/names/:number", async (req, res) => {
  try {
    const num = intInRange(req.params.number, 1, 99);
    if (!num) return respondError(res, 400, "INVALID_NUMBER", "Name number must be between 1 and 99.");

    const result = await names.getName(num);
    if (!result) return respondError(res, 404, "NAME_NOT_FOUND", `Name ${num} not found.`);
    return respond(res, result);
  } catch (e) {
    return respondError(res, 502, "NAMES_FAILED", e.message);
  }
});

router.get("/dua/categories", (req, res) => {
  return respond(res, { total: duas.CATEGORIES.length, categories: duas.CATEGORIES });
});

router.get("/dua/random", (req, res) => {
  return respond(res, duas.random());
});

router.get("/dua/all", (req, res) => {
  return respond(res, { total: duas.DUAS.length, duas: duas.DUAS });
});

// Single dua by id first, then category — v1 had byId() in the data
// module but no route for it, and a category lookup swallowed every id.
router.get("/dua/:key", (req, res) => {
  const byId = duas.byId(req.params.key);
  if (byId) return respond(res, byId);
  const results = duas.byCategory(req.params.key);
  if (!results.length) return respondError(res, 404, "DUA_NOT_FOUND", `No dua or category found for '${req.params.key}'.`);
  return respond(res, { category: req.params.key, total: results.length, duas: results });
});

// Zakat calculator — pure local math, no upstream.
// nisab (gold) = 85g of gold, nisab (silver) = 595g; zakat = 2.5% of
// wealth above the gold nisab. Caller supplies the live gold price
// per gram in their currency, e.g. ?wealth=500000&gold_price_per_gram=12500
router.get("/tools/zakat", (req, res) => {
  const wealth = Number(req.query.wealth);
  const goldPrice = Number(req.query.gold_price_per_gram);
  if (!Number.isFinite(wealth) || wealth < 0 || req.query.wealth == null || req.query.wealth === "") return respondError(res, 400, "INVALID_WEALTH", "Query parameter 'wealth' (a number >= 0) is required.");
  if (!Number.isFinite(goldPrice) || goldPrice <= 0) return respondError(res, 400, "INVALID_GOLD_PRICE", "Query parameter 'gold_price_per_gram' (a number > 0) is required.");
  const silverPrice = req.query.silver_price_per_gram != null ? Number(req.query.silver_price_per_gram) : null;
  if (silverPrice !== null && (!Number.isFinite(silverPrice) || silverPrice <= 0)) return respondError(res, 400, "INVALID_SILVER_PRICE", "Query parameter 'silver_price_per_gram' must be a number > 0.");
  const currency = (req.query.currency || "").trim() || null;

  const nisabGold = 85 * goldPrice;
  // Silver nisab needs the SILVER price (595g of silver) — it was computed
  // from the gold price, overstating it ~100x. Null unless caller supplies it.
  const nisabSilver = silverPrice !== null ? 595 * silverPrice : null;
  const zakatDue = wealth >= nisabGold ? wealth * 0.025 : 0;

  return respond(res, {
    wealth,
    gold_price_per_gram: goldPrice,
    currency,
    rate_percent: 2.5,
    nisab_gold: nisabGold,
    nisab_silver: nisabSilver,
    zakat_due: Math.round(zakatDue * 100) / 100,
    zakat_payable: zakatDue > 0,
    note: "Zakat is 2.5% of wealth held for a full lunar year, due when wealth reaches the gold nisab (85g gold).",
  });
});

module.exports = router;
