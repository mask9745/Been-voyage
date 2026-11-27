// PRESENTATION LAYER (view) - order requests for stock management: confirm or reject each request.
import { escapeHtml } from "../tasks/html.js";
import { dkk } from "../tasks/money.js";
import { orderBadge } from "./order-badge.js";
import { NEXT_STATUS } from "../tasks/order-service.js";

const notices = {
  confirmed: "Order confirmed and the stock has been reduced.",
  rejected: "Order rejected.",
  updated: "Order status updated.",
};

export function stockOrdersView({ orders, filter = "", notice = "", error = "", pagerHtml = "" }) {
  const waiting = orders.filter((o) => o.status === "Requested");
  const rows = orders.map((o) => `
    <tr${o.status === "Requested" ? ' class="row-highlight"' : ""}>
      <td>${o.orderID}</td>
      <td>${escapeHtml(o.orderDate)}</td>
      <td>${escapeHtml(o.customerName)}<br><small>${escapeHtml(o.regionName)}</small></td>
      <td class="wrap">${escapeHtml(o.items || "No items")}</td>
      <td>${dkk(o.total)}</td>
      <td>${orderBadge(o.status)}</td>
      <td class="actions">
        ${o.status === "Requested" ? `
        <form method="POST" action="/stock/orders/confirm" class="inline">
          <input type="hidden" name="orderID" value="${o.orderID}">
          <button type="submit">Confirm</button>
        </form>
        <form method="POST" action="/stock/orders/reject" class="inline">
          <input type="hidden" name="orderID" value="${o.orderID}">
          <button type="submit" class="danger">Reject</button>
        </form>` : (NEXT_STATUS[o.status] ? `
        <form method="POST" action="/stock/orders/status" class="inline">
          <input type="hidden" name="orderID" value="${o.orderID}">
          <label class="sr-only" for="status-${o.orderID}">New status for order ${o.orderID}</label>
          <select id="status-${o.orderID}" name="status">
            ${NEXT_STATUS[o.status].map((s) => `<option>${s}</option>`).join("")}
          </select>
          <button type="submit">Update</button>
        </form>` : "<small>No more changes</small>")}
      </td>
    </tr>`).join("");

  return `
    <div class="page-head">
      <div>
        <h1>Order requests</h1>
        <p>Customers ask for beans here. Confirm or reject new requests, then move confirmed orders on to Dispatched and Delivered. Confirming takes the bags off your stock.</p>
      </div>
      <a class="button outline" href="/stock">Back to stock</a>
    </div>
    <div class="stat-cards">
      <div class="stat-card"><strong>${waiting.length}</strong><span>waiting for a decision</span></div>
      <div class="stat-card"><strong>${orders.filter((o) => o.status === "Confirmed").length}</strong><span>confirmed</span></div>
      <div class="stat-card"><strong>${orders.length}</strong><span>orders in total</span></div>
    </div>
    <form method="GET" action="/stock/orders" class="toolbar-card shop-filter">
      <label for="status">Show orders that are</label>
      <select id="status" name="status" data-autosubmit>
        <option value="">All</option>
        ${["Requested", "Confirmed", "Processing", "Dispatched", "Delivered", "Rejected", "Cancelled", "Placed"].map((s) =>
          `<option${filter === s ? " selected" : ""}>${s}</option>`).join("")}
      </select>
      <noscript><button type="submit">Show</button></noscript>
    </form>
    ${notices[notice] ? `<p role="status" class="notice">${escapeHtml(notices[notice])}</p>` : ""}
    ${error ? `<p role="alert" class="error">${escapeHtml(error)}</p>` : ""}
    ${orders.length ? `
    <div class="table-card"><table>
      <thead><tr>
        <th scope="col">Order</th><th scope="col">Date</th><th scope="col">Customer</th>
        <th scope="col">Items</th><th scope="col">Total</th><th scope="col">Status</th><th scope="col">Actions</th>
      </tr></thead>
      <tbody>${rows}</tbody>
    </table></div>${pagerHtml}` : `<p class="empty">${filter ? `No ${escapeHtml(filter)} orders.` : "No orders yet."}</p>`}
  `;
}
