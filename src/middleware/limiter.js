"use strict";

class RateLimiter {
  constructor(windowMs, max) {
    this.windowMs = windowMs;
    this.max      = max;
    this.store    = new Map();
    setInterval(() => this._purge(), windowMs * 2).unref();
  }
  _purge() {
    const cut = Date.now() - this.windowMs;
    for (const [k, ts] of this.store) {
      const f = ts.filter((t) => t > cut);
      if (!f.length) this.store.delete(k);
      else this.store.set(k, f);
    }
  }
  middleware() {
    return (req, res, next) => {
      const key   = req.ip || "unknown";
      const now   = Date.now();
      const times = (this.store.get(key) || []).filter((t) => t > now - this.windowMs);

      res.setHeader("X-RateLimit-Limit",     this.max);
      res.setHeader("X-RateLimit-Remaining", Math.max(0, this.max - times.length));
      res.setHeader("X-RateLimit-Reset",     String(Math.ceil((now + this.windowMs) / 1000)));

      if (times.length >= this.max) {
        res.setHeader("Retry-After", String(Math.ceil((times[0] + this.windowMs - now) / 1000)));
        return res.status(429).json({
          success: false,
          error: {
            code:        "RATE_LIMIT_EXCEEDED",
            message:     "Too many requests. Slow down.",
            retry_after: Math.ceil((times[0] + this.windowMs - now) / 1000),
          },
        });
      }

      times.push(now);
      this.store.set(key, times);
      next();
    };
  }
}

module.exports = RateLimiter;
