import { escapeHtml } from "../tasks/html.js";

export default function signupView({ regions, data = {}, error = "" }) {
  const errorMessage = error ? `<p role="alert" class="error">${escapeHtml(error)}</p>` : "";
  const options = regions.map((r) =>
    `<option value="${r.regionID}"${r.regionID === data.regionID ? " selected" : ""}>${escapeHtml(r.regionName)}</option>`
  ).join("");

  return `
    <div class="auth">
      <aside class="auth-side" aria-hidden="true">
        <p class="eyebrow">Join Bean Voyage</p>
        <p class="auth-quote">Tell us where you live and we'll show you every coffee we can send to your door.</p>
      </aside>
      <div class="auth-card">
        <h1>Create your account</h1>
        ${errorMessage}
        <form method="POST" action="/signup">
          <div class="form-row">
            <div>
              <label for="firstName">First name</label>
              <input type="text" id="firstName" name="firstName" value="${escapeHtml(data.firstName || "")}" required maxlength="50" autocomplete="given-name">
            </div>
            <div>
              <label for="lastName">Last name</label>
              <input type="text" id="lastName" name="lastName" value="${escapeHtml(data.lastName || "")}" required maxlength="50" autocomplete="family-name">
            </div>
          </div>
          <div>
            <label for="email">Email (you log in with this)</label>
            <input type="email" id="email" name="email" value="${escapeHtml(data.email || "")}" required maxlength="100" autocomplete="email">
          </div>
          <div>
            <label for="regionID">Your region</label>
            <select id="regionID" name="regionID" required>
              <option value="">Choose a region</option>
              ${options}
            </select>
          </div>
          <div>
            <label for="password">Password (at least 8 characters, with a letter and a number)</label>
            <input type="password" id="password" name="password" required minlength="8" autocomplete="new-password">
          </div>
          <button type="submit" class="button-block">Create account</button>
        </form>
        <p class="auth-alt">Already registered? <a href="/login">Log in</a></p>
      </div>
    </div>
  `;
}
