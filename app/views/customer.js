// PRESENTATION LAYER (view) - customer detail page and the add/edit form (shows validation errors).
import { escapeHtml } from "../tasks/html.js";
import { dkk } from "../tasks/money.js";
import { statusBadge } from "./admin.js";
import { orderBadge } from "./order-badge.js";

function ordersTable(orders, { cancel = false } = {}) {
  if (!orders.length) return `<p class="empty">No orders yet.${cancel ? ' <a href="/shop">Visit the shop</a> to request your first order.' : ""}</p>`;

  const rows = orders.map((o) => `
    <tr>
      <td>${o.orderID}</td>
      <td>${escapeHtml(o.orderDate)}</td>
      <td class="wrap">${escapeHtml(o.items || "No items")}</td>
      <td>${orderBadge(o.status)}</td>
      <td>${dkk(o.total)}</td>
      ${cancel ? `<td class="actions">${o.status === "Requested" ? `<form method="POST" action="/orders/cancel" class="inline">
        <input type="hidden" name="orderID" value="${o.orderID}">
        <button type="submit" class="danger">Cancel</button>
      </form>` : ""}</td>` : ""}
    </tr>
  `).join("");

  return `
    <div class="table-card"><table>
      <thead>
        <tr>
          <th scope="col">Order</th><th scope="col">Date</th><th scope="col">Items</th>
          <th scope="col">Status</th><th scope="col">Total (with shipping)</th>${cancel ? '<th scope="col"></th>' : ""}
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table></div>
  `;
}

export function customerDetailView({ customer, orders, admin = false, error = "", notice = "" }) {
  const errorMessage = error ? `<p role="alert" class="error">${escapeHtml(error)}</p>` : "";
  const anonymised = customer.isAnonymised;
  const noticeMessage = notice ? `<p role="status" class="notice">${escapeHtml(notice)}</p>` : "";
  const fullName = customer.fullName;

  const adminActions = admin ? `
    <div class="record-actions">
      ${customer.isActive ? `<form method="POST" action="/admin/customers/close" class="inline">
        <input type="hidden" name="id" value="${customer.customerID}">
        <button type="submit" class="danger">Close account</button>
      </form>` : ""}
      ${anonymised ? "" : `<form method="POST" action="/admin/customers/password" class="inline reset-form">
        <input type="hidden" name="id" value="${customer.customerID}">
        <label class="sr-only" for="newPassword">New password for ${escapeHtml(fullName)}</label>
        <input type="text" id="newPassword" name="newPassword" placeholder="New password" required>
        <button type="submit">Reset password</button>
      </form>`}
      ${anonymised ? "" : `<form method="POST" action="/admin/customers/anonymise" class="inline">
        <input type="hidden" name="id" value="${customer.customerID}">
        <button type="submit" class="danger">Anonymise (GDPR)</button>
      </form>`}
      <p class="hint">Customers are never deleted, because their orders must stay on record. Closing keeps the details; anonymising removes them.</p>
    </div>` : "";

  const customerActions = !admin && customer.isActive ? `
    <div class="record-actions">
      <form method="POST" action="/profile/close" class="inline">
        <button type="submit" class="danger">Close my account</button>
      </form>
      <p class="hint">You will be logged out and will not be able to log in again.</p>
    </div>` : "";

  return `
    <article class="record-page" aria-labelledby="customer-name">
      <div class="page-head">
        <div>
          <h1 id="customer-name">${escapeHtml(fullName)}</h1>
          <p>${admin ? `Customer ${customer.customerID} ` : "Your account "}${statusBadge(customer.isActive)}</p>
        </div>
        ${!admin && customer.isActive ? `<a class="button" href="/shop">Go to the shop</a>` : ""}
      </div>
      ${errorMessage}${noticeMessage}

      <div class="record-grid">
        <aside class="record-sidebar" aria-labelledby="details-title">
          <h2 id="details-title">Details</h2>
          <dl>
            <dt>Email</dt><dd>${escapeHtml(customer.email)}</dd>
            <dt>Region</dt><dd>${escapeHtml(customer.regionName)}</dd>
            <dt>Registered</dt><dd>${escapeHtml(customer.dateRegistered)}</dd>
          </dl>
          ${customer.isActive || admin
            ? `<a class="button" href="${admin ? `/admin/customers/edit?id=${customer.customerID}` : "/profile/edit"}">${admin ? "Edit customer" : "Update my details"}</a>`
            : ""}
          ${!admin && customer.isActive ? `<a class="button outline" href="/account/password">Change password</a>` : ""}
        </aside>

        <div class="record-main">
          <section aria-labelledby="orders-title">
            <h2 id="orders-title">Orders</h2>
            ${ordersTable(orders, { cancel: !admin })}
          </section>
          ${adminActions}
          ${customerActions}
        </div>
      </div>

      ${admin ? `<p><a href="/admin">&larr; Back to all customers</a></p>` : ""}
    </article>
  `;
}

// mode: "create" (admin adds), "edit" (admin edits), "profile" (customer edits own record)
export function customerFormView({ customer = {}, regions, error = "", mode = "create" }) {
  const errorMessage = error ? `<p role="alert" class="error">${escapeHtml(error)}</p>` : "";
  const heading = mode === "create" ? "Add customer" : mode === "edit" ? "Edit customer" : "Update my details";
  const action = mode === "create"
    ? "/admin/customers/new"
    : mode === "edit"
    ? `/admin/customers/edit?id=${customer.customerID}`
    : "/profile/edit";
  const cancel = mode === "create" ? "/admin" : mode === "edit" ? `/admin/customers/view?id=${customer.customerID}` : "/profile";

  const options = regions.map((r) =>
    `<option value="${r.regionID}"${r.regionID === customer.regionID ? " selected" : ""}>${escapeHtml(r.regionName)}</option>`
  ).join("");

  const passwordField = mode === "create"
    ? `<div>
         <label for="password">Initial password (at least 8 characters, with a letter and a number)</label>
         <input type="password" id="password" name="password" required minlength="8" autocomplete="new-password">
       </div>`
    : mode === "edit"
    ? `<div>
         <label for="password">New password (leave blank to keep the current one)</label>
         <input type="password" id="password" name="password" autocomplete="new-password">
       </div>`
    : "";

  return `
    <div class="form-card">
    <h1>${heading}</h1>
    <p class="auth-sub">${mode === "profile" ? "Changing your email also changes the email you log in with." : "Fill in the details and save."}</p>
    ${errorMessage}
    <form method="POST" action="${action}">
      <div>
        <label for="firstName">First name</label>
        <input type="text" id="firstName" name="firstName" value="${escapeHtml(customer.firstName || "")}" required maxlength="50">
      </div>
      <div>
        <label for="lastName">Last name</label>
        <input type="text" id="lastName" name="lastName" value="${escapeHtml(customer.lastName || "")}" required maxlength="50">
      </div>
      <div>
        <label for="email">Email</label>
        <input type="email" id="email" name="email" value="${escapeHtml(customer.email || "")}" required maxlength="100">
      </div>
      <div>
        <label for="regionID">Region</label>
        <select id="regionID" name="regionID" required>
          <option value="">Choose a region</option>
          ${options}
        </select>
      </div>
      ${passwordField}
      <div class="form-buttons"><button type="submit">${mode === "create" ? "Create customer" : "Save changes"}</button>
      <a href="${cancel}">Cancel</a></div>
    </form>
    </div>
  `;
}
