"use strict";

const router = require("express").Router();
const { cache, respond } = require("../helpers");
const { getStats } = require("../system-stats");

const startedAt = Date.now();

function uptime(ms) {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const h = Math.floor(m / 60);
  const d = Math.floor(h / 24);
  if (d > 0) return `${d}d ${h % 24}h ${m % 60}m`;
  if (h > 0) return `${h}h ${m % 60}m ${s % 60}s`;
  if (m > 0) return `${m}m ${s % 60}s`;
  return `${s}s`;
}

router.get("/health", (req, res) => {
  const up = Date.now() - startedAt;
  return respond(res, {
    status:       "operational",
    uptime:       uptime(up),
    uptime_ms:    up,
    memory_mb:    (process.memoryUsage().rss / 1024 / 1024).toFixed(1),
    node_version: process.version,
    cache_size:   cache.size(),
  });
});

router.get("/stats", (req, res) => {
  const { totalRequests, totalErrors } = getStats();
  return respond(res, {
    requests:   totalRequests,
    errors:     totalErrors,
    error_rate: totalRequests ? ((totalErrors / totalRequests) * 100).toFixed(2) + "%" : "0%",
    cache_size: cache.size(),
    uptime:     uptime(Date.now() - startedAt),
  });
});

module.exports = router;
