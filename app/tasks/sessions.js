// MIDDLE LAYER - login sessions, stored in the database so they survive a server restart.
// The browser keeps a random token in a cookie. The database keeps only the SHA-256 hash of it.
// A session lasts 7 days and is extended each time it is used (at most once an hour).
import { createHash } from "node:crypto";
import { SessionRepository } from "../models/sessions.js";

export const SESSION_DAYS = 7;
const DAY = 24 * 60 * 60 * 1000;
const REFRESH_AFTER = 60 * 60 * 1000;

const repository = new SessionRepository();
export const hashToken = (token) => createHash("sha256").update(String(token)).digest("hex");

// Makes a new session for a user and returns the token for the cookie.
export function createSession(userId, now = Date.now()) {
  repository.removeExpired(now);
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  const token = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  repository.add(hashToken(token), userId, now, now + SESSION_DAYS * DAY);
  return token;
}

// Returns the userID for a cookie token, or undefined if it is unknown or has expired.
export function getUserIdFromSession(token, now = Date.now()) {
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return undefined;
  const hash = hashToken(token);
  const row = repository.find(hash);
  if (!row) {
    console.log("Session cookie not found in the database (log in again)");
    return undefined;
  }
  if (row.expiresAt < now) {
    console.log("Session expired and was removed");
    repository.remove(hash);
    return undefined;
  }
  if (now - row.lastSeen > REFRESH_AFTER) repository.touch(hash, now, now + SESSION_DAYS * DAY);
  return row.userID;
}

// Ends one session (logout).
export function deleteSession(token) {
  if (token) repository.remove(hashToken(token));
}

// Ends every session of a user, except the one in `keepToken` (used after a password change).
export function deleteSessionsForUser(userId, keepToken = "") {
  repository.removeForUser(userId, keepToken ? hashToken(keepToken) : "");
}

// Ends every session of a customer's login (used when an admin resets, closes or anonymises the account).
export function deleteSessionsForCustomer(customerId) {
  repository.removeForCustomer(customerId);
}
