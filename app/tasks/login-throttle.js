// MIDDLE LAYER - slows down password guessing. After 5 wrong passwords for the same login name,
// that name is blocked for 10 minutes. A correct login clears the count.
// It is kept in memory, which is enough here: a restart simply resets the counters.
export const MAX_FAILURES = 5;
export const BLOCK_MS = 10 * 60 * 1000;
const attempts = new Map(); // name -> { count, since }

export function isBlocked(name, now = Date.now()) {
  const a = attempts.get(name);
  if (!a) return false;
  if (now - a.since > BLOCK_MS) {
    attempts.delete(name);
    return false;
  }
  return a.count >= MAX_FAILURES;
}

export function recordFailure(name, now = Date.now()) {
  const a = attempts.get(name);
  if (!a || now - a.since > BLOCK_MS) attempts.set(name, { count: 1, since: now });
  else a.count++;
}

export function reset(name) {
  attempts.delete(name);
}
