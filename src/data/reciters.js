"use strict";

const RECITERS = [
  { id: "ar.alafasy",            name: "Mishary Rashid Al-Afasy",  arabicName: "مشاري راشد العفاسي",     style: "Murattal", defaultBitrate: 128 },
  { id: "ar.husary",             name: "Mahmoud Khalil Al-Husary", arabicName: "محمود خليل الحصري",       style: "Murattal", defaultBitrate: 128 },
  { id: "ar.husaryquartertone",  name: "Al-Husary (Quarter Tone)", arabicName: "محمود خليل الحصري",       style: "Murattal", defaultBitrate: 128 },
  { id: "ar.minshawi",           name: "Mohamed Siddiq Al-Minshawi", arabicName: "محمد صديق المنشاوي",    style: "Murattal", defaultBitrate: 128 },
  { id: "ar.minshawimujawwad",   name: "Al-Minshawi (Mujawwad)",   arabicName: "محمد صديق المنشاوي",     style: "Mujawwad", defaultBitrate: 64  },
  { id: "ar.sudais",             name: "Abdul Rahman Al-Sudais",   arabicName: "عبدالرحمن السديس",       style: "Murattal", defaultBitrate: 192 },
  { id: "ar.shuraim",            name: "Saud Al-Shuraim",          arabicName: "سعود الشريم",             style: "Murattal", defaultBitrate: 128 },
  { id: "ar.abdulbasit",         name: "Abdul Basit Abdul Samad",  arabicName: "عبد الباسط عبد الصمد",    style: "Murattal", defaultBitrate: 192 },
  { id: "ar.abdulbasitmujawwad", name: "Abdul Basit (Mujawwad)",   arabicName: "عبد الباسط عبد الصمد",    style: "Mujawwad", defaultBitrate: 192 },
  { id: "ar.ajamy",              name: "Ahmed ibn Ali Al-Ajamy",   arabicName: "أحمد بن علي العجمي",      style: "Murattal", defaultBitrate: 128 },
  { id: "ar.muhammadayoub",      name: "Muhammad Ayyoub",          arabicName: "محمد أيوب",               style: "Murattal", defaultBitrate: 128 },
  { id: "ar.hudhaify",           name: "Ali Al-Hudhaify",          arabicName: "علي بن عبدالرحمن الحذيفي", style: "Murattal", defaultBitrate: 128 },
  { id: "ar.muhammadjibreel",    name: "Muhammad Jibreel",         arabicName: "محمد جبريل",              style: "Murattal", defaultBitrate: 128 },
];

const BITRATES = [32, 40, 48, 64, 128, 192];

function findReciter(id) {
  return RECITERS.find((r) => r.id === id) || null;
}

function validBitrate(b) {
  const n = parseInt(b, 10);
  return BITRATES.includes(n) ? n : 128;
}

module.exports = { RECITERS, BITRATES, findReciter, validBitrate };
