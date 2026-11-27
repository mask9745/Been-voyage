// MIDDLE LAYER - reading and writing cookies in one place, with safe settings.
// HttpOnly: scripts cannot read the cookie. SameSite=Lax: other sites cannot make the browser send it with a form post.
// Secure: only sent over https. It is switched on automatically when the site is reached over https
// (directly, or through a proxy that sends x-forwarded-proto), or when BV_SECURE=1 is set.
import { SESSION_DAYS } from "./sessions.js";

export function getCookie(request, name) {
  for (const part of (request.headers.get("Cookie") || "").split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return rest.join("=");
  }
  return "";
}

export function isSecure(request) {
  return Deno.env.get("BV_SECURE") === "1"
    || new URL(request.url).protocol === "https:"
    || request.headers.get("x-forwarded-proto") === "https";
}

const flags = (request) => `Path=/; HttpOnly; SameSite=Lax${isSecure(request) ? "; Secure" : ""}`;

export const sessionCookie = (token, request) => `session=${token}; Max-Age=${SESSION_DAYS * 86400}; ${flags(request)}`;
export const clearSessionCookie = (request) => `session=; Max-Age=0; ${flags(request)}`;
export const csrfCookie = (token, request) => `csrf=${token}; ${flags(request)}`;
