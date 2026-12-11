"use strict";

const { http, cachedGet } = require("../helpers");
const { HADITH_BOOKS, findBook, normalizeLang, editionName } = require("../data/hadithBooks");

const BASE = "https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1";
const DAY  = 24 * 60 * 60 * 1000;

const APPROX_MAX = {
  bukhari: 7563, muslim: 7563, abudawud: 5274, tirmidhi: 3956, nasai: 5758,
  ibnmajah: 4341, malik: 1858, nawawi: 42, qudsi: 40, dehlawi: 40,
};

// sunnah.com collection slugs. Only the collection page is linked —
// hadith-api numbering does not always match sunnah.com numbering,
// so a deep link could point at the wrong hadith.
const SUNNAH_COLLECTION = {
  bukhari: "bukhari", muslim: "muslim", abudawud: "abudawud",
  tirmidhi: "tirmidhi", nasai: "nasai", ibnmajah: "ibnmajah", malik: "malik",
};

function formatHadith(item, book, edition) {
  if (!item) return null;
  return {
    book,
    edition,
    hadithNumber:   item.hadithnumber,
    arabicNumber:   item.arabicnumber ?? null,
    text:           item.text,
    grades:         (item.grades || []).map((g) => ({ gradedBy: g.name, grade: g.grade })),
    reference:      item.reference ? { book: item.reference.book, hadith: item.reference.hadith } : null,
    sunnah_collection_url: SUNNAH_COLLECTION[book] ? `https://sunnah.com/${SUNNAH_COLLECTION[book]}` : null,
  };
}

async function getHadith(bookId, number, lang) {
  const book = findBook(bookId);
  if (!book) throw new Error(`Unknown hadith book: ${bookId}`);

  const edition = editionName(book.id, lang);
  const url     = `${BASE}/editions/${edition}/${number}.json`;

  let data;
  try {
    ({ data } = await http.get(url));
  } catch (e) {
    if (e.response?.status === 404) return null;
    throw e;
  }
  const item = data?.hadiths?.[0];
  if (!item) return null;

  return {
    ...formatHadith(item, book.id, edition),
    bookName:     book.name,
    bookArabic:   book.arabicName,
    section:      data?.metadata?.section || null,
  };
}

async function getRandomHadith(bookId, lang) {
  const book = findBook(bookId);
  if (!book) throw new Error(`Unknown hadith book: ${bookId}`);

  const max = APPROX_MAX[book.id] || 1000;
  const attempts = 6;

  for (let i = 0; i < attempts; i++) {
    const n = Math.floor(Math.random() * max) + 1;
    try {
      const result = await getHadith(book.id, n, lang);
      if (result?.text) return result;
    } catch {  }
  }
  return null;
}

async function getSection(bookId, sectionNumber, lang) {
  const book = findBook(bookId);
  if (!book) throw new Error(`Unknown hadith book: ${bookId}`);

  const edition = editionName(book.id, lang);
  const url     = `${BASE}/editions/${edition}/sections/${sectionNumber}.json`;

  let data;
  try {
    ({ data } = await http.get(url));
  } catch (e) {
    if (e.response?.status === 404) return null;
    throw e;
  }
  const items = data?.hadiths || [];

  return {
    book:     book.id,
    bookName: book.name,
    edition,
    section:  sectionNumber,
    total:    items.length,
    hadiths:  items.map((h) => formatHadith(h, book.id, edition)),
  };
}

// --- Full-book data (for sections list + search) -------------------------
// A whole book is ~4-6 MB of JSON. Keep at most 2 books in a small
// dedicated cache (12h) so the shared LRU never balloons.
const fullBookCache = new Map();
const FULL_BOOK_TTL = 12 * 60 * 60 * 1000;

async function getFullBook(bookId, lang) {
  const book = findBook(bookId);
  if (!book) throw new Error(`Unknown hadith book: ${bookId}`);

  const edition = editionName(book.id, lang);
  const key = edition;
  const hit = fullBookCache.get(key);
  if (hit && Date.now() - hit.at < FULL_BOOK_TTL) return hit.data;

  const { data } = await http.get(`${BASE}/editions/${edition}.json`);
  if (!data?.hadiths) throw new Error(`Full book not available for ${bookId}`);
  if (fullBookCache.size >= 2) fullBookCache.delete(fullBookCache.keys().next().value);
  fullBookCache.set(key, { data, at: Date.now() });
  return data;
}

async function listSections(bookId, lang) {
  const book = findBook(bookId);
  if (!book) throw new Error(`Unknown hadith book: ${bookId}`);
  const full = await getFullBook(book.id, lang);
  const sections = full.metadata?.sections || {};
  return {
    book:     book.id,
    bookName: book.name,
    edition:  editionName(book.id, lang),
    total:    Object.keys(sections).length,
    sections: Object.entries(sections)
      .map(([num, title]) => ({ number: Number(num), title: title || null }))
      .sort((a, b) => a.number - b.number),
  };
}

async function searchHadith(bookId, query, lang, limit) {
  const book = findBook(bookId);
  if (!book) throw new Error(`Unknown hadith book: ${bookId}`);
  const full = await getFullBook(book.id, lang);
  const q = query.toLowerCase();
  const max = Math.min(Math.max(limit || 10, 1), 50);

  const matches = [];
  for (const h of full.hadiths || []) {
    if (typeof h.text === "string" && h.text.toLowerCase().includes(q)) {
      matches.push(formatHadith(h, book.id, editionName(book.id, lang)));
      if (matches.length >= max) break;
    }
  }
  return {
    book:     book.id,
    bookName: book.name,
    edition:  editionName(book.id, lang),
    query,
    total:    matches.length,
    limit:    max,
    hadiths:  matches,
  };
}

function listBooks() {
  return HADITH_BOOKS;
}

module.exports = { getHadith, getRandomHadith, getSection, listSections, searchHadith, listBooks };
