"use strict";

const { http, cachedGet, cache } = require("../helpers");
const { SURAH_FALLBACK } = require("../data/surahs");

const BASE = "https://api.alquran.cloud/v1";
const DAY  = 24 * 60 * 60 * 1000;

const DEFAULT_EDITIONS = {
  arabic: "quran-uthmani",
  en: "en.sahih",
  bn: "bn.bengali",
};

async function getSurahList() {
  try {
    const data = await cachedGet(`${BASE}/surah`, DAY);
    const list = data?.data;
    if (Array.isArray(list) && list.length === 114) return list;
    throw new Error("unexpected shape");
  } catch {
    return SURAH_FALLBACK;
  }
}

async function getSurahMeta(number) {
  const list = await getSurahList();
  return list.find((s) => s.number === Number(number)) || null;
}

// Editions are static text — cache them for a day instead of hitting the
// upstream 3x on every surah/juz/page read (v1 fetched uncached every time).
async function fetchEdition(path) {
  try {
    const data = await cachedGet(`${BASE}/${path}`, DAY);
    return data?.data || null;
  } catch (e) {
    // Upstream 404 = no such ayah/edition (e.g. surah 1 ayah 8) — callers
    // already turn null into a 404; it must not surface as a 502.
    if (e.response?.status === 404) return null;
    throw e;
  }
}

function mergeAyahs(editionResults, editionKeys) {
  const base = editionResults[0];
  if (!base || !Array.isArray(base.ayahs)) return [];

  return base.ayahs.map((ayah, idx) => {
    const merged = {
      number:        ayah.number,
      numberInSurah: ayah.numberInSurah,
      juz:           ayah.juz,
      manzil:        ayah.manzil,
      page:          ayah.page,
      ruku:          ayah.ruku,
      hizbQuarter:   ayah.hizbQuarter,
      sajda:         ayah.sajda || false,
      arabic:        ayah.text,
      translations:  {},
    };
    for (let i = 1; i < editionResults.length; i++) {
      const key = editionKeys[i];
      const other = editionResults[i]?.ayahs?.[idx];
      if (other) merged.translations[key] = other.text;
    }
    return merged;
  });
}

function editionCalls(kind, ref, opts) {
  const options    = opts || {};
  const arabicEd   = options.arabicEdition || DEFAULT_EDITIONS.arabic;
  const editionKeys = ["arabic"];
  const calls        = [fetchEdition(`${kind}/${ref}/${encodeURIComponent(arabicEd)}`)];

  if (options.en !== false) { editionKeys.push("en"); calls.push(fetchEdition(`${kind}/${ref}/${encodeURIComponent(options.enEdition || DEFAULT_EDITIONS.en)}`)); }
  if (options.bn !== false) { editionKeys.push("bn"); calls.push(fetchEdition(`${kind}/${ref}/${encodeURIComponent(options.bnEdition || DEFAULT_EDITIONS.bn)}`)); }

  return { editionKeys, calls };
}

async function getSurah(number, opts) {
  const { editionKeys, calls } = editionCalls("surah", number, opts);
  const results = await Promise.all(calls);
  const base    = results[0];
  if (!base) return null;

  return {
    number:                 base.number,
    name:                   base.name,
    englishName:            base.englishName,
    englishNameTranslation: base.englishNameTranslation,
    numberOfAyahs:          base.numberOfAyahs,
    revelationType:         base.revelationType,
    ayahs:                  mergeAyahs(results, editionKeys),
  };
}

async function getAyah(surahNumber, ayahNumber, opts) {
  const ref = `${surahNumber}:${ayahNumber}`;
  const { editionKeys, calls } = editionCalls("ayah", ref, opts);
  const results = await Promise.all(calls);
  const base    = results[0];
  if (!base) return null;

  const merged = {
    number:        base.number,
    numberInSurah: base.numberInSurah,
    juz:           base.juz,
    manzil:        base.manzil,
    page:          base.page,
    ruku:          base.ruku,
    hizbQuarter:   base.hizbQuarter,
    sajda:         base.sajda || false,
    arabic:        base.text,
    translations:  {},
    surah: base.surah ? {
      number:                 base.surah.number,
      name:                   base.surah.name,
      englishName:            base.surah.englishName,
      englishNameTranslation: base.surah.englishNameTranslation,
      revelationType:         base.surah.revelationType,
    } : null,
  };

  for (let i = 1; i < results.length; i++) {
    if (results[i]) merged.translations[editionKeys[i]] = results[i].text;
  }

  return merged;
}

// Global ayah number (1-6236) — no surah needed.
async function getAyahByNumber(globalNumber, opts) {
  const options  = opts || {};
  const arabicEd = options.arabicEdition || DEFAULT_EDITIONS.arabic;

  const editionKeys = ["arabic"];
  const calls        = [fetchEdition(`ayah/${globalNumber}/${encodeURIComponent(arabicEd)}`)];

  if (options.en !== false) { editionKeys.push("en"); calls.push(fetchEdition(`ayah/${globalNumber}/${encodeURIComponent(options.enEdition || DEFAULT_EDITIONS.en)}`)); }
  if (options.bn !== false) { editionKeys.push("bn"); calls.push(fetchEdition(`ayah/${globalNumber}/${encodeURIComponent(options.bnEdition || DEFAULT_EDITIONS.bn)}`)); }

  const results = await Promise.all(calls);
  const base    = results[0];
  if (!base) return null;

  const merged = {
    number:        base.number,
    numberInSurah: base.numberInSurah,
    juz:           base.juz,
    manzil:        base.manzil,
    page:          base.page,
    ruku:          base.ruku,
    hizbQuarter:   base.hizbQuarter,
    sajda:         base.sajda || false,
    arabic:        base.text,
    translations:  {},
    surah: base.surah ? {
      number:                 base.surah.number,
      name:                   base.surah.name,
      englishName:            base.surah.englishName,
      englishNameTranslation: base.surah.englishNameTranslation,
      revelationType:         base.surah.revelationType,
    } : null,
  };

  for (let i = 1; i < results.length; i++) {
    if (results[i]) merged.translations[editionKeys[i]] = results[i].text;
  }

  return merged;
}

async function getRandomAyah(opts) {
  const globalNumber = Math.floor(Math.random() * 6236) + 1;
  const list = await getSurahList();
  let remaining = globalNumber;
  let surahNumber = 1;
  for (const s of list) {
    const count = s.numberOfAyahs;
    if (remaining <= count) { surahNumber = s.number; break; }
    remaining -= count;
  }
  return getAyah(surahNumber, remaining, opts);
}

async function getJuz(number, opts) {
  const { editionKeys, calls } = editionCalls("juz", number, opts);
  const results = await Promise.all(calls);
  const base    = results[0];
  if (!base) return null;

  return {
    number: Number(number),
    ayahs:  mergeAyahs(results, editionKeys),
  };
}

// Mushaf page (1-604) — same merged shape as juz.
async function getPage(number, opts) {
  const { editionKeys, calls } = editionCalls("page", number, opts);
  const results = await Promise.all(calls);
  const base    = results[0];
  if (!base) return null;

  return {
    number: Number(number),
    ayahs:  mergeAyahs(results, editionKeys),
  };
}

// The sajda (prostration) ayahs (upstream lists 15).
async function getSajda(opts) {
  const options  = opts || {};
  const arabicEd = options.arabicEdition || DEFAULT_EDITIONS.arabic;
  const data = await fetchEdition(`sajda/${encodeURIComponent(arabicEd)}`);
  const ayahs = data?.ayahs || [];
  return ayahs.map((a) => ({
    number:        a.number,
    numberInSurah: a.numberInSurah,
    juz:           a.juz,
    page:          a.page,
    sajda:         a.sajda || false,
    arabic:        a.text,
    surah: a.surah ? {
      number:      a.surah.number,
      name:        a.surah.name,
      englishName: a.surah.englishName,
    } : null,
  }));
}

async function getMeta() {
  const data = await cachedGet(`${BASE}/meta`, DAY);
  return data?.data || null;
}

async function search(query, opts) {
  const options = opts || {};
  const surah   = options.surah || "all";
  const lang    = options.lang || "en";
  const edition = options.edition || (lang === "bn" ? DEFAULT_EDITIONS.bn : DEFAULT_EDITIONS.en);

  try {
    const { data } = await http.get(`${BASE}/search/${encodeURIComponent(query)}/${encodeURIComponent(surah)}/${encodeURIComponent(edition)}`);
    const matches  = data?.data?.matches || [];
    return matches.map((m) => ({
      number:        m.number,
      numberInSurah: m.numberInSurah,
      text:          m.text,
      surah: {
        number:      m.surah?.number,
        name:        m.surah?.name,
        englishName: m.surah?.englishName,
      },
    }));
  } catch (e) {
    // Upstream answers 404 when nothing matches — that is an empty result,
    // not a server error (v1 turned it into a 502).
    if (e.response?.status === 404) return [];
    throw e;
  }
}

async function listEditions(filters) {
  const f = filters || {};
  let path = "edition";
  const params = [];
  if (f.format)   params.push(`format=${encodeURIComponent(f.format)}`);
  if (f.language) params.push(`language=${encodeURIComponent(f.language)}`);
  if (f.type)     params.push(`type=${encodeURIComponent(f.type)}`);
  if (params.length) path += `?${params.join("&")}`;

  try {
    const data = await cachedGet(`${BASE}/${path}`, DAY);
    return data?.data || [];
  } catch (e) {
    if (e.response?.status === 404) return [];
    throw e;
  }
}

module.exports = {
  getSurahList,
  getSurahMeta,
  getSurah,
  getAyah,
  getAyahByNumber,
  getRandomAyah,
  getJuz,
  getPage,
  getSajda,
  getMeta,
  search,
  listEditions,
  mergeAyahs,
  DEFAULT_EDITIONS,
};
