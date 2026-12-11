"use strict";

// Daily bundle, deterministic per calendar day (same for every user):
// one ayah, one hadith, one Name, plus today's Hijri date.
const quran  = require("./quran");
const hadith = require("./hadith");
const names  = require("./names");
const prayer = require("./prayer");

function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function todayKey() {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, "0");
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  return `${now.getFullYear()}-${mm}-${dd}`;
}

async function getDaily() {
  const key  = todayKey();
  const rand = mulberry32(hashSeed(key));

  const globalAyah = Math.floor(rand() * 6236) + 1;
  const list = await quran.getSurahList();
  let remaining = globalAyah;
  let surahNumber = 1;
  for (const s of list) {
    if (remaining <= s.numberOfAyahs) { surahNumber = s.number; break; }
    remaining -= s.numberOfAyahs;
  }

  const [ayah, hadithItem, name, hijri] = await Promise.all([
    quran.getAyah(surahNumber, remaining, {}).catch(() => null),
    hadith.getHadith("bukhari", Math.floor(rand() * 7563) + 1, "eng").catch(() => null),
    names.getName(Math.floor(rand() * 99) + 1),
    prayer.gregorianToHijri().catch(() => null),
  ]);

  return {
    date: key,
    hijri,
    ayah,
    hadith: hadithItem,
    name,
  };
}

module.exports = { getDaily, todayKey };
