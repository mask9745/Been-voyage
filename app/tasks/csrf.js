// MIDDLE LAYER - protection against cross-site request forgery (CSRF).
// Every visitor gets a random token in a cookie. Every POST form carries the same token as a hidden field.
// A POST is only accepted when the two match. Another website can make the browser send the cookie,
// but it cannot read it, so it cannot fill in the matching field.
import { AsyncLocalStorage } from "node:async_hooks";

// Holds the token of the request being handled, so render.js can put it into the forms.
export const csrfContext = new AsyncLocalStorage();
export const currentToken = () => csrfContext.getStore()?.token || "";

const VALID = /^[a-f0-9]{64}$/;
export const isValidToken = (value) => VALID.test(String(value || ""));

export function newToken() {
  return Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) => b.toString(16).padStart(2, "0")).join("");
}

// Compares two tokens without stopping at the first difference.
export function tokensMatch(a, b) {
  if (!isValidToken(a) || !isValidToken(b)) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// Adds the hidden token field to every POST form in a page.
export function addTokenToForms(html, token) {
  if (!token) return html;
  return html.replace(/(<form\b[^>]*\bmethod="POST"[^>]*>)/gi, `$1<input type="hidden" name="csrf" value="${token}">`);
}

// A POST from another website carries an Origin header for that website. Same-site posts match the Host.
export function originAllowed(request) {
  const origin = request.headers.get("origin");
  if (!origin || origin === "null") return !origin;
  try {
    return new URL(origin).host === (request.headers.get("host") || new URL(request.url).host);
  } catch {
    return false;
  }
}
