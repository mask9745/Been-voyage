// PRESENTATION LAYER (view helper) - "Previous 1 2 3 Next" links under a list.
// The links keep every other filter in the address (search, region, status ...) and only change page.
import { escapeHtml } from "../tasks/html.js";

export function pager(path, params, p) {
  if (p.pages <= 1) return "";
  const link = (n, label, extra = "") => {
    const q = new URLSearchParams(params);
    q.delete("page");
    if (n > 1) q.set("page", String(n));
    const query = q.toString();
    return `<a href="${escapeHtml(path + (query ? `?${query}` : ""))}"${extra}>${label}</a>`;
  };
  // Show the first and last page and a few around the current one.
  const shown = [...new Set([1, p.page - 1, p.page, p.page + 1, p.pages])].filter((n) => n >= 1 && n <= p.pages).sort((a, b) => a - b);
  const items = [];
  shown.forEach((n, i) => {
    if (i > 0 && n - shown[i - 1] > 1) items.push('<span class="gap" aria-hidden="true">&hellip;</span>');
    items.push(n === p.page ? `<span class="current" aria-current="page">${n}</span>` : link(n, String(n), ` aria-label="Page ${n}"`));
  });
  return `<nav class="pager" aria-label="Pages">
    ${p.page > 1 ? link(p.page - 1, "&larr; Previous", ' rel="prev"') : ""}
    ${items.join("")}
    ${p.page < p.pages ? link(p.page + 1, "Next &rarr;", ' rel="next"') : ""}
    <span class="pager-count">${p.from}&ndash;${p.to} of ${p.total}</span>
  </nav>`;
}
