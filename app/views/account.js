// PRESENTATION LAYER (view) - staff profile page (admin and stock) with the change password form,
// and the change password page used by customers.
import { escapeHtml } from "../tasks/html.js";

const roles = {
  admin: { title: "Customer management", home: "/admin", homeLabel: "Go to customers", about: "Looks after customer accounts: add, edit, close, anonymise and reset passwords." },
  stock: { title: "Stock management", home: "/stock", homeLabel: "Go to stock", about: "Looks after the coffee beans, their stock levels and the customer order requests." },
};

function passwordForm({ error, done }) {
  return `
    <section class="form-card" aria-labelledby="pw-title">
      <h2 id="pw-title">Change password</h2>
      <p class="hint">Use at least 8 characters with a letter and a number.</p>
      ${done ? '<p role="status" class="notice">Your password has been changed.</p>' : ""}
      ${error ? `<p role="alert" class="error">${escapeHtml(error)}</p>` : ""}
      <form method="POST" action="/account/password">
        <div><label for="current">Current password</label>
          <input type="password" id="current" name="current" required autocomplete="current-password"></div>
        <div><label for="next">New password</label>
          <input type="password" id="next" name="next" required autocomplete="new-password"></div>
        <div><label for="confirm">Repeat new password</label>
          <input type="password" id="confirm" name="confirm" required autocomplete="new-password"></div>
        <button type="submit">Save new password</button>
      </form>
    </section>`;
}

// Profile for Dipsagar (admin) and Aswin (stock): banner, quick numbers, details and password form.
export function staffProfileView({ user, facts = [] }) {
  const role = roles[user.role];
  const name = user.username.charAt(0).toUpperCase() + user.username.slice(1);
  return `
    <section class="profile-banner">
      <div class="avatar" aria-hidden="true">${escapeHtml(name.charAt(0))}</div>
      <div class="banner-text">
        <p class="eyebrow">${escapeHtml(role.title)}</p>
        <h1>${escapeHtml(name)}</h1>
        <p>${escapeHtml(role.about)}</p>
      </div>
      <a class="button" href="${role.home}">${role.homeLabel}</a>
    </section>

    <div class="stat-cards">
      ${facts.map(([k, v]) => `<div class="stat-card"><strong>${escapeHtml(String(v))}</strong><span>${escapeHtml(k)}</span></div>`).join("")}
    </div>

    <div class="profile-grid">
      <section class="profile-card" aria-labelledby="det-title">
        <h2 id="det-title">Account details</h2>
        <dl class="detail-list">
          <div><dt>Username</dt><dd>${escapeHtml(user.username)}</dd></div>
          <div><dt>Role</dt><dd><span class="badge badge-active">${escapeHtml(role.title)}</span></dd></div>
        </dl>
        <div class="quick-links">
          <a class="button" href="/account/password">Change password</a>
          ${user.role === "stock" ? '<a class="button outline" href="/stock/orders">Order requests</a>' : '<a class="button outline" href="/admin/customers/new">Add customer</a>'}
        </div>
      </section>
    </div>`;
}

// Change password page (opens from My account or My profile).
export function passwordView({ error = "", done = false, back = "/profile", backLabel = "Back to my account" } = {}) {
  return `
    <div class="page-head">
      <div><h1>Change password</h1></div>
      <a class="button outline" href="${back}">${backLabel}</a>
    </div>
    ${passwordForm({ error, done })}`;
}
