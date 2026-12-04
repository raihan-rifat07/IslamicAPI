"use strict";

// IslamicAPI v2.0.0 — unit + live integration tests (real upstreams, no mocks).
const test   = require("node:test");
const assert = require("node:assert/strict");
const { mergeAyahs } = require("../src/services/quran");
const { clamp }      = require("../src/helpers");
const prayer  = require("../src/services/prayer");
const duas    = require("../src/data/duas");
const { HADITH_BOOKS, findBook } = require("../src/data/hadithBooks");
const { RECITERS } = require("../src/data/reciters");

// --- Pure unit tests -------------------------------------------------------

test("qibla from Dhaka points ~278 deg, ~5170 km", () => {
  const q = prayer.calculateQibla(23.8103, 90.4125);
  assert.ok(q.degrees > 275 && q.degrees < 280, `bearing ${q.degrees}`);
  assert.ok(q.distanceKm > 5000 && q.distanceKm < 5300, `distance ${q.distanceKm}`);
});

test("mergeAyahs merges translations by index", () => {
  const ar = { ayahs: [{ number: 1, numberInSurah: 1, juz: 1, text: "بِسْمِ" }] };
  const en = { ayahs: [{ number: 1, numberInSurah: 1, text: "In the name" }] };
  const out = mergeAyahs([ar, en], ["arabic", "en"]);
  assert.equal(out.length, 1);
  assert.equal(out[0].arabic, "بِسْمِ");
  assert.equal(out[0].translations.en, "In the name");
});

test("clamp falls back on garbage", () => {
  assert.equal(clamp("abc", 1, 114, null), null);
  assert.equal(clamp("999", 1, 114, 5), 114);
  assert.equal(clamp("3", 1, 114, null), 3);
});

test("dua collection has 22 duas incl. new Prayer category", () => {
  assert.equal(duas.DUAS.length, 22);
  assert.ok(duas.CATEGORIES.includes("Prayer"));
  assert.ok(duas.byId("ayat-al-kursi"));
  assert.equal(duas.byCategory("Prayer").length, 1);
});

test("hadith books: 10, unknown book is null", () => {
  assert.equal(HADITH_BOOKS.length, 10);
  assert.equal(findBook("nope"), null);
  assert.equal(findBook("BUKHARI").id, "bukhari");
});

test("reciters: 13", () => {
  assert.equal(RECITERS.length, 13);
});

// --- Live server tests ----------------------------------------------------

const app = require("../src/app");
let base;

test.before(async () => {
  await new Promise((resolve) => {
    const server = app.listen(0, () => {
      base = `http://127.0.0.1:${server.address().port}`;
      global.__server = server;
      resolve();
    });
  });
});

test.after(() => {
  global.__server.close();
});

async function get(path, expectStatus = 200) {
  const r = await fetch(base + path);
  assert.equal(r.status, expectStatus, `${path} -> ${r.status}`);
  return r.json();
}

test("api root lists v2.0.0 and new routes", async () => {
  const d = await get("/api/v1");
  assert.equal(d.version, "2.0.0");
  assert.ok(d.routes["GET /api/v1/daily"]);
  assert.ok(d.routes["GET /api/v1/quran/page/:number"]);
  assert.ok(d.routes["GET /api/v1/hadith/:book/search?q="]);
});

test("quran: surahs 114, surah 1 has 7 ayahs, global ayah 2, page 1, sajda 15, meta", async () => {
  const surahs = await get("/api/v1/quran/surahs");
  assert.equal(surahs.data.total, 114);
  const s1 = await get("/api/v1/quran/surah/1");
  assert.equal(s1.data.numberOfAyahs, 7);
  assert.ok(s1.data.ayahs[0].arabic);
  assert.ok(s1.data.ayahs[0].translations.en);
  const a2 = await get("/api/v1/quran/ayah/2");
  assert.equal(a2.data.number, 2);
  assert.equal(a2.data.surah.number, 1);
  const p1 = await get("/api/v1/quran/page/1");
  assert.equal(p1.data.number, 1);
  assert.ok(p1.data.ayahs.length > 0);
  const sajda = await get("/api/v1/quran/sajda");
  assert.equal(sajda.data.total, 15);
  const meta = await get("/api/v1/quran/meta");
  assert.equal(meta.data.ayahs.count, 6236);
  assert.equal(meta.data.surahs.count, 114);
});

test("quran search: hits, and no-match is 200 with total 0 (not 502)", async () => {
  const hit = await get("/api/v1/quran/search?q=mercy");
  assert.ok(hit.data.total > 0);
  const miss = await get("/api/v1/quran/search?q=zzzzqqqx");
  assert.equal(miss.data.total, 0);
  assert.deepEqual(miss.data.results, []);
});

test("quran.com: chapters 114, ch1 verses with translation, tafsirs 20, ibn kathir 1:1", async () => {
  const ch = await get("/api/v1/quran/com/chapters");
  assert.equal(ch.data.total, 114);
  assert.equal(ch.data.chapters[0].name_simple, "Al-Fatihah");
  const v = await get("/api/v1/quran/com/chapter/1/verses");
  assert.equal(v.data.total, 7);
  assert.ok(v.data.verses[0].arabic);
  assert.ok(v.data.verses[0].translation.includes("Merciful"));
  const t = await get("/api/v1/quran/com/tafsirs");
  assert.equal(t.data.total, 20);
  const tk = await get("/api/v1/quran/com/tafsir/en-tafisr-ibn-kathir/1/1");
  assert.ok(tk.data.text && tk.data.text.length > 50);
});

test("audio: reciters 13, ayah urls, playlist offsets (surah 2 starts at global 8)", async () => {
  const r = await get("/api/v1/audio/reciters");
  assert.equal(r.data.total, 13);
  const a = await get("/api/v1/audio/ayah/2/255");
  assert.ok(a.data.urls["128"].endsWith(".mp3"));
  assert.ok(a.data.recommended.includes("ar.alafasy"));
  const pl = await get("/api/v1/audio/surah/2/playlist");
  assert.equal(pl.data.numberOfAyahs, 286);
  assert.equal(pl.data.ayahs[0].globalNumber, 8);
  assert.equal(pl.data.ayahs[285].globalNumber, 293);
});

test("prayer: Dhaka timings, by city, by address, calendar, hijri calendar, next, qibla", async () => {
  const t = await get("/api/v1/prayer/timings?lat=23.8103&lon=90.4125");
  assert.ok(t.data.timings.Fajr);
  assert.ok(t.data.timings.Isha);
  const c = await get("/api/v1/prayer/timingsByCity?city=Dhaka&country=Bangladesh");
  assert.equal(c.data.timings.Fajr, t.data.timings.Fajr);
  const a = await get("/api/v1/prayer/timingsByAddress?address=Dhaka%2C%20Bangladesh");
  assert.ok(a.data.timings.Fajr);
  const cal = await get("/api/v1/prayer/calendar?lat=23.8103&lon=90.4125&year=2026&month=11");
  assert.equal(cal.data.total, 30);
  const hcal = await get("/api/v1/prayer/hijriCalendar?lat=23.8103&lon=90.4125&year=1447&month=9");
  assert.ok(hcal.data.total >= 29);
  const next = await get("/api/v1/prayer/next?lat=23.8103&lon=90.4125");
  assert.ok(["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"].includes(next.data.next.name));
  assert.ok(next.data.next.in_minutes >= 0);
  const q = await get("/api/v1/prayer/qibla?lat=23.8103&lon=90.4125");
  assert.ok(q.data.qibla.degrees > 275 && q.data.qibla.degrees < 280);
});

test("prayer timezone helpers: Dhaka date/minutes from a fixed instant", () => {
  const d = new Date("2026-12-04T19:30:00.000Z"); // 01:30 Dec 5 in Dhaka
  assert.equal(prayer.formatDateInTimezone("Asia/Dhaka", d), "05-12-2026");
  assert.equal(prayer.minutesInTimezone("Asia/Dhaka", d), 90);
  assert.equal(prayer.formatDateInTimezone("UTC", d), "04-12-2026");
  assert.equal(prayer.isValidTimezone("Asia/Dhaka"), true);
  assert.equal(prayer.isValidTimezone("Mars/Olympus"), false);
  assert.equal(prayer.isValidTimezone(""), false);
  assert.equal(prayer.isValidTimezone(null), false);
});

test("prayer: location date beats server date (Kiritimati UTC+14) + Dhaka next under TZ=UTC", async () => {
  // Kiritimati is UTC+14: its date often differs from the UTC server date.
  const k = await get("/api/v1/prayer/timings?lat=1.87&lon=-157.4");
  assert.equal(k.data.timezone, "Pacific/Kiritimati");
  const kParts = new Intl.DateTimeFormat("en-GB", { timeZone: "Pacific/Kiritimati", day: "2-digit", month: "2-digit", year: "numeric" }).formatToParts(new Date());
  const kDate = `${kParts.find((p) => p.type === "day").value}-${kParts.find((p) => p.type === "month").value}-${kParts.find((p) => p.type === "year").value}`;
  assert.equal(k.data.date.gregorian, kDate);

  // Dhaka next prayer: recompute independently from the returned timings
  // + Dhaka "now", and require the API to agree (server runs on UTC here).
  const next = await get("/api/v1/prayer/next?lat=23.8103&lon=90.4125");
  assert.equal(next.data.timezone, "Asia/Dhaka");
  const nowParts = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Dhaka", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date());
  const nowMin = Number(nowParts.find((p) => p.type === "hour").value) * 60 + Number(nowParts.find((p) => p.type === "minute").value);
  const order = ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"];
  let expName = "Fajr", expMin = null, expTomorrow = true;
  for (const name of order) {
    const [h, m] = next.data.timings[name].split(":").map(Number);
    if (h * 60 + m > nowMin) { expName = name; expMin = h * 60 + m - nowMin; expTomorrow = false; break; }
  }
  if (expTomorrow) { const [h, m] = next.data.timings.Fajr.split(":").map(Number); expMin = 24 * 60 - nowMin + h * 60 + m; }
  assert.equal(next.data.next.name, expName);
  assert.equal(next.data.next.tomorrow, expTomorrow);
  assert.ok(Math.abs(next.data.next.in_minutes - expMin) <= 1, `in_minutes ${next.data.next.in_minutes} vs expected ${expMin}`);

  // Explicit timezone param agrees; an invalid timezone is a 400.
  const nextTz = await get("/api/v1/prayer/next?lat=23.8103&lon=90.4125&timezone=Asia/Dhaka");
  assert.equal(nextTz.data.next.name, next.data.next.name);
  await get("/api/v1/prayer/next?lat=23.8103&lon=90.4125&timezone=Mars/Olympus", 400);
  await get("/api/v1/prayer/timings?lat=23.8103&lon=90.4125&timezone=Nope/Nowhere", 400);
});

test("prayer validation: bad date, bad coords, bad month are 400", async () => {
  await get("/api/v1/prayer/timings?lat=23.8&lon=90.4&date=99-99-2026", 400);
  await get("/api/v1/prayer/timings?lat=999&lon=90.4", 400);
  await get("/api/v1/prayer/calendar?lat=23.8&lon=90.4&year=2026&month=13", 400);
  await get("/api/v1/prayer/hijri?date=32-13-2026", 400);
});

test("hadith: books 10, bukhari 1 + sunnah link, sections 98, search, unknown book 400", async () => {
  const b = await get("/api/v1/hadith/books");
  assert.equal(b.data.total, 10);
  const h1 = await get("/api/v1/hadith/bukhari/1");
  assert.ok(h1.data.text.length > 20);
  assert.equal(h1.data.sunnah_collection_url, "https://sunnah.com/bukhari");
  const sec = await get("/api/v1/hadith/bukhari/sections");
  assert.equal(sec.data.total, 98);
  assert.equal(sec.data.sections[1].title, "Revelation"); // section 0 is an empty intro section
  const sr = await get("/api/v1/hadith/bukhari/search?q=revelation&limit=5");
  assert.ok(sr.data.total > 0);
  assert.ok(sr.data.hadiths[0].text.toLowerCase().includes("revelation"));
  await get("/api/v1/hadith/nope/1", 400);
  await get("/api/v1/hadith/nope/search?q=x", 400);
});

test("tafsir: editions list, ibn kathir 1:1", async () => {
  const e = await get("/api/v1/tafsir/editions");
  assert.ok(e.data.total >= 8);
  const t = await get("/api/v1/tafsir/en-tafisr-ibn-kathir/1/1");
  assert.ok(t.data.text && t.data.text.length > 20);
});

test("names: 99, Bengali meaning present, single + random", async () => {
  const all = await get("/api/v1/names");
  assert.equal(all.data.total, 99);
  const one = await get("/api/v1/names/1");
  assert.equal(one.data.transliteration, "Ar-Rahmaan");
  assert.ok(one.data.meaning_bn);
  const rnd = await get("/api/v1/names/random");
  assert.ok(rnd.data.number >= 1 && rnd.data.number <= 99);
});

test("dua: categories 12, all 22, by id, by category", async () => {
  const cats = await get("/api/v1/dua/categories");
  assert.equal(cats.data.total, 12);
  const all = await get("/api/v1/dua/all");
  assert.equal(all.data.total, 22);
  const one = await get("/api/v1/dua/ayat-al-kursi");
  assert.equal(one.data.id, "ayat-al-kursi");
  const cat = await get("/api/v1/dua/Prayer");
  assert.equal(cat.data.total, 1);
  await get("/api/v1/dua/no-such-dua", 404);
});

test("zakat: 2,000,000 BDT at 12500/g -> 50000 due; missing price is 400", async () => {
  const z = await get("/api/v1/tools/zakat?wealth=2000000&gold_price_per_gram=12500&currency=BDT");
  assert.equal(z.data.nisab_gold, 85 * 12500);
  assert.equal(z.data.zakat_due, 50000);
  assert.equal(z.data.zakat_payable, true);
  const poor = await get("/api/v1/tools/zakat?wealth=1000&gold_price_per_gram=12500");
  assert.equal(poor.data.zakat_due, 0);
  assert.equal(poor.data.zakat_payable, false);
  await get("/api/v1/tools/zakat?wealth=2000000", 400);
});

test("daily: ayah + name + hijri present, same twice", async () => {
  const d1 = await get("/api/v1/daily");
  const d2 = await get("/api/v1/daily");
  assert.ok(d1.data.ayah.arabic);
  assert.ok(d1.data.name.number >= 1);
  assert.ok(d1.data.hijri);
  assert.equal(d1.data.ayah.number, d2.data.ayah.number);
  assert.equal(d1.data.date, d2.data.date);
});

test("system: health ok, stats counts real requests (tracking fix)", async () => {
  const h = await get("/api/v1/system/health");
  assert.equal(h.data.status, "operational");
  const st = await get("/api/v1/system/stats");
  assert.ok(st.data.requests > 10, `requests ${st.data.requests}`);
});

test("validation: out-of-range ids are 400, not silently clamped (v1 bug)", async () => {
  await get("/api/v1/quran/surah/200", 400);
  await get("/api/v1/quran/surah/0", 400);
  await get("/api/v1/quran/ayah/9999", 400);
  await get("/api/v1/quran/page/605", 400);
  await get("/api/v1/names/100", 400);
  await get("/api/v1/prayer/timings?lat=23.8&lon=90.4&method=99", 400);
});

test("unknown endpoint is 404", async () => {
  await get("/api/v1/nope", 404);
});
