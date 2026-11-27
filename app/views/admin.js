// PRESENTATION LAYER (view) - admin customer list with search box, filters and status badges.
import { escapeHtml } from "../tasks/html.js";

export function statusBadge(isActive) {
  return isActive
    ? `<span class="badge badge-active">active</span>`
    : `<span class="badge badge-closed">closed</span>`;
}

export function adminListView({ customers, regions, filters, counts = { total: 0, active: 0, closed: 0 }, perRegion = {}, total = null, pagerHtml = "" }) {
  const { q, regionID, status } = filters;
  const filtered = Boolean(q || regionID || status);

  const rows = customers.map((c) => `
    <tr>
      <td>${c.customerID}</td>
      <td><a href="/admin/customers/view?id=${c.customerID}">${escapeHtml(c.firstName)} ${escapeHtml(c.lastName)}</a></td>
      <td>${escapeHtml(c.email)}</td>
      <td>${escapeHtml(c.regionName)}</td>
      <td>${escapeHtml(c.dateRegistered)}</td>
      <td>${statusBadge(c.isActive)}</td>
      <td class="actions">
        <a href="/admin/customers/edit?id=${c.customerID}">Edit</a>
        ${c.isActive ? `<form method="POST" action="/admin/customers/close" class="inline">
          <input type="hidden" name="id" value="${c.customerID}">
          <button type="submit" class="danger" aria-label="Close account for ${escapeHtml(c.firstName)} ${escapeHtml(c.lastName)}">Close</button>
        </form>` : ""}
      </td>
    </tr>
  `).join("");

  const n = total ?? customers.length;
  const summary = filtered
    ? `${n} customer${n === 1 ? "" : "s"} match your filter`
    : `${n} customer${n === 1 ? "" : "s"} in total`;

  const body = customers.length
    ? `<div class="table-card"><table>
        <caption>${summary}</caption>
        <thead>
          <tr>
            <th scope="col">ID</th>
            <th scope="col">Name</th>
            <th scope="col">Email</th>
            <th scope="col">Region</th>
            <th scope="col">Registered</th>
            <th scope="col">Status</th>
            <th scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table></div>${pagerHtml}`
    : `<p>${filtered ? "No customers match your filter." : "No customers yet. Add the first one."}</p>`;

  const regionOptions = regions.map((r) =>
    `<option value="${r.regionID}"${r.regionID === regionID ? " selected" : ""}>${escapeHtml(r.regionName)}</option>`
  ).join("");

  return `
    <div class="page-head">
      <div>
        <h1>Customers</h1>
        <p>Find, filter, edit, close or anonymise customer accounts.</p>
      </div>
      <a class="button" href="/admin/customers/new">Add customer</a>
    </div>
    <div class="stat-cards">
      <div class="stat-card"><strong>${counts.total}</strong><span>customers</span></div>
      <div class="stat-card"><strong>${counts.active}</strong><span>active</span></div>
      <div class="stat-card"><strong>${counts.closed}</strong><span>closed</span></div>
    </div>
    <div class="region-chips" aria-label="Customers per region">
      ${Object.entries(perRegion).map(([name, n]) => `<span class="chip">${escapeHtml(name)}: <strong>${n}</strong></span>`).join("")}
    </div>
    <div class="toolbar toolbar-card">
      <form method="GET" action="/admin" role="search" class="search">
        <div>
          <label for="q">Find a customer</label>
          <input type="search" id="q" name="q" value="${escapeHtml(q)}" placeholder="Name or email">
        </div>
        <div>
          <label for="region">Region</label>
          <select id="region" name="region">
            <option value="">All regions</option>
            ${regionOptions}
          </select>
        </div>
        <div>
          <label for="status">Status</label>
          <select id="status" name="status">
            <option value="">All</option>
            <option value="active"${status === "active" ? " selected" : ""}>Active</option>
            <option value="closed"${status === "closed" ? " selected" : ""}>Closed</option>
          </select>
        </div>
        <button type="submit">Filter</button>
        ${filtered ? `<a href="/admin">Clear</a>` : ""}
      </form>
    </div>
    ${body}
  `;
}
