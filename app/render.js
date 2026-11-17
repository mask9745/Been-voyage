import { escapeHtml } from "./tasks/html.js";

const logo = `<img class="logo-mark" src="/assets/bean-logo.svg" alt="" width="40" height="40">`;

export default function render(viewFn, { title = "Bean Voyage", status = 200, user = null, wide = false } = {}) {
  const content = viewFn();

  let account = `<a href="/login">Log in</a><a class="nav-cta" href="/signup">Join Bean Voyage</a>`;
  if (user) {
    const links = user.role === "admin"
      ? `<a href="/admin">Customers</a>`
      : user.role === "stock"
      ? `<a href="/stock">Stock</a>`
      : `<a href="/profile">My account</a>`;
    account = `${links}
      <span class="nav-user" title="Signed in">${escapeHtml(user.username)}</span>
      <form method="POST" action="/logout" class="inline">
        <button type="submit" class="nav-logout">Log out</button>
      </form>`;
  }

  const fullTitle = title === "Bean Voyage" ? "Bean Voyage | Single-origin coffee, shipped worldwide" : `${title} | Bean Voyage`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="Bean Voyage roasts and ships single-origin coffee beans from eight growing countries to customers around the world.">
  <title>${escapeHtml(fullTitle)}</title>
  <link rel="icon" href="/assets/bean-logo.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600&display=swap">
  <link rel="stylesheet" href="/assets/style.css">
</head>
<body>
  <a class="skip-link" href="#main-content">Skip to main content</a>
  <header class="site-header">
    <div class="header-inner">
      <a class="brand" href="/">${logo}<span>Bean Voyage</span></a>
      <nav aria-label="Main navigation">
        <div class="nav-main">
          <a href="/coffee">Our coffee</a>
          <a href="/about">Our story</a>
        </div>
        <div class="nav-account">${account}</div>
      </nav>
    </div>
  </header>
  <main id="main-content" class="${wide ? "wide" : "narrow"}">
    ${content}
  </main>
  <footer class="site-footer">
    <div class="footer-inner">
      <div class="footer-brand">
        <a class="brand" href="/">${logo}<span>Bean Voyage</span></a>
        <p>Single-origin coffee from eight growing countries, roasted in small batches and shipped to four regions of the world.</p>
      </div>
      <div>
        <h2>Shop</h2>
        <ul>
          <li><a href="/coffee">All coffee</a></li>
          <li><a href="/coffee#organic">Organic beans</a></li>
          <li><a href="/#shipping">Shipping</a></li>
        </ul>
      </div>
      <div>
        <h2>Company</h2>
        <ul>
          <li><a href="/about">Our story</a></li>
          <li><a href="/about#sourcing">How we source</a></li>
        </ul>
      </div>
      <div>
        <h2>Account</h2>
        <ul>
          <li><a href="/signup">Create an account</a></li>
          <li><a href="/login">Log in</a></li>
          <li><a href="/profile">My orders</a></li>
        </ul>
      </div>
    </div>
    <p class="footer-legal">&copy; 2026 Bean Voyage. Coffee beans from all parts of the world.</p>
  </footer>
</body>
</html>`;

  return new Response(html, {
    status,
    headers: { "Content-Type": "text/html; charset=UTF-8" },
  });
}
