"use strict";

// Request/error counters shared by app.js (tracking middleware) and
// routes/system.js (stats endpoint). v1 counted only requests that hit
// /system/*, so /stats was meaningless — the middleware now lives on /api.
let totalRequests = 0;
let totalErrors   = 0;

function track(req, res, next) {
  totalRequests++;
  const orig = res.json.bind(res);
  res.json = (body) => {
    if (body?.success === false) totalErrors++;
    return orig(body);
  };
  next();
}

function getStats() {
  return { totalRequests, totalErrors };
}

module.exports = { track, getStats };
