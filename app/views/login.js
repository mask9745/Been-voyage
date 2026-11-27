// PRESENTATION LAYER (view) - login page: welcome panel on the left, form card on the right.
import { escapeHtml } from "../tasks/html.js";

export default function loginView(error = "") {
  const errorMessage = error ? `<p role="alert" class="error">${escapeHtml(error)}</p>` : "";
  return `
    <section class="auth">
      <aside class="auth-side">
        <div class="auth-art"><svg viewBox="0 0 400 400" aria-hidden="true">
  <defs>
    <linearGradient id="acup" x1="0" x2="1"><stop offset="0" stop-color="#fffaf2"/><stop offset="1" stop-color="#eadfd0"/></linearGradient>
    <radialGradient id="acof" cx="50%" cy="50%" r="60%"><stop offset="0" stop-color="#b8743a"/><stop offset="1" stop-color="#4a2a17"/></radialGradient>
  </defs>
  <circle cx="200" cy="210" r="150" fill="#ffffff" fill-opacity=".08"/>
  <path d="M120 195 H290 V235 C290 285 255 320 205 320 C155 320 120 285 120 235 Z" fill="url(#acup)"/>
  <path d="M288 215 C325 210 328 270 290 270" fill="none" stroke="#eadfd0" stroke-width="12" stroke-linecap="round"/>
  <ellipse cx="205" cy="195" rx="85" ry="14" fill="url(#acof)"/>
  <path d="M175 150 C165 125 185 115 178 90" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="3" stroke-linecap="round"/>
  <path d="M220 155 C210 135 228 128 222 108" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="3" stroke-linecap="round"/>
</svg></div>
        <h2>Welcome back</h2>
        <p>Log in to see your details and your orders, or to manage the shop if you are part of our staff.</p>
        <ul class="auth-points">
          <li>Coffee from every corner of the world</li>
          <li>One region, no surprises</li>
          <li>Your details stay private</li>
        </ul>
      </aside>
      <div class="auth-card">
        <h1>Login</h1>
        <p class="auth-sub">Enter your email and password to continue.</p>
        ${errorMessage}
        <form method="POST" action="/login">
          <div>
            <label for="username">Email (staff: username)</label>
            <input type="text" id="username" name="username" required autofocus autocomplete="username" placeholder="you@example.com">
          </div>
          <div>
            <label for="password">Password</label>
            <input type="password" id="password" name="password" required autocomplete="current-password" placeholder="Your password">
          </div>
          <button type="submit" class="wide">Login</button>
        </form>
        <p class="auth-switch">New here? <a href="/signup">Create an account</a></p>
      </div>
    </section>
  `;
}
