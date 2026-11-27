// PRESENTATION LAYER (view) - dashboard for stock management (Aswin).
import { escapeHtml } from "../tasks/html.js";
import { dkk } from "../tasks/money.js";
import { tile, barList } from "./charts.js";

export function stockDashboardView(d, pending) {
  const s = d.stock;
  return `
    <section class="dash-head" aria-labelledby="dash-title">
      <p class="eyebrow">Stock management</p>
      <h1 id="dash-title">Dashboard</h1>
      <p>${pending ? `${pending} order request${pending === 1 ? " is" : "s are"} waiting for a decision.` : "No order requests are waiting."}</p>
      <p class="dash-links"><a class="button" href="/stock/orders">Order requests${pending ? ` (${pending})` : ""}</a>
        <a class="button outline" href="/stock">All coffees</a>
        <a class="button outline" href="/stock/beans/new">Add coffee</a></p>
    </section>

    <div class="stat-row">
      ${tile(s.beans, "Coffees for sale")}
      ${tile(s.bags, "Bags in stock")}
      ${tile(dkk(s.value), "Stock value (shop price)")}
      ${tile(s.low, "Low stock (10 or fewer)")}
      ${tile(s.outOfStock, "Out of stock")}
      ${tile(d.sales.all.orders, "Orders sold")}
    </div>

    <div class="dash-grid">
      <section class="panel" aria-labelledby="top-title">
        <h2 id="top-title">Best sellers (bags sold)</h2>
        ${barList(d.topBeans.map((b) => ({ label: b.beanName, value: b.bags, text: `${b.bags} bag${b.bags === 1 ? "" : "s"}` })), { empty: "No sales yet." })}
      </section>
      <section class="panel" aria-labelledby="origin-title">
        <h2 id="origin-title">Stock by origin (bags)</h2>
        ${barList(d.byOrigin.map((o) => ({ label: o.originCountry, value: o.bags, text: o.bags })))}
      </section>
      <section class="panel" aria-labelledby="status-title">
        <h2 id="status-title">Orders by status</h2>
        ${barList(d.byStatus.map((x) => ({ label: x.status, value: x.n, text: x.n })), { empty: "No orders yet." })}
      </section>
      <section class="panel" aria-labelledby="restock-title">
        <h2 id="restock-title">Time to restock</h2>
        ${d.restock.length ? `<ol class="rank">${d.restock.map((b) => `
          <li><a href="/stock/beans/edit?id=${b.beanID}">${escapeHtml(b.beanName)}</a>
            <span>${b.stockQuantity === 0 ? "Out of stock" : `${b.stockQuantity} left`} &middot; ${escapeHtml(b.originCountry)}</span></li>`).join("")}</ol>`
          : '<p class="empty">Every coffee has more than 10 bags.</p>'}
      </section>
    </div>`;
}
