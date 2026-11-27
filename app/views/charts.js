// PRESENTATION LAYER (helper) - small building blocks for the dashboards: number tiles and bar lists.
// The bars are plain HTML and CSS (no script), so they work everywhere and can be read by screen readers.
import { escapeHtml } from "../tasks/html.js";

export const tile = (value, label) => `<div class="stat-tile"><strong>${value}</strong><span>${escapeHtml(label)}</span></div>`;

// items = [{ label, value, text }]; the longest bar is the biggest value.
export function barList(items, { empty = "Nothing to show yet." } = {}) {
  if (!items.length) return `<p class="empty">${escapeHtml(empty)}</p>`;
  const max = Math.max(...items.map((i) => i.value), 1);
  return `<ul class="bars">${items.map((i) => `
    <li>
      <span class="bar-label">${escapeHtml(i.label)}</span>
      <span class="bar-track" aria-hidden="true"><span class="bar-fill" style="width:${Math.round((i.value / max) * 100)}%"></span></span>
      <span class="bar-value">${escapeHtml(String(i.text ?? i.value))}</span>
    </li>`).join("")}</ul>`;
}
