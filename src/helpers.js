"use strict";

const axios = require("axios");
const { randomBytes } = require("crypto");

const VERSION = "2.0.1";

class LRUCache {
  constructor(max) {
    this.max   = max;
    this.store = new Map();
  }
  set(key, value, ttl) {
    if (this.store.has(key)) this.store.delete(key);
    this.store.set(key, { value, exp: Date.now() + ttl });
    if (this.store.size > this.max) this.store.delete(this.store.keys().next().value);
  }
  get(key) {
    const item = this.store.get(key);
    if (!item) return null;
    if (Date.now() > item.exp) { this.store.delete(key); return null; }
    return item.value;
  }
  size() { return this.store.size; }
}

const cache = new LRUCache(1000);

const http = axios.create({
  timeout: 15000,
  headers: {
    "User-Agent": "IslamicAPI/1.0 (+https://github.com)",
    "Accept": "application/json",
  },
});

async function cachedGet(url, ttl, opts) {
  const key = "get:" + url;
  const hit = cache.get(key);
  if (hit) return hit;
  const { data } = await http.get(url, opts || {});
  cache.set(key, data, ttl || 6 * 60 * 60 * 1000);
  return data;
}

function rid() {
  return randomBytes(8).toString("hex");
}

function meta() {
  return { request_id: rid(), timestamp: new Date().toISOString(), version: VERSION };
}

function respond(res, data, status) {
  return res.status(status || 200).json({ success: true, data, meta: meta() });
}

function respondError(res, status, code, message, details) {
  return res.status(status).json({
    success: false,
    error: { code, message, details: details || null },
    meta: meta(),
  });
}

function clamp(val, min, max, fallback) {
  const n = parseInt(val, 10);
  return isNaN(n) ? fallback : Math.min(max, Math.max(min, n));
}

// Strict range check: returns the int, or null when missing/NaN/out of range.
// Use for path params where 200 must be a 400, not silently clamped to 114.
function intInRange(val, min, max) {
  const n = parseInt(val, 10);
  if (isNaN(n) || String(val).trim() !== String(n)) return null;
  if (n < min || n > max) return null;
  return n;
}

module.exports = { cache, http, cachedGet, respond, respondError, clamp, intInRange };
