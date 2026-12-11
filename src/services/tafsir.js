"use strict";

const { http, cachedGet } = require("../helpers");

const BASE = "https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@main/tafsir";
const DAY  = 24 * 60 * 60 * 1000;

const POPULAR_EDITIONS = [
  { slug: "en-tafisr-ibn-kathir",   name: "Tafsir Ibn Kathir",        language: "English" },
  { slug: "en-al-jalalayn",         name: "Tafsir Al-Jalalayn",       language: "English" },
  { slug: "en-tafsir-maarif-ul-quran", name: "Ma'ariful Quran",       language: "English" },
  { slug: "ar-tafsir-al-tabari",    name: "Tafsir Al-Tabari",         language: "Arabic" },
  { slug: "ar-tafsir-al-qurtubi",   name: "Tafsir Al-Qurtubi",        language: "Arabic" },
  { slug: "ar-tafsir-muyassar",     name: "Tafsir Al-Muyassar",       language: "Arabic" },
  { slug: "bn-tafsir-fathul-majid", name: "Tafsir Fathul Majid",      language: "Bengali" },
  { slug: "bn-tafsir-ahsanul-bayan", name: "Tafsir Ahsanul Bayan",    language: "Bengali" },
];

async function listEditions() {
  try {
    const data = await cachedGet(`${BASE}/editions.json`, DAY);
    if (Array.isArray(data) && data.length) return data;
    throw new Error("empty");
  } catch {
    return POPULAR_EDITIONS;
  }
}

async function getTafsir(editionSlug, surah, ayah) {
  const url = `${BASE}/${encodeURIComponent(editionSlug)}/${surah}/${ayah}.json`;
  let data;
  try {
    ({ data } = await http.get(url));
  } catch (e) {
    if (e.response?.status === 404) return null;
    throw e;
  }
  if (!data) return null;

  return {
    edition: editionSlug,
    surah:   Number(surah),
    ayah:    Number(ayah),
    text:    data.text || data.tafsir || null,
  };
}

module.exports = { listEditions, getTafsir, POPULAR_EDITIONS };
