// PRESENTATION LAYER (view) - dashboard for customer management (Dipsagar).
import { escapeHtml } from "../tasks/html.js";
import { dkk } from "../tasks/money.js";
import { tile, barList } from "./charts.js";
import { statusBadge } from "./admin.js";

export function adminDashboardView(d) {
  const c = d.customers;
  return `
    <section class="dash-head" aria-labelledby="dash-title">
      <p class="eyebrow">Customer management</p>
      <h1 id="dash-title">Dashboard</h1>
      <p>Customers, orders and sales at a glance.</p>
      <p class="dash-links"><a class="button" href="/admin">All customers</a>
        <a class="button outline" href="/admin/customers/new">Add customer</a></p>
    </section>

    <div class="stat-row">
      ${tile(c.total, "Customers")}
      ${tile(c.active, "Active accounts")}
      ${tile(c.newLast30, "New in the last 30 days")}
      ${tile(dkk(d.sales.all.revenue), "Sales, all time")}
      ${tile(dkk(d.sales.last30.revenue), "Sales, last 30 days")}
      ${tile(dkk(d.average), "Average order")}
    </div>

    <div class="dash-grid">
      <section class="panel" aria-labelledby="reg-title">
        <h2 id="reg-title">Customers per region</h2>
        ${barList(d.perRegion.map((r) => ({ label: r.regionName, value: r.n, text: r.n })))}
      </section>
      <section class="panel" aria-labelledby="sales-title">
        <h2 id="sales-title">Sales per region</h2>
        ${barList(d.salesByRegion.map((r) => ({ label: r.regionName, value: r.revenue, text: `${dkk(r.revenue)} (${r.orders})` })), { empty: "No sales yet." })}
      </section>
      <section class="panel" aria-labelledby="status-title">
        <h2 id="status-title">Orders by status</h2>
        ${barList(d.byStatus.map((s) => ({ label: s.status, value: s.n, text: s.n })), { empty: "No orders yet." })}
      </section>
      <section class="panel" aria-labelledby="top-title">
        <h2 id="top-title">Best customers</h2>
        ${d.topCustomers.length ? `<ol class="rank">${d.topCustomers.map((t) => `
          <li><a href="/admin/customers/view?id=${t.customerID}">${escapeHtml(t.name)}</a>
            <span>${dkk(t.spent)} &middot; ${t.orders} order${t.orders === 1 ? "" : "s"}</span></li>`).join("")}</ol>`
          : '<p class="empty">No sales yet.</p>'}
      </section>
    </div>

    <section class="dash-section" aria-labelledby="recent-title">
      <h2 id="recent-title">Newest customers</h2>
      <div class="table-card"><table>
        <thead><tr><th scope="col">Name</th><th scope="col">Region</th><th scope="col">Registered</th><th scope="col">Status</th></tr></thead>
        <tbody>${d.recentCustomers.map((r) => `
          <tr><td><a href="/admin/customers/view?id=${r.customerID}">${escapeHtml(r.name)}</a></td>
          <td>${escapeHtml(r.regionName)}</td><td>${escapeHtml(r.dateRegistered)}</td><td>${statusBadge(Boolean(r.isActive))}</td></tr>`).join("")}</tbody>
      </table></div>
      <p class="hint">${c.withOrders} of ${c.total} customers have placed at least one order.</p>
    </section>`;
}
