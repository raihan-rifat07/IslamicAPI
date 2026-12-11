"use strict";

// Second Quran source: Quran.com API v4 (api.quran.com) — no key needed.
// Used for chapter metadata (revelation order/place), verses with
// Saheeh International translation, and a second tafsir catalogue
// (20 resources incl. Ibn Kathir, Fathul Majid, Ahsanul Bayan).
const { cachedGet } = require("../helpers");

const BASE = "https://api.quran.com/api/v4";
const DAY  = 24 * 60 * 60 * 1000;

// Saheeh International (20). The API returns footnote <sup> tags inside
// translation text — strip all HTML so consumers get clean text.
const DEFAULT_TRANSLATION = 20;

function stripHtml(s) {
  return String(s || "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
}

async function getChapters(language) {
  const lang = language || "en";
  const data = await cachedGet(`${BASE}/chapters?language=${encodeURIComponent(lang)}`, DAY);
  return (data?.chapters || []).map((c) => ({
    id:               c.id,
    revelation_place: c.revelation_place,
    revelation_order: c.revelation_order,
    bismillah_pre:    c.bismillah_pre,
    name_simple:      c.name_simple,
    name_complex:     c.name_complex,
    name_arabic:      c.name_arabic,
    verses_count:     c.verses_count,
    pages:            c.pages,
    translated_name:  c.translated_name || null,
  }));
}

async function getChapterVerses(chapter, opts) {
  const options = opts || {};
  const translation = options.translation || DEFAULT_TRANSLATION;
  const data = await cachedGet(
    `${BASE}/verses/by_chapter/${chapter}?language=en&words=false&translations=${encodeURIComponent(translation)}&fields=text_uthmani&per_page=300`,
    DAY
  );
  const verses = data?.verses || [];
  return {
    chapter: Number(chapter),
    translation: translation,
    total: verses.length,
    verses: verses.map((v) => ({
      id:           v.id,
      verse_number: v.verse_number,
      verse_key:    v.verse_key,
      juz:          v.juz_number,
      page:         v.page_number,
      hizb:         v.hizb_number,
      ruku:         v.ruku_number,
      manzil:       v.manzil_number,
      sajdah:       v.sajdah_number || null,
      arabic:       v.text_uthmani || null,
      translation:  v.translations?.length ? stripHtml(v.translations[0].text) : null,
    })),
  };
}

async function listTafsirs(language) {
  const data = await cachedGet(`${BASE}/resources/tafsirs`, DAY);
  let list = (data?.tafsirs || []).map((t) => ({
    id:            t.id,
    slug:          t.slug,
    name:          t.name,
    author_name:   t.author_name,
    language_name: t.language_name,
  }));
  if (language) {
    const lang = language.toLowerCase();
    list = list.filter((t) => (t.language_name || "").toLowerCase() === lang);
  }
  return list;
}

async function listTranslations(language) {
  const lang = language || "en";
  const data = await cachedGet(`${BASE}/resources/translations?language=${encodeURIComponent(lang)}`, DAY);
  return (data?.translations || []).map((t) => ({
    id:            t.id,
    slug:          t.slug,
    name:          t.name,
    author_name:   t.author_name,
    language_name: t.language_name,
  }));
}

async function getTafsir(slug, surah, ayah) {
  let data;
  try {
    data = await cachedGet(
      `${BASE}/tafsirs/${encodeURIComponent(slug)}/by_ayah/${surah}:${ayah}`,
      DAY
    );
  } catch (e) {
    if (e.response?.status === 404) return null;
    throw e;
  }
  const t = data?.tafsir;
  if (!t) return null;
  const verseText = t.verses ? Object.values(t.verses)[0] : null;
  // The text lives at the top level (t.text); verses["1:1"] only carries an id.
  const text = t.text || verseText?.text || verseText?.translation || null;
  return {
    slug,
    resource_id:   t.resource_id || null,
    resource_name: t.resource_name || null,
    language:      t.language_name || null,
    surah:         Number(surah),
    ayah:          Number(ayah),
    text:          text ? stripHtml(text) : null,
  };
}

module.exports = {
  getChapters,
  getChapterVerses,
  listTafsirs,
  listTranslations,
  getTafsir,
  DEFAULT_TRANSLATION,
};
