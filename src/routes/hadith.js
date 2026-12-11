"use strict";

const router = require("express").Router();
const hadith = require("../services/hadith");
const { findBook } = require("../data/hadithBooks");
const { respond, respondError, clamp, intInRange } = require("../helpers");

function unknownBook(res, book) {
  return respondError(res, 400, "INVALID_BOOK", `Unknown hadith book: '${book}'. See /hadith/books.`);
}

router.get("/books", (req, res) => {
  const books = hadith.listBooks();
  return respond(res, { total: books.length, books });
});

router.get("/:book/sections", async (req, res) => {
  try {
    if (!findBook(req.params.book)) return unknownBook(res, req.params.book);
    const result = await hadith.listSections(req.params.book, req.query.lang);
    return respond(res, result);
  } catch (e) {
    return respondError(res, 502, "SECTIONS_FAILED", e.message);
  }
});

router.get("/:book/search", async (req, res) => {
  try {
    if (!findBook(req.params.book)) return unknownBook(res, req.params.book);
    const q = (req.query.q || "").trim();
    if (!q) return respondError(res, 400, "MISSING_QUERY", "Query parameter 'q' is required.");
    const limit = clamp(req.query.limit, 1, 50, 10);
    const result = await hadith.searchHadith(req.params.book, q, req.query.lang, limit);
    return respond(res, result);
  } catch (e) {
    return respondError(res, 502, "SEARCH_FAILED", e.message);
  }
});

router.get("/:book/random", async (req, res) => {
  try {
    if (!findBook(req.params.book)) return unknownBook(res, req.params.book);
    const result = await hadith.getRandomHadith(req.params.book, req.query.lang);
    if (!result) return respondError(res, 404, "HADITH_NOT_FOUND", "Could not fetch a random hadith from this book.");
    return respond(res, result);
  } catch (e) {
    return respondError(res, 502, "HADITH_FETCH_FAILED", e.message);
  }
});

router.get("/:book/section/:number", async (req, res) => {
  try {
    if (!findBook(req.params.book)) return unknownBook(res, req.params.book);
    const section = intInRange(req.params.number, 0, 1000);
    if (section === null) return respondError(res, 400, "INVALID_SECTION", "Section number must be a non-negative integer.");
    const result = await hadith.getSection(req.params.book, section, req.query.lang);
    if (!result) return respondError(res, 404, "SECTION_NOT_FOUND", `Section ${section} not found in ${req.params.book}.`);
    return respond(res, result);
  } catch (e) {
    return respondError(res, 502, "SECTION_FETCH_FAILED", e.message);
  }
});

router.get("/:book/:number", async (req, res) => {
  try {
    if (!findBook(req.params.book)) return unknownBook(res, req.params.book);
    const number = intInRange(req.params.number, 1, 100000);
    if (!number) return respondError(res, 400, "INVALID_NUMBER", "Hadith number must be a positive integer.");
    const result = await hadith.getHadith(req.params.book, number, req.query.lang);
    if (!result) return respondError(res, 404, "HADITH_NOT_FOUND", `Hadith ${req.params.number} not found in ${req.params.book}.`);
    return respond(res, result);
  } catch (e) {
    return respondError(res, 502, "HADITH_FETCH_FAILED", e.message);
  }
});

module.exports = router;
