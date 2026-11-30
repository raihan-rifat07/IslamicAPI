"use strict";

const { http, cachedGet } = require("../helpers");
const { CALC_METHODS, SCHOOLS } = require("../data/calcMethods");

const BASE  = "https://api.aladhan.com/v1";
const HOUR  = 60 * 60 * 1000;
const DAY   = 24 * HOUR;

const KAABA_LAT = 21.4225;
const KAABA_LON = 39.8262;

function toRad(d) { return (d * Math.PI) / 180; }
function toDeg(r) { return (r * 180) / Math.PI; }

function calculateQibla(lat, lon) {
  const phi1 = toRad(lat);
  const phi2 = toRad(KAABA_LAT);
  const dLon = toRad(KAABA_LON - lon);

  const y = Math.sin(dLon) * Math.cos(phi2);
  const x = Math.cos(phi1) * Math.sin(phi2) - Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLon);
  const bearing = (toDeg(Math.atan2(y, x)) + 360) % 360;

  const R = 6371;
  const dLat2 = toRad(KAABA_LAT - lat);
  const a = Math.sin(dLat2 / 2) ** 2 + Math.cos(phi1) * Math.cos(phi2) * Math.sin(dLon / 2) ** 2;
  const distanceKm = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return { degrees: Math.round(bearing * 100) / 100, distanceKm: Math.round(distanceKm) };
}

function formatTimings(timings) {
  if (!timings) return null;
  const clean = {};
  for (const key of ["Fajr", "Sunrise", "Dhuhr", "Asr", "Sunset", "Maghrib", "Isha", "Imsak", "Midnight"]) {
    if (timings[key]) clean[key] = timings[key].split(" ")[0];
  }
  return clean;
}

async function getTimings(lat, lon, opts) {
  const options = opts || {};
  const date    = options.date || formatDateNow();
  const params  = new URLSearchParams({
    latitude:  lat,
    longitude: lon,
    method:    options.method != null ? options.method : 3,
    school:    options.school != null ? options.school : 0,
  });

  const { data } = await http.get(`${BASE}/timings/${date}?${params}`);
  const d = data?.data;
  if (!d) return null;

  return {
    date: { gregorian: d.date?.gregorian?.date, hijri: formatHijri(d.date?.hijri) },
    timings:    formatTimings(d.timings),
    method:     d.meta?.method?.name || null,
    timezone:   d.meta?.timezone || null,
    latitude:   d.meta?.latitude,
    longitude:  d.meta?.longitude,
  };
}

async function getTimingsByCity(city, country, opts) {
  const options = opts || {};
  const params  = new URLSearchParams({
    city,
    country,
    method: options.method != null ? options.method : 3,
    school: options.school != null ? options.school : 0,
  });
  if (options.date) params.set("date", options.date);

  const { data } = await http.get(`${BASE}/timingsByCity?${params}`);
  const d = data?.data;
  if (!d) return null;

  return {
    city, country,
    date: { gregorian: d.date?.gregorian?.date, hijri: formatHijri(d.date?.hijri) },
    timings:  formatTimings(d.timings),
    method:   d.meta?.method?.name || null,
    timezone: d.meta?.timezone || null,
  };
}

async function getTimingsByAddress(address, opts) {
  const options = opts || {};
  const date    = options.date || formatDateNow();
  const params  = new URLSearchParams({
    address,
    method: options.method != null ? options.method : 3,
    school: options.school != null ? options.school : 0,
  });

  const { data } = await http.get(`${BASE}/timingsByAddress/${date}?${params}`);
  const d = data?.data;
  if (!d) return null;

  return {
    address,
    date: { gregorian: d.date?.gregorian?.date, hijri: formatHijri(d.date?.hijri) },
    timings:  formatTimings(d.timings),
    method:   d.meta?.method?.name || null,
    timezone: d.meta?.timezone || null,
  };
}

function normalizeCalendarDay(d) {
  if (!d) return null;
  return {
    date: { gregorian: d.date?.gregorian?.date, hijri: formatHijri(d.date?.hijri) },
    timings:  formatTimings(d.timings),
    timezone: d.meta?.timezone || null,
  };
}

// Full month of timings (Gregorian calendar month).
async function getCalendar(lat, lon, year, month, opts) {
  const options = opts || {};
  const params  = new URLSearchParams({
    latitude:  lat,
    longitude: lon,
    method:    options.method != null ? options.method : 3,
    school:    options.school != null ? options.school : 0,
  });
  const data = await cachedGet(`${BASE}/calendar/${year}/${month}?${params}`, HOUR);
  const days = data?.data;
  if (!Array.isArray(days)) return null;
  return { year: Number(year), month: Number(month), total: days.length, days: days.map(normalizeCalendarDay) };
}

// Full month of timings by Hijri year/month.
async function getHijriCalendar(lat, lon, year, month, opts) {
  const options = opts || {};
  const params  = new URLSearchParams({
    latitude:  lat,
    longitude: lon,
    method:    options.method != null ? options.method : 3,
    school:    options.school != null ? options.school : 0,
  });
  const data = await cachedGet(`${BASE}/hijriCalendar/${year}/${month}?${params}`, HOUR);
  const days = data?.data;
  if (!Array.isArray(days)) return null;
  return { hijriYear: Number(year), hijriMonth: Number(month), total: days.length, days: days.map(normalizeCalendarDay) };
}

const NEXT_ORDER = ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"];

// Next prayer from today's timings, with a countdown in minutes.
async function getNextPrayer(lat, lon, opts) {
  const today = await getTimings(lat, lon, opts);
  if (!today?.timings) return null;

  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  for (const name of NEXT_ORDER) {
    const v = today.timings[name];
    if (!v) continue;
    const [h, m] = v.split(":").map(Number);
    const at = h * 60 + m;
    if (at > nowMin) {
      return { ...today, next: { name, time: v, in_minutes: at - nowMin, tomorrow: false } };
    }
  }
  const fajr = today.timings.Fajr;
  const [h, m] = (fajr || "05:00").split(":").map(Number);
  return { ...today, next: { name: "Fajr", time: fajr, in_minutes: (24 * 60 - nowMin) + h * 60 + m, tomorrow: true } };
}

function formatHijri(h) {
  if (!h) return null;
  return {
    date:      h.date,
    day:       h.day,
    month:     { number: h.month?.number, en: h.month?.en, ar: h.month?.ar },
    year:      h.year,
    weekday:   h.weekday?.en,
    holidays:  h.holidays || [],
  };
}

function formatDateNow() {
  const now = new Date();
  const dd  = String(now.getDate()).padStart(2, "0");
  const mm  = String(now.getMonth() + 1).padStart(2, "0");
  return `${dd}-${mm}-${now.getFullYear()}`;
}

async function gregorianToHijri(date) {
  const d = date || formatDateNow();
  const cacheable = await cachedGet(`${BASE}/gToH/${d}`, DAY);
  return formatHijri(cacheable?.data?.hijri);
}

async function hijriToGregorian(date) {
  const cacheable = await cachedGet(`${BASE}/hToG/${date}`, DAY);
  const g = cacheable?.data?.gregorian;
  if (!g) return null;
  return { date: g.date, day: g.day, month: { number: g.month?.number, en: g.month?.en }, year: g.year, weekday: g.weekday?.en };
}

function listMethods() {
  return CALC_METHODS;
}

function listSchools() {
  return SCHOOLS;
}

module.exports = {
  getTimings,
  getTimingsByCity,
  getTimingsByAddress,
  getCalendar,
  getHijriCalendar,
  getNextPrayer,
  calculateQibla,
  gregorianToHijri,
  hijriToGregorian,
  listMethods,
  listSchools,
  formatDateNow,
};
