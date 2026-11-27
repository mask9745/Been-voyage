// PRESENTATION LAYER (view) - customer shop: coffees with a quantity box for each one and an
// "Add to cart" button. The cart is reviewed and sent as an order request on its own pages.
import { escapeHtml } from "../tasks/html.js";
import { dkk } from "../tasks/money.js";
import { productImage } from "./art.js";
import { MAX_PER_BEAN } from "../tasks/order-service.js";

export function shopView({ beans, customer, regions = [], show = "all", error = "", notice = "", quantities = {} }) {
  const errorMessage = error ? `<p role="alert" class="error">${escapeHtml(error)}</p>` : "";
  const noticeMessage = "";

  const cards = beans.map((b) => {
    const out = b.stockQuantity === 0;
    const max = Math.min(MAX_PER_BEAN, b.stockQuantity);
    return `
      <article class="shop-card${out ? " is-out" : ""}">
        <div class="shop-art"><a href="/coffee/view?id=${b.beanID}" aria-label="About ${escapeHtml(b.beanName)}">${productImage(b)}</a></div>
        <div class="shop-top">
          <h2>${escapeHtml(b.beanName)}</h2>
          <p class="origin">${escapeHtml(b.originCountry)}${b.isOrganic ? " &middot; Organic" : ""}</p>
        </div>
        <p class="price">${dkk(b.pricePer250g)} <span>per 250g bag</span></p>
        <p class="stock-line">${out ? '<span class="badge badge-out">out of stock</span>'
          : b.stockStatus === "low" ? `<span class="badge badge-low">only ${b.stockQuantity} left</span>`
          : '<span class="badge badge-active">in stock</span>'}</p>
        <label for="qty_${b.beanID}">Bags</label>
        <input type="number" id="qty_${b.beanID}" name="qty_${b.beanID}" min="0" max="${max}" step="1"
          value="${escapeHtml(quantities[b.beanID] ?? 0)}"${out ? " disabled" : ""}>
      </article>`;
  }).join("");

  return `
    <div class="page-head">
      <div>
        <h1>Shop</h1>
        <p>Choose how many bags you want and send your request. You can order beans from your own region or from any other region.</p>
      </div>
    </div>
    <form method="GET" action="/shop" class="toolbar-card shop-filter">
      <label for="show">Show beans sold in</label>
      <select id="show" name="show" data-autosubmit>
        <option value="${customer.regionID}"${show === String(customer.regionID) ? " selected" : ""}>My region (${escapeHtml(customer.regionName)})</option>
        <option value="all"${show === "all" ? " selected" : ""}>All regions</option>
        ${regions.filter((r) => r.regionID !== customer.regionID).map((r) =>
          `<option value="${r.regionID}"${show === String(r.regionID) ? " selected" : ""}>${escapeHtml(r.regionName)}</option>`).join("")}
      </select>
      <noscript><button type="submit">Show</button></noscript>
    </form>
    ${noticeMessage}
    ${errorMessage}
    ${beans.length ? `
    <form method="POST" action="/cart/add" class="shop-form">
      <input type="hidden" name="show" value="${escapeHtml(show)}">
      <div class="shop-grid">${cards}</div>
      <div class="shop-submit">
        <p class="hint">Choose your bags, add them to your cart, then review and send your order request.
          Shipping to your region (${escapeHtml(customer.regionName)}) is added to the total.</p>
        <button type="submit">Add to cart</button>
      </div>
    </form>` : `<p class="empty">No beans to show for this choice. Try another region.</p>`}
  `;
}
