// MIDDLE LAYER - HTML escaping so user input cannot inject scripts (XSS protection).
// Replaces & < > " ' with safe codes before text is put into a page.
export function escapeHtml(str = "") {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
