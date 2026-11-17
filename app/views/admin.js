import { escapeHtml } from "../tasks/html.js";

export function statusBadge(isActive) {
  return isActive
    ? `<span class="badge badge-active">active</span>`
    : `<span class="badge badge-closed">closed</span>`;
}

export function adminListView({ customers, regions, filters }) {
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

  const summary = filtered
    ? `${customers.length} customer${customers.length === 1 ? "" : "s"} match your filter`
    : `${customers.length} customer${customers.length === 1 ? "" : "s"} in total`;

  const body = customers.length
    ? `<table>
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
      </table>`
    : `<p>${filtered ? "No customers match your filter." : "No customers yet. Add the first one."}</p>`;

  const regionOptions = regions.map((r) =>
    `<option value="${r.regionID}"${r.regionID === regionID ? " selected" : ""}>${escapeHtml(r.regionName)}</option>`
  ).join("");

  return `
    <h1>Customers</h1>
    <div class="toolbar">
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
      <a class="button" href="/admin/customers/new">Add customer</a>
    </div>
    ${body}
  `;
}
