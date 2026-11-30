"use strict";

const { RECITERS, findReciter, validBitrate } = require("../data/reciters");
const quran = require("./quran");

const CDN = "https://cdn.islamic.network/quran";

function ayahAudioUrl(globalAyahNumber, reciterId, bitrate) {
  const bp = validBitrate(bitrate);
  return `${CDN}/audio/${bp}/${reciterId}/${globalAyahNumber}.mp3`;
}

function surahAudioUrl(surahNumber, reciterId, bitrate) {
  const bp = validBitrate(bitrate);
  return `${CDN}/audio-surah/${bp}/${reciterId}/${surahNumber}.mp3`;
}

async function getAyahAudio(surahNumber, ayahInSurah, reciterId) {
  const reciter = findReciter(reciterId) || RECITERS[0];
  const ayah    = await quran.getAyah(surahNumber, ayahInSurah, { en: false, bn: false });
  if (!ayah) return null;

  const globalNumber = ayah.number;
  return {
    reciter:      { id: reciter.id, name: reciter.name },
    surah:        Number(surahNumber),
    ayah:         Number(ayahInSurah),
    globalNumber,
    urls: {
      32:  ayahAudioUrl(globalNumber, reciter.id, 32),
      40:  ayahAudioUrl(globalNumber, reciter.id, 40),
      48:  ayahAudioUrl(globalNumber, reciter.id, 48),
      64:  ayahAudioUrl(globalNumber, reciter.id, 64),
      128: ayahAudioUrl(globalNumber, reciter.id, 128),
      192: ayahAudioUrl(globalNumber, reciter.id, 192),
    },
    recommended: ayahAudioUrl(globalNumber, reciter.id, reciter.defaultBitrate),
  };
}

async function getSurahAudio(surahNumber, reciterId, bitrate) {
  const reciter = findReciter(reciterId) || RECITERS[0];
  const meta    = await quran.getSurahMeta(surahNumber);
  if (!meta) return null;

  const bp = bitrate || reciter.defaultBitrate;
  return {
    reciter:       { id: reciter.id, name: reciter.name },
    surah:         Number(surahNumber),
    surahName:     meta.englishName,
    numberOfAyahs: meta.numberOfAyahs,
    bitrate:       validBitrate(bp),
    url:           surahAudioUrl(surahNumber, reciter.id, bp),
  };
}

async function getSurahAyahPlaylist(surahNumber, reciterId, bitrate) {
  const reciter = findReciter(reciterId) || RECITERS[0];
  const bp      = bitrate || reciter.defaultBitrate;
  const meta    = await quran.getSurahMeta(surahNumber);
  if (!meta) return null;

  // v1 fetched the whole surah (3 editions) just to learn ayah numbers.
  // Global ayah numbers are a running offset from the surah list instead.
  const list = await quran.getSurahList();
  let offset = 0;
  for (const s of list) {
    if (s.number === Number(surahNumber)) break;
    offset += s.numberOfAyahs;
  }

  const ayahs = [];
  for (let i = 1; i <= meta.numberOfAyahs; i++) {
    ayahs.push({
      numberInSurah: i,
      globalNumber:  offset + i,
      url:           ayahAudioUrl(offset + i, reciter.id, bp),
    });
  }

  return {
    reciter:       { id: reciter.id, name: reciter.name },
    surah:         Number(surahNumber),
    surahName:     meta.englishName,
    numberOfAyahs: meta.numberOfAyahs,
    bitrate:       validBitrate(bp),
    ayahs,
  };
}

module.exports = {
  RECITERS,
  ayahAudioUrl,
  surahAudioUrl,
  getAyahAudio,
  getSurahAudio,
  getSurahAyahPlaylist,
};
