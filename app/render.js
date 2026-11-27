// PRESENTATION LAYER - shared page layout: header with logo, role-based main menu, footer.
import { escapeHtml } from "./tasks/html.js";
import { addTokenToForms, currentToken } from "./tasks/csrf.js";
import { CartService } from "./tasks/cart-service.js";

const cartService = new CartService();

export default function render(viewFn, { title = "Bean Voyage", status = 200, user = null } = {}) {
  const content = viewFn();

  // Main menu depends on who is looking: visitors, customers, customer management (admin) or stock.
  const common = `<a href="/">Home</a><a href="/coffee">Our coffee</a><a href="/origins">Discover</a><a href="/story">Our story</a>`;
  let navlinks = `${common}<a href="/login">Log in</a><a class="join" href="/signup">Join Bean Voyage</a>`;
  let footerLinks = `<a href="/coffee">Our coffee</a><a href="/origins">Origins</a><a href="/flavours">Flavour finder</a><a href="/brewing">Brewing guide</a><a href="/story">Our story</a><a href="/login">Log in</a><a href="/signup">Create an account</a>`;
  if (user) {
    const area = user.role === "admin"
      ? `<a href="/admin/dashboard">Dashboard</a><a href="/admin">Customers</a><a href="/account">My profile</a>`
      : user.role === "stock"
      ? `<a href="/stock/dashboard">Dashboard</a><a href="/stock">Stock</a><a href="/stock/orders">Orders</a><a href="/account">My profile</a>`
      : (() => {
        const bags = user.customerID ? cartService.bagCount(user.customerID) : 0;
        return `<a href="/shop">Shop</a><a href="/cart" class="cart-link">Cart${bags ? ` <span class="cart-count">${bags}</span>` : ""}</a><a href="/dashboard">Dashboard</a><a href="/profile">My account</a>`;
      })();
    navlinks = `${common}${area}
      <span class="who">${escapeHtml(user.username)}</span>
      <form method="POST" action="/logout" class="inline">
        <button type="submit">Logout</button>
      </form>`;
    footerLinks = `<a href="/coffee">Our coffee</a><a href="/origins">Origins</a><a href="/flavours">Flavour finder</a><a href="/brewing">Brewing guide</a><a href="/story">Our story</a>${area}`;
  }

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <link rel="icon" href="/assets/logo.png" type="image/png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Playfair+Display:wght@500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/assets/style.css">
  <script src="/assets/auto-submit.js" defer></script>
</head>
<body>
  <a class="skip-link" href="#main-content">Skip to main content</a>
  <header class="site-header">
    <a class="brand" href="/"><img src="/assets/logo.png" alt="" width="40" height="40"><span class="brand-name">Bean Voyage</span></a>
    <nav aria-label="Main navigation">
      ${navlinks}
    </nav>
  </header>
  <main id="main-content">
    ${content}
  </main>
  <footer class="site-footer">
    <div class="footer-grid">
      <div>
        <p class="footer-brand">Bean Voyage</p>
        <p>Single-origin coffee, carefully chosen and roasted in small batches, sent to customers in every region we serve.</p>
      </div>
      <nav aria-label="Footer navigation" class="footer-links">
        <p class="footer-title">Explore</p>
        ${footerLinks}
      </nav>
      <div>
        <p class="footer-title">Good to know</p>
        <p>All prices are in Danish kroner (DKK).</p>
        <p>Shipping is a flat fee per order, set by your region.</p>
      </div>
    </div>
    <p class="footer-bottom">&copy; 2026 Bean Voyage. Coffee beans from all parts of the world.</p>
  </footer>
</body>
</html>`;

  return new Response(addTokenToForms(html, currentToken()), {
    status,
    headers: { "Content-Type": "text/html; charset=UTF-8" },
  });
}
