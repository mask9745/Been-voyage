// PRESENTATION LAYER (view) - the customer dashboard: welcome, numbers, order tracking, favourites.
import { escapeHtml } from "../tasks/html.js";
import { dkk } from "../tasks/money.js";
import { orderBadge } from "./order-badge.js";
import { productCard } from "./coffee.js";

function tracker(order) {
  if (!order.steps) {
    return `<p class="track-ended">This order was ${escapeHtml(order.status.toLowerCase())}.</p>`;
  }
  return `<ol class="track" aria-label="Order ${order.orderID} progress">${order.steps.map((s) =>
    `<li class="track-${s.state}"${s.state === "current" ? ' aria-current="step"' : ""}><span class="dot"></span>${escapeHtml(s.label)}</li>`).join("")}</ol>`;
}

function orderCard(o) {
  return `
    <article class="track-card">
      <div class="track-head">
        <div><h3>Order ${o.orderID}</h3><p class="hint">${escapeHtml(o.orderDate)} &middot; ${dkk(o.total)}</p></div>
        ${orderBadge(o.status)}
      </div>
      <p class="track-items">${escapeHtml(o.items || "No items")}</p>
      ${tracker(o)}
      <div class="track-actions">
        <form method="POST" action="/orders/reorder" class="inline">
          <input type="hidden" name="orderID" value="${o.orderID}">
          <button type="submit" class="outline">Order again</button>
        </form>
        ${o.status === "Requested" ? `<form method="POST" action="/orders/cancel" class="inline">
          <input type="hidden" name="orderID" value="${o.orderID}">
          <button type="submit" class="danger">Cancel</button>
        </form>` : ""}
      </div>
    </article>`;
}

export function dashboardView({ customer, data, notice = "", error = "" }) {
  const { stats, open, recent, favourites } = data;
  const tile = (value, label) => `<div class="stat-tile"><strong>${value}</strong><span>${label}</span></div>`;
  const finished = recent.filter((o) => !open.some((x) => x.orderID === o.orderID));

  return `
    <section class="dash-head" aria-labelledby="dash-title">
      <p class="eyebrow">Your Bean Voyage</p>
      <h1 id="dash-title">Welcome back, ${escapeHtml(customer.firstName)}</h1>
      <p>Follow your orders, order your favourites again and find your next coffee.</p>
      <p class="dash-links"><a class="button" href="/shop">Shop coffee</a>
        <a class="button outline" href="/cart">Your cart${stats.bags ? ` (${stats.bags})` : ""}</a>
        <a class="button outline" href="/profile">My account</a></p>
    </section>
    ${error ? `<p role="alert" class="error">${escapeHtml(error)}</p>` : ""}
    ${notice ? `<p role="status" class="notice">${escapeHtml(notice)}</p>` : ""}

    <div class="stat-row">
      ${tile(stats.orders, "Orders placed")}
      ${tile(stats.open, "Orders in progress")}
      ${tile(dkk(stats.spent), "Spent so far")}
      ${tile(favourites.length, "Favourite coffees")}
    </div>

    <section aria-labelledby="open-title" class="dash-section">
      <h2 id="open-title">Order tracking</h2>
      ${open.length ? `<div class="track-list">${open.map(orderCard).join("")}</div>`
        : `<p class="empty">No orders in progress. <a href="/shop">Visit the shop</a> to start one.</p>`}
    </section>

    ${finished.length ? `<section aria-labelledby="recent-title" class="dash-section">
      <h2 id="recent-title">Recent orders</h2>
      <div class="track-list">${finished.map(orderCard).join("")}</div>
    </section>` : ""}

    <section aria-labelledby="fav-title" class="dash-section">
      <h2 id="fav-title">Your favourites</h2>
      ${favourites.length ? `<div class="product-grid">${favourites.map((b) => `
        <div class="fav-item">${productCard(b)}
          <form method="POST" action="/favourites/toggle" class="inline">
            <input type="hidden" name="beanID" value="${b.beanID}">
            <input type="hidden" name="back" value="/dashboard">
            <button type="submit" class="outline">Remove from favourites</button>
          </form>
        </div>`).join("")}</div>`
        : `<p class="empty">You have not saved any coffees yet. Open a coffee and choose "Save to favourites".</p>`}
    </section>`;
}
