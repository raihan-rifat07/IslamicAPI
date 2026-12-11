"use strict";

const router = require("express").Router();
const prayer = require("../services/prayer");
const { respond, respondError, intInRange } = require("../helpers");

// AlAdhan silently returns TODAY's timings for an invalid date, and
// errors for non-numeric coords — validate here so a bad request is a
// 400, not a misleading 200 (v1 passed everything through raw).
function isValidDateDDMMYYYY(s) {
  if (typeof s !== "string" || !/^\d{2}-\d{2}-\d{4}$/.test(s)) return false;
  const [dd, mm, yyyy] = s.split("-").map(Number);
  if (mm < 1 || mm > 12 || dd < 1 || dd > 31) return false;
  const d = new Date(yyyy, mm - 1, dd);
  return d.getFullYear() === yyyy && d.getMonth() === mm - 1 && d.getDate() === dd;
}

function parseCoords(req) {
  const lat = req.query.lat === "" || req.query.lat == null ? NaN : Number(req.query.lat);
  const lon = req.query.lon === "" || req.query.lon == null ? NaN : Number(req.query.lon);
  if (isNaN(lat) || isNaN(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) return null;
  return { lat, lon };
}

function badCoords(res) {
  return respondError(res, 400, "INVALID_COORDINATES", "'lat' must be -90..90 and 'lon' -180..180.");
}

function parseMethodSchool(query) {
  const method = query.method != null ? intInRange(query.method, 0, 23) : undefined;
  const school = query.school != null ? intInRange(query.school, 0, 1) : undefined;
  if (query.method != null && method === null) return { error: "INVALID_METHOD" };
  if (query.school != null && school === null) return { error: "INVALID_SCHOOL" };
  return { method, school };
}

function checkDateParam(req, res) {
  if (req.query.date && !isValidDateDDMMYYYY(req.query.date)) {
    respondError(res, 400, "INVALID_DATE", "Date must be a real date in DD-MM-YYYY format.");
    return false;
  }
  return true;
}

// Optional ?timezone= (IANA name, e.g. Asia/Dhaka): the date / "now" are
// derived in that timezone instead of the server's local time.
function checkTimezoneParam(req, res) {
  if (req.query.timezone && !prayer.isValidTimezone(req.query.timezone)) {
    respondError(res, 400, "INVALID_TIMEZONE", "Timezone must be a valid IANA timezone, e.g. 'Asia/Dhaka'.");
    return false;
  }
  return true;
}

router.get("/timings", async (req, res) => {
  try {
    const coords = parseCoords(req);
    if (!coords) return badCoords(res);
    if (!checkDateParam(req, res)) return;
    if (!checkTimezoneParam(req, res)) return;
    const ms = parseMethodSchool(req.query);
    if (ms.error) return respondError(res, 400, ms.error, "Check 'method' (0-23) and 'school' (0-1).");

    const result = await prayer.getTimings(coords.lat, coords.lon, { method: ms.method, school: ms.school, date: req.query.date, timezone: req.query.timezone });
    if (!result) return respondError(res, 502, "TIMINGS_FAILED", "Could not compute prayer timings.");
    return respond(res, result);
  } catch (e) {
    return respondError(res, 502, "TIMINGS_FAILED", e.message);
  }
});

router.get("/timingsByCity", async (req, res) => {
  try {
    const { city, country, method, school, date } = req.query;
    if (!city || !country) return respondError(res, 400, "MISSING_LOCATION", "Query parameters 'city' and 'country' are required.");
    if (!checkDateParam(req, res)) return;
    if (!checkTimezoneParam(req, res)) return;
    const ms = parseMethodSchool(req.query);
    if (ms.error) return respondError(res, 400, ms.error, "Check 'method' (0-23) and 'school' (0-1).");

    const result = await prayer.getTimingsByCity(city, country, { method: ms.method, school: ms.school, date, timezone: req.query.timezone });
    if (!result) return respondError(res, 502, "TIMINGS_FAILED", "Could not compute prayer timings.");
    return respond(res, result);
  } catch (e) {
    return respondError(res, 502, "TIMINGS_FAILED", e.message);
  }
});

router.get("/timingsByAddress", async (req, res) => {
  try {
    const { address } = req.query;
    if (!address) return respondError(res, 400, "MISSING_ADDRESS", "Query parameter 'address' is required, e.g. 'Dhaka, Bangladesh'.");
    if (!checkDateParam(req, res)) return;
    if (!checkTimezoneParam(req, res)) return;
    const ms = parseMethodSchool(req.query);
    if (ms.error) return respondError(res, 400, ms.error, "Check 'method' (0-23) and 'school' (0-1).");

    const result = await prayer.getTimingsByAddress(address, { method: ms.method, school: ms.school, date: req.query.date, timezone: req.query.timezone });
    if (!result) return respondError(res, 502, "TIMINGS_FAILED", "Could not compute prayer timings.");
    return respond(res, result);
  } catch (e) {
    return respondError(res, 502, "TIMINGS_FAILED", e.message);
  }
});

// Full month of timings: /prayer/calendar?lat=&lon=&year=2026&month=11
router.get("/calendar", async (req, res) => {
  try {
    const coords = parseCoords(req);
    if (!coords) return badCoords(res);
    const year  = intInRange(req.query.year, 1900, 2100);
    const month = intInRange(req.query.month, 1, 12);
    if (!year || !month) return respondError(res, 400, "INVALID_YEAR_MONTH", "Provide 'year' (1900-2100) and 'month' (1-12).");
    const ms = parseMethodSchool(req.query);
    if (ms.error) return respondError(res, 400, ms.error, "Check 'method' (0-23) and 'school' (0-1).");

    const result = await prayer.getCalendar(coords.lat, coords.lon, year, month, { method: ms.method, school: ms.school });
    if (!result) return respondError(res, 502, "CALENDAR_FAILED", "Could not fetch the monthly calendar.");
    return respond(res, result);
  } catch (e) {
    return respondError(res, 502, "CALENDAR_FAILED", e.message);
  }
});

// Full month by Hijri year/month: /prayer/hijriCalendar?lat=&lon=&year=1447&month=9
router.get("/hijriCalendar", async (req, res) => {
  try {
    const coords = parseCoords(req);
    if (!coords) return badCoords(res);
    const year  = intInRange(req.query.year, 1300, 1600);
    const month = intInRange(req.query.month, 1, 12);
    if (!year || !month) return respondError(res, 400, "INVALID_YEAR_MONTH", "Provide Hijri 'year' (1300-1600) and 'month' (1-12).");
    const ms = parseMethodSchool(req.query);
    if (ms.error) return respondError(res, 400, ms.error, "Check 'method' (0-23) and 'school' (0-1).");

    const result = await prayer.getHijriCalendar(coords.lat, coords.lon, year, month, { method: ms.method, school: ms.school });
    if (!result) return respondError(res, 502, "CALENDAR_FAILED", "Could not fetch the Hijri monthly calendar.");
    return respond(res, result);
  } catch (e) {
    return respondError(res, 502, "CALENDAR_FAILED", e.message);
  }
});

// Next prayer + countdown: /prayer/next?lat=&lon=&timezone=Asia/Dhaka
router.get("/next", async (req, res) => {
  try {
    const coords = parseCoords(req);
    if (!coords) return badCoords(res);
    if (!checkTimezoneParam(req, res)) return;
    const ms = parseMethodSchool(req.query);
    if (ms.error) return respondError(res, 400, ms.error, "Check 'method' (0-23) and 'school' (0-1).");

    const result = await prayer.getNextPrayer(coords.lat, coords.lon, { method: ms.method, school: ms.school, timezone: req.query.timezone });
    if (!result) return respondError(res, 502, "NEXT_FAILED", "Could not compute the next prayer.");
    return respond(res, result);
  } catch (e) {
    return respondError(res, 502, "NEXT_FAILED", e.message);
  }
});

router.get("/qibla", (req, res) => {
  const coords = parseCoords(req);
  if (!coords) return badCoords(res);

  const result = prayer.calculateQibla(coords.lat, coords.lon);
  return respond(res, { latitude: coords.lat, longitude: coords.lon, qibla: result });
});

router.get("/hijri", async (req, res) => {
  try {
    if (req.query.date && !isValidDateDDMMYYYY(req.query.date)) {
      return respondError(res, 400, "INVALID_DATE", "Date must be a real date in DD-MM-YYYY format.");
    }
    if (!checkTimezoneParam(req, res)) return;
    const result = await prayer.gregorianToHijri(req.query.date, req.query.timezone);
    if (!result) return respondError(res, 502, "CONVERSION_FAILED", "Could not convert date.");
    return respond(res, result);
  } catch (e) {
    return respondError(res, 502, "CONVERSION_FAILED", e.message);
  }
});

router.get("/gregorian", async (req, res) => {
  try {
    if (!req.query.date) return respondError(res, 400, "MISSING_DATE", "Query parameter 'date' (DD-MM-YYYY, Hijri) is required.");
    if (!isValidDateDDMMYYYY(req.query.date)) {
      return respondError(res, 400, "INVALID_DATE", "Date must be a real date in DD-MM-YYYY format.");
    }
    const result = await prayer.hijriToGregorian(req.query.date);
    if (!result) return respondError(res, 502, "CONVERSION_FAILED", "Could not convert date.");
    return respond(res, result);
  } catch (e) {
    return respondError(res, 502, "CONVERSION_FAILED", e.message);
  }
});

router.get("/methods", (req, res) => {
  return respond(res, { methods: prayer.listMethods(), schools: prayer.listSchools() });
});

module.exports = router;
