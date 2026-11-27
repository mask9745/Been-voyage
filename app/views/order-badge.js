// PRESENTATION LAYER (view) - coloured label for an order status.
import { escapeHtml } from "../tasks/html.js";

const classes = {
  Requested: "badge-low",      // amber: waiting for stock management
  Confirmed: "badge-active",   // green
  Dispatched: "badge-active",
  Delivered: "badge-active",
  Processing: "badge-low",
  Placed: "badge-low",
  Rejected: "badge-closed",    // red
  Cancelled: "badge-closed",
};

export function orderBadge(status) {
  return `<span class="badge ${classes[status] || "badge-low"}">${escapeHtml(status)}</span>`;
}
