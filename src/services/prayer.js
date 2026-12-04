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

async function fetchTimings(lat, lon, options, date) {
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

async function getTimings(lat, lon, opts) {
  const options = opts || {};
  // The request date must be the LOCATION's date, not the server's:
  // an explicit date or timezone wins; otherwise fetch once, read
  // meta.timezone from AlAdhan, and re-fetch if the location's date
  // differs from the server's date (e.g. server UTC 19:00 = Dhaka 01:00
  // next day — without this the WRONG DAY's timings come back).
  const date = options.date
    || (isValidTimezone(options.timezone) ? formatDateInTimezone(options.timezone) : formatDateNow());
  const result = await fetchTimings(lat, lon, options, date);
  if (!result) return null;
  if (!options.date && !options.timezone && isValidTimezone(result.timezone)) {
    const locDate = formatDateInTimezone(result.timezone);
    if (locDate !== date) {
      const corrected = await fetchTimings(lat, lon, options, locDate);
      if (corrected) return corrected;
    }
  }
  return result;
}

async function getTimingsByCity(city, country, opts) {
  const options = opts || {};
  const params  = new URLSearchParams({
    city,
    country,
    method: options.method != null ? options.method : 3,
    school: options.school != null ? options.school : 0,
  });
  // No date param => AlAdhan already returns the city's own today, so
  // there is no server-date bug here; an explicit date or timezone wins.
  const date = options.date
    || (isValidTimezone(options.timezone) ? formatDateInTimezone(options.timezone) : null);
  if (date) params.set("date", date);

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
  // Same location-date correction as getTimings(): the path date must be
  // the address's date, not the server's.
  const date = options.date
    || (isValidTimezone(options.timezone) ? formatDateInTimezone(options.timezone) : formatDateNow());
  const params  = new URLSearchParams({
    address,
    method: options.method != null ? options.method : 3,
    school: options.school != null ? options.school : 0,
  });

  const { data } = await http.get(`${BASE}/timingsByAddress/${date}?${params}`);
  const d = data?.data;
  if (!d) return null;

  const result = {
    address,
    date: { gregorian: d.date?.gregorian?.date, hijri: formatHijri(d.date?.hijri) },
    timings:  formatTimings(d.timings),
    method:   d.meta?.method?.name || null,
    timezone: d.meta?.timezone || null,
  };
  if (!options.date && !options.timezone && isValidTimezone(result.timezone)) {
    const locDate = formatDateInTimezone(result.timezone);
    if (locDate !== date) {
      const corrected = await fetchTimingsByAddress(address, options, locDate);
      if (corrected) return corrected;
    }
  }
  return result;
}

async function fetchTimingsByAddress(address, options, date) {
  const params = new URLSearchParams({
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
// "Now" is computed in the LOCATION's timezone (AlAdhan meta.timezone),
// never the server's local clock — on a UTC server a Dhaka user would
// otherwise get the wrong next prayer for most of the day.
async function getNextPrayer(lat, lon, opts) {
  const options = opts || {};
  const today = await getTimings(lat, lon, options);
  if (!today?.timings) return null;

  const tz = isValidTimezone(options.timezone) ? options.timezone
    : (isValidTimezone(today.timezone) ? today.timezone : null);
  const nowMin = tz ? minutesInTimezone(tz) : new Date().getHours() * 60 + new Date().getMinutes();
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

// Location-timezone helpers (Intl, no extra dependency). A bad timezone
// string throws RangeError from Intl, so every caller validates first
// with isValidTimezone().
function isValidTimezone(tz) {
  if (typeof tz !== "string" || !tz) return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

function formatDateInTimezone(tz, date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: tz, day: "2-digit", month: "2-digit", year: "numeric",
  }).formatToParts(date || new Date());
  const get = (t) => parts.find((p) => p.type === t).value;
  return `${get("day")}-${get("month")}-${get("year")}`;
}

function minutesInTimezone(tz, date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: tz, hour: "numeric", minute: "numeric", hourCycle: "h23",
  }).formatToParts(date || new Date());
  const get = (t) => Number(parts.find((p) => p.type === t).value);
  return get("hour") * 60 + get("minute");
}

async function gregorianToHijri(date, timezone) {
  // No date + a timezone => "today" in that timezone, not the server's.
  const d = date
    || (isValidTimezone(timezone) ? formatDateInTimezone(timezone) : formatDateNow());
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
  isValidTimezone,
  formatDateInTimezone,
  minutesInTimezone,
};
