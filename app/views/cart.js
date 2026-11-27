// PRESENTATION LAYER (view) - the cart page and the "review your order" step.
import { escapeHtml } from "../tasks/html.js";
import { dkk } from "../tasks/money.js";
import { productImage } from "./art.js";
import { MAX_PER_BEAN } from "../tasks/order-service.js";

function summary(cart, { checkout = false } = {}) {
  return `
    <aside class="cart-summary" aria-labelledby="sum-title">
      <h2 id="sum-title">Order summary</h2>
      <dl>
        <div><dt>${cart.bags} ${cart.bags === 1 ? "bag" : "bags"}</dt><dd>${dkk(cart.itemsTotal)}</dd></div>
        <div><dt>Shipping to ${escapeHtml(cart.regionName)}</dt><dd>${dkk(cart.shippingFee)}</dd></div>
        <div class="grand"><dt>Total</dt><dd>${dkk(cart.total)}</dd></div>
      </dl>
      <p class="hint">Prices and stock are checked again when you send the request.</p>
      ${checkout ? "" : `<a class="button wide" href="/cart/checkout">Review and send request</a>`}
    </aside>`;
}

export function cartView({ cart, error = "", notice = "" }) {
  const rows = cart.lines.map((l) => {
    const b = l.bean;
    if (!b) return "";
    return `
      <article class="cart-line${l.problem ? " has-problem" : ""}">
        <a class="cart-thumb" href="/coffee/view?id=${b.beanID}" aria-label="About ${escapeHtml(b.beanName)}">${productImage(b)}</a>
        <div class="cart-info">
          <h3><a href="/coffee/view?id=${b.beanID}">${escapeHtml(b.beanName)}</a></h3>
          <p class="origin">${escapeHtml(b.originCountry)}${b.isOrganic ? " &middot; Organic" : ""}</p>
          <p class="price">${dkk(b.pricePer250g)} <span>per 250g bag</span></p>
          ${l.problem ? `<p class="line-problem" role="alert">${escapeHtml(l.problem)}</p>` : ""}
        </div>
        <form method="POST" action="/cart/update" class="cart-qty">
          <input type="hidden" name="beanID" value="${b.beanID}">
          <label for="q${b.beanID}">Bags</label>
          <input type="number" id="q${b.beanID}" name="quantity" value="${l.quantity}" min="0" max="${MAX_PER_BEAN}" step="1" required>
          <button type="submit" class="outline-btn">Update</button>
        </form>
        <p class="cart-subtotal">${dkk(l.lineTotal)}</p>
        <form method="POST" action="/cart/remove" class="inline cart-remove">
          <input type="hidden" name="beanID" value="${b.beanID}">
          <button type="submit" class="danger" aria-label="Remove ${escapeHtml(b.beanName)} from the cart">Remove</button>
        </form>
      </article>`;
  }).join("");

  return `
    <div class="page-head">
      <div><h1>Your cart</h1><p>Check your coffees, change the number of bags, then review and send your order request.</p></div>
      <a class="button outline" href="/shop">Continue shopping</a>
    </div>
    ${notice ? `<p role="status" class="notice">${escapeHtml(notice)}</p>` : ""}
    ${error ? `<p role="alert" class="error">${escapeHtml(error)}</p>` : ""}
    ${cart.lines.length ? `
    <div class="cart-layout">
      <div class="cart-lines">${rows}</div>
      ${summary(cart)}
    </div>` : `
    <div class="empty">
      <p>Your cart is empty.</p>
      <p><a class="button" href="/shop">Browse the shop</a></p>
    </div>`}`;
}

export function checkoutView({ cart, customer, error = "" }) {
  const rows = cart.lines.map((l) => l.bean ? `
        <tr><td>${escapeHtml(l.bean.beanName)}${l.problem ? `<br><small class="line-problem">${escapeHtml(l.problem)}</small>` : ""}</td>
          <td>${l.quantity}</td><td>${dkk(l.bean.pricePer250g)}</td><td>${dkk(l.lineTotal)}</td></tr>` : "").join("");
  return `
    <div class="page-head">
      <div><h1>Review your order</h1><p>This is an order request, not a payment. Our stock team will confirm it.</p></div>
      <a class="button outline" href="/cart">Back to cart</a>
    </div>
    ${error ? `<p role="alert" class="error">${escapeHtml(error)}</p>` : ""}
    <div class="cart-layout">
      <div>
        <section class="profile-card" aria-labelledby="deliv-title">
          <h2 id="deliv-title">Delivery</h2>
          <dl class="detail-list">
            <div><dt>Name</dt><dd>${escapeHtml(customer.fullName)}</dd></div>
            <div><dt>Email</dt><dd>${escapeHtml(customer.email)}</dd></div>
            <div><dt>Delivery region</dt><dd>${escapeHtml(cart.regionName)}</dd></div>
            <div><dt>Shipping fee</dt><dd>${dkk(cart.shippingFee)}</dd></div>
          </dl>
          <p class="hint">Want a different region? <a href="/profile/edit">Update your details</a> first.</p>
        </section>
        <div class="table-card"><table>
          <thead><tr><th scope="col">Coffee</th><th scope="col">Bags</th><th scope="col">Price</th><th scope="col">Subtotal</th></tr></thead>
          <tbody>${rows}</tbody>
        </table></div>
      </div>
      <aside class="cart-summary">
        <h2>Order summary</h2>
        <dl>
          <div><dt>${cart.bags} ${cart.bags === 1 ? "bag" : "bags"}</dt><dd>${dkk(cart.itemsTotal)}</dd></div>
          <div><dt>Shipping to ${escapeHtml(cart.regionName)}</dt><dd>${dkk(cart.shippingFee)}</dd></div>
          <div class="grand"><dt>Total</dt><dd>${dkk(cart.total)}</dd></div>
        </dl>
        <form method="POST" action="/cart/checkout"><button type="submit" class="wide"${cart.problem ? " disabled" : ""}>Send order request</button></form>
        <p class="hint">After you send it, the request shows under My account and Aswin's team confirms or rejects it.</p>
      </aside>
    </div>`;
}
