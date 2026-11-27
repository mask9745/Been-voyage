// PRESENTATION LAYER (view) - one coffee on its own page: picture, details, taste and related coffees.
import { escapeHtml } from "../tasks/html.js";
import { dkk } from "../tasks/money.js";
import { productImage } from "./art.js";
import { productCard } from "./coffee.js";

export default function productView({ bean, related = [], user = null, error = "", isFavourite = false }) {
  const rows = [
    ["Origin", bean.originCountry],
    ["Bean type", bean.beanType],
    ["Roast level", bean.roastLevel],
    ["Processing", bean.processingMethod],
    ["Harvested", bean.harvestDate],
    ["Weight", "250g bag"],
  ].filter(([, v]) => v);

  const out = bean.stockQuantity === 0;
  const max = Math.min(20, bean.stockQuantity);
  const action = user && user.role === "customer"
    ? (out ? '<span class="badge badge-out">Out of stock</span>' : "")
    : !user ? `<a class="button" href="/signup">Create an account to order</a>` : "";
  const addForm = user && user.role === "customer" && !out ? `
        <form method="POST" action="/cart/add" class="add-form">
          <input type="hidden" name="beanID" value="${bean.beanID}">
          <label for="quantity">Bags</label>
          <input type="number" id="quantity" name="quantity" value="1" min="1" max="${max}" step="1" required>
          <button type="submit">Add to cart</button>
        </form>` : "";

  const favForm = user && user.role === "customer" ? `
        <form method="POST" action="/favourites/toggle" class="inline fav-form">
          <input type="hidden" name="beanID" value="${bean.beanID}">
          <input type="hidden" name="back" value="/coffee/view?id=${bean.beanID}">
          <button type="submit" class="outline">${isFavourite ? "&#9829; Saved - remove from favourites" : "&#9825; Save to favourites"}</button>
        </form>` : "";

  return `
    <nav class="crumbs" aria-label="Breadcrumb"><a href="/coffee">Our coffee</a> <span aria-hidden="true">/</span> ${escapeHtml(bean.originCountry)}</nav>
    <article class="product-page">
      <div class="product-media">${productImage(bean)}</div>
      <div class="product-info">
        <p class="eyebrow">${escapeHtml(bean.originCountry)} collection${bean.isOrganic ? " &middot; Organic" : ""}</p>
        <h1>${escapeHtml(bean.beanName)}</h1>
        <p class="product-sub">Single-origin coffee &middot; ${escapeHtml(bean.originCountry)}</p>
        <p class="product-price">${dkk(bean.pricePer250g)}</p>
        <p class="hint">Per 250g bag. Shipping is added at checkout by region.</p>
        ${bean.stockStatus === "low" ? '<p><span class="badge badge-low">Only a few bags left</span></p>' : ""}
        ${bean.tastingNoteList.length ? `<ul class="note-tags" aria-label="Tasting notes">${bean.tastingNoteList.map((n) => `<li>${escapeHtml(n)}</li>`).join("")}</ul>` : ""}
        ${bean.description ? `<h2>Description</h2><p class="product-desc">${escapeHtml(bean.description)}</p>` : ""}
        <h2>Product information</h2>
        <table class="info-table"><tbody>
          ${rows.map(([k, v]) => `<tr><th scope="row">${escapeHtml(k)}</th><td>${escapeHtml(v)}</td></tr>`).join("")}
          <tr><th scope="row">Sold in</th><td>${escapeHtml(bean.regions)}</td></tr>
        </tbody></table>
        ${error ? `<p role="alert" class="error">${escapeHtml(error)}</p>` : ""}
        ${addForm}${favForm}
        <p class="product-actions">${action} <a class="button outline" href="/coffee">Back to all coffee</a></p>
      </div>
    </article>
    ${related.length ? `
    <section class="home-section" aria-labelledby="rel-title">
      <div class="section-head"><p class="eyebrow">Keep exploring</p><h2 id="rel-title">You may also like</h2></div>
      <div class="product-grid">${related.map(productCard).join("")}</div>
    </section>` : ""}`;
}
