interface RateLimitEntry {
  count: number;
  resetTime: number;
}

const store = new Map<string, RateLimitEntry>();

const WINDOW_MS = 60_000; // 1 minute
const AGENT_LIMIT = 50;
const ADMIN_LIMIT = 500;

setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of store) {
    if (now > entry.resetTime) store.delete(key);
  }
}, 60_000);

export function checkRateLimit(
  identifier: string,
  role: "admin" | "agent"
): { allowed: boolean; remaining: number } {
  const limit = role === "admin" ? ADMIN_LIMIT : AGENT_LIMIT;
  const now = Date.now();

  const entry = store.get(identifier);

  if (!entry || now > entry.resetTime) {
    store.set(identifier, { count: 1, resetTime: now + WINDOW_MS });
    return { allowed: true, remaining: limit - 1 };
  }

  entry.count++;

  if (entry.count > limit) {
    return { allowed: false, remaining: 0 };
  }

  return { allowed: true, remaining: limit - entry.count };
}
