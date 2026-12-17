interface RateLimitEntry {
  timestamps: number[];
}

const WINDOW_MS = 60_000;
const MAX_REQUESTS = 12;

const store = new Map<string, RateLimitEntry>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export function checkRateLimit(identifier: string, now = Date.now()): RateLimitResult {
  const entry = store.get(identifier) ?? { timestamps: [] };
  const windowStart = now - WINDOW_MS;
  const recent = entry.timestamps.filter((ts) => ts > windowStart);

  if (recent.length >= MAX_REQUESTS) {
    const oldest = recent[0];
    const retryAfterMs = Math.max(1000, oldest + WINDOW_MS - now);
    store.set(identifier, { timestamps: recent });
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
    };
  }

  recent.push(now);
  store.set(identifier, { timestamps: recent });

  // Opportunistic cleanup to keep memory bounded
  if (store.size > 500) {
    for (const [key, val] of store.entries()) {
      if (val.timestamps.every((ts) => ts <= windowStart)) {
        store.delete(key);
      }
    }
  }

  return {
    allowed: true,
    remaining: Math.max(0, MAX_REQUESTS - recent.length),
    retryAfterSeconds: 0,
  };
}
