/**
 * In-memory fixed-window rate limiting + login lockout.
 * Per-instance only (resets on restart; on serverless each warm instance has
 * its own counters) — a first line of defense. A shared store (Upstash/Redis
 * or the DB) is the production-grade upgrade.
 */

interface WindowEntry {
  count: number;
  resetAt: number;
}

// State lives on globalThis so it survives per-route bundle re-evaluation
// in dev (each route bundle would otherwise get its own Map).
const g = globalThis as unknown as {
  __rateWindows?: Map<string, WindowEntry>;
  __loginFailures?: Map<string, { count: number; lockedUntil: number }>;
};
const windows = (g.__rateWindows ??= new Map<string, WindowEntry>());

export function rateLimit(
  key: string,
  limit: number,
  windowMs: number
): { ok: boolean; retryAfterMs: number } {
  const now = Date.now();
  let entry = windows.get(key);
  if (!entry || now > entry.resetAt) {
    entry = { count: 0, resetAt: now + windowMs };
    windows.set(key, entry);
  }
  entry.count += 1;
  // Opportunistic prune so the map can't grow without bound
  if (windows.size > 10000) {
    for (const [k, v] of windows) {
      if (now > v.resetAt) windows.delete(k);
    }
  }
  if (entry.count > limit) {
    return { ok: false, retryAfterMs: Math.max(0, entry.resetAt - now) };
  }
  return { ok: true, retryAfterMs: 0 };
}

export function clientIp(req: Request): string {
  const xff = req.headers.get('x-forwarded-for');
  if (xff) return xff.split(',')[0].trim();
  return req.headers.get('x-real-ip') || 'unknown';
}

// --- Login failure lockout (per email) ---

const LOGIN_MAX_FAILURES = 5;
const LOGIN_LOCK_MS = 15 * 60 * 1000;
const failures = (g.__loginFailures ??= new Map<string, { count: number; lockedUntil: number }>());

export function isLoginLocked(email: string): boolean {
  const f = failures.get(email.toLowerCase());
  return !!f && f.lockedUntil > Date.now();
}

export function recordLoginFailure(email: string): void {
  const key = email.toLowerCase();
  const f = failures.get(key) || { count: 0, lockedUntil: 0 };
  f.count += 1;
  if (f.count >= LOGIN_MAX_FAILURES) {
    f.lockedUntil = Date.now() + LOGIN_LOCK_MS;
  }
  failures.set(key, f);
}

export function clearLoginFailures(email: string): void {
  failures.delete(email.toLowerCase());
}
