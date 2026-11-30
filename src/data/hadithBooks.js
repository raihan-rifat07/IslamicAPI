"use strict";

const HADITH_BOOKS = [
  { id: "bukhari",  name: "Sahih al-Bukhari", arabicName: "صحيح البخاري", compiler: "Imam Muhammad al-Bukhari", grade: "Sahih (Authentic)", languages: ["ara", "ben", "eng", "fra", "ind", "rus", "tam", "tur", "urd"] },
  { id: "muslim",   name: "Sahih Muslim",     arabicName: "صحيح مسلم",    compiler: "Imam Muslim ibn al-Hajjaj", grade: "Sahih (Authentic)", languages: ["ara", "ben", "eng", "fra", "ind", "rus", "tam", "tur", "urd"] },
  { id: "abudawud", name: "Sunan Abu Dawud",  arabicName: "سنن أبي داود", compiler: "Imam Abu Dawud",            grade: "Mixed (graded per hadith)", languages: ["ara", "ben", "eng", "fra", "ind", "rus", "tur", "urd"] },
  { id: "tirmidhi", name: "Jami At-Tirmidhi", arabicName: "جامع الترمذي", compiler: "Imam At-Tirmidhi",          grade: "Mixed (graded per hadith)", languages: ["ara", "ben", "eng", "ind", "tur", "urd"] },
  { id: "nasai",    name: "Sunan an-Nasai",   arabicName: "سنن النسائي",  compiler: "Imam An-Nasai",             grade: "Mixed (graded per hadith)", languages: ["ara", "ben", "eng", "fra", "ind", "tur", "urd"] },
  { id: "ibnmajah", name: "Sunan Ibn Majah",  arabicName: "سنن ابن ماجه", compiler: "Imam Ibn Majah",            grade: "Mixed (graded per hadith)", languages: ["ara", "ben", "eng", "fra", "ind", "tur", "urd"] },
  { id: "malik",    name: "Muwatta Malik",    arabicName: "موطأ مالك",    compiler: "Imam Malik ibn Anas",       grade: "Sahih (Authentic)", languages: ["ara", "ben", "eng", "fra", "ind", "tur", "urd"] },
  { id: "nawawi",   name: "Forty Hadith Nawawi", arabicName: "الأربعون النووية", compiler: "Imam An-Nawawi",     grade: "Sahih (Authentic)", languages: ["ara", "ben", "eng", "fra", "tur"] },
  { id: "qudsi",    name: "Forty Hadith Qudsi", arabicName: "الأربعون القدسية", compiler: "Imam Ibn Rajab",      grade: "Sahih (Authentic)", languages: ["ara", "eng", "fra"] },
  { id: "dehlawi",  name: "Forty Hadith Dehlawi", arabicName: "الأربعون الدهلوية", compiler: "Shah Waliullah Dehlawi", grade: "Sahih (Authentic)", languages: ["ara", "eng", "fra"] },
];

const LANG_MAP = {
  ar: "ara", en: "eng", bn: "ben", fr: "fra", id: "ind", ru: "rus", ta: "tam", tr: "tur", ur: "urd",
  ara: "ara", eng: "eng", ben: "ben", fra: "fra", ind: "ind", rus: "rus", tam: "tam", tur: "tur", urd: "urd",
};

function findBook(id) {
  return HADITH_BOOKS.find((b) => b.id === id.toLowerCase()) || null;
}

function normalizeLang(lang) {
  if (!lang) return "eng";
  const key = lang.toLowerCase();
  return LANG_MAP[key] || "eng";
}

function editionName(bookId, lang) {
  return `${normalizeLang(lang)}-${bookId.toLowerCase()}`;
}

module.exports = { HADITH_BOOKS, findBook, normalizeLang, editionName };
