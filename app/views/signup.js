// PRESENTATION LAYER (view) - customer sign-up page: welcome panel on the left, form card on the right.
import { escapeHtml } from "../tasks/html.js";

export default function signupView({ regions, data = {}, error = "" }) {
  const errorMessage = error ? `<p role="alert" class="error">${escapeHtml(error)}</p>` : "";
  const options = regions.map((r) =>
    `<option value="${r.regionID}"${r.regionID === data.regionID ? " selected" : ""}>${escapeHtml(r.regionName)}</option>`
  ).join("");

  return `
    <section class="auth">
      <aside class="auth-side">
        <div class="auth-art"><svg viewBox="0 0 400 400" aria-hidden="true">
  <defs>
    <linearGradient id="scup" x1="0" x2="1"><stop offset="0" stop-color="#fffaf2"/><stop offset="1" stop-color="#eadfd0"/></linearGradient>
    <radialGradient id="scof" cx="50%" cy="50%" r="60%"><stop offset="0" stop-color="#b8743a"/><stop offset="1" stop-color="#4a2a17"/></radialGradient>
  </defs>
  <circle cx="200" cy="210" r="150" fill="#ffffff" fill-opacity=".08"/>
  <path d="M120 195 H290 V235 C290 285 255 320 205 320 C155 320 120 285 120 235 Z" fill="url(#scup)"/>
  <path d="M288 215 C325 210 328 270 290 270" fill="none" stroke="#eadfd0" stroke-width="12" stroke-linecap="round"/>
  <ellipse cx="205" cy="195" rx="85" ry="14" fill="url(#scof)"/>
  <path d="M175 150 C165 125 185 115 178 90" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="3" stroke-linecap="round"/>
  <path d="M220 155 C210 135 228 128 222 108" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="3" stroke-linecap="round"/>
</svg></div>
        <h2>Join Bean Voyage</h2>
        <p>Create your free account, choose the region you live in, and see which beans we can send you.</p>
        <ul class="auth-points">
          <li>Sign up in under a minute</li>
          <li>Edit or close your account any time</li>
          <li>Your details stay private</li>
        </ul>
      </aside>
      <div class="auth-card">
        <h1>Create your account</h1>
        <p class="auth-sub">Tell us a little about you.</p>
        ${errorMessage}
        <form method="POST" action="/signup">
          <div class="two">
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
            <input type="email" id="email" name="email" value="${escapeHtml(data.email || "")}" required maxlength="100" autocomplete="email" placeholder="you@example.com">
          </div>
          <div>
            <label for="regionID">Your region</label>
            <select id="regionID" name="regionID" required>
              <option value="">Choose a region</option>
              ${options}
            </select>
          </div>
          <div>
            <label for="password">Password</label>
            <input type="password" id="password" name="password" required minlength="8" autocomplete="new-password" placeholder="At least 8 characters">
            <small>Use at least 8 characters, with a letter and a number.</small>
          </div>
          <button type="submit" class="wide">Create account</button>
        </form>
        <p class="auth-switch">Already registered? <a href="/login">Log in</a></p>
      </div>
    </section>
  `;
}
