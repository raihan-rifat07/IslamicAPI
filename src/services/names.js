"use strict";

const { http, cachedGet } = require("../helpers");

const BASE = "https://api.islamic.app/v1/asma-al-husna";
const WEEK = 7 * 24 * 60 * 60 * 1000;

const FALLBACK = [
  { number: 1, name: "الرَّحْمَنُ", transliteration: "Ar-Rahman", meaning: "The Most Gracious" },
  { number: 2, name: "الرَّحِيمُ",  transliteration: "Ar-Raheem", meaning: "The Most Merciful" },
  { number: 3, name: "الْمَلِكُ",   transliteration: "Al-Malik",  meaning: "The King and Sovereign" },
  { number: 4, name: "الْقُدُّوسُ", transliteration: "Al-Quddus", meaning: "The Holy One" },
  { number: 5, name: "السَّلَامُ",  transliteration: "As-Salam",  meaning: "The Source of Peace" },
];

function normalize(item) {
  if (!item) return null;
  return {
    number:          item.number,
    arabic:          item.name,
    transliteration: item.transliteration,
    meaning:         item.en?.meaning || item.meaning || null,
    meaning_bn:      item.i18n?.bn?.meaning || null,
  };
}

async function listNames() {
  try {
    const data = await cachedGet(BASE, WEEK);
    const list = data?.data;
    if (Array.isArray(list) && list.length === 99) return list.map(normalize);
    throw new Error("unexpected shape");
  } catch {
    return FALLBACK.map(normalize);
  }
}

async function getName(number) {
  try {
    const { data } = await http.get(`${BASE}/${number}`);
    if (data?.data) return normalize(data.data);
    throw new Error("not found");
  } catch {
    const list = await listNames();
    return list.find((n) => n.number === Number(number)) || null;
  }
}

async function getRandomName() {
  const list = await listNames();
  return list[Math.floor(Math.random() * list.length)];
}

module.exports = { listNames, getName, getRandomName };
