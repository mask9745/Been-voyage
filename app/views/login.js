import { escapeHtml } from "../tasks/html.js";

export default function loginView(error = "") {
  const errorMessage = error ? `<p role="alert" class="error">${escapeHtml(error)}</p>` : "";
  return `
    <div class="auth">
      <aside class="auth-side" aria-hidden="true">
        <p class="eyebrow">Welcome back</p>
        <p class="auth-quote">Fresh beans, tracked orders, and every coffee that ships to your region.</p>
      </aside>
      <div class="auth-card">
        <h1>Log in</h1>
        ${errorMessage}
        <form method="POST" action="/login">
          <div>
            <label for="username">Email (staff: username)</label>
            <input type="text" id="username" name="username" required autofocus autocomplete="username">
          </div>
          <div>
            <label for="password">Password</label>
            <input type="password" id="password" name="password" required autocomplete="current-password">
          </div>
          <button type="submit" class="button-block">Log in</button>
        </form>
        <p class="auth-alt">New to Bean Voyage? <a href="/signup">Create an account</a></p>
      </div>
    </div>
  `;
}
