// PRESENTATION LAYER (view) - public coffee catalogue (read only): search, filters, sorting and product cards.
import { escapeHtml } from "../tasks/html.js";
import { dkk } from "../tasks/money.js";
import { productImage } from "./art.js";
import { ROAST_LEVELS, BEAN_TYPES } from "../tasks/validate.js";

const sorts = [["name", "Name A-Z"], ["price-asc", "Price: low to high"], ["price-desc", "Price: high to low"]];

export function productCard(b) {
  return `
    <a class="product-card" href="/coffee/view?id=${b.beanID}">
      <div class="product-art">${productImage(b)}</div>
      <div class="product-body">
        <p class="origin">${escapeHtml(b.originCountry)}${b.isOrganic ? " &middot; Organic" : ""}</p>
        <h2>${escapeHtml(b.beanName)}</h2>
        ${b.tastingNotes ? `<p class="notes">${escapeHtml(b.tastingNotes)}</p>` : ""}
        <p class="price">${dkk(b.pricePer250g)} <span>per 250g</span></p>
        ${b.roastLevel ? `<span class="tag">${escapeHtml(b.roastLevel)} roast</span>` : ""}
        ${b.stockStatus === "low" ? '<span class="badge badge-low">Low stock</span>' : ""}
      </div>
    </a>`;
}

const option = (value, label, current) => `<option value="${escapeHtml(value)}"${value === current ? " selected" : ""}>${escapeHtml(label)}</option>`;

export default function coffeeView(beans, user = null, { origins = [], filters = {}, total = beans.length, shown = beans.length, pagerHtml = "" } = {}) {
  const f = { q: "", origin: "", roast: "", type: "", organic: "", sort: "name", ...filters };
  const filtered = Boolean(f.q || f.origin || f.roast || f.type || f.organic);

  return `
    <section class="catalogue-head" aria-labelledby="coffee-title">
      <p class="eyebrow">The collection</p>
      <h1 id="coffee-title">Our coffee</h1>
      <p class="lead">${user ? "Prices are in DKK. You can order from any region in the shop." : "Every bean is sold in one or more regions. Create an account and choose your region to see what we can send you."}</p>
    </section>

    <form method="GET" action="/coffee" role="search" class="toolbar-card catalogue-filters">
      <div class="grow">
        <label for="q">Search</label>
        <input type="search" id="q" name="q" value="${escapeHtml(f.q)}" placeholder="Name, country or taste, e.g. chocolate">
      </div>
      <div><label for="origin">Origin</label>
        <select id="origin" name="origin"><option value="">All origins</option>${origins.map((o) => option(o, o, f.origin)).join("")}</select></div>
      <div><label for="roast">Roast</label>
        <select id="roast" name="roast"><option value="">Any roast</option>${ROAST_LEVELS.map((r) => option(r, r, f.roast)).join("")}</select></div>
      <div><label for="type">Bean type</label>
        <select id="type" name="type"><option value="">Any type</option>${BEAN_TYPES.map((t) => option(t, t, f.type)).join("")}</select></div>
      <div><label for="organic">Organic</label>
        <select id="organic" name="organic"><option value="">Any</option>${option("yes", "Organic only", f.organic)}</select></div>
      <div><label for="sort">Sort by</label>
        <select id="sort" name="sort">${sorts.map(([v, l]) => option(v, l, f.sort)).join("")}</select></div>
      <div class="filter-actions"><button type="submit">Show coffees</button>${filtered ? '<a href="/coffee">Clear</a>' : ""}</div>
    </form>

    <p class="result-count" role="status">${filtered ? `${shown} of ${total} coffees` : `${total} coffees`}</p>
    ${beans.length ? `<div class="product-grid">${beans.map(productCard).join("")}</div>${pagerHtml}`
      : '<p class="empty">No coffees match your search. <a href="/coffee">Show all coffees</a></p>'}
    ${user && user.role === "customer" ? '<p class="center"><a class="button" href="/shop">Go to the shop</a></p>' : ""}`;
}
