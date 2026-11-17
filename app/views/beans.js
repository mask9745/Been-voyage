import { escapeHtml } from "../tasks/html.js";

// Tasting notes and card colours by origin. Purely presentational.
const origins = {
  Ethiopia: { notes: "Jasmine · Bergamot · Lemon", roast: "Light", hue: "#c9774a" },
  Colombia: { notes: "Caramel · Red apple · Cocoa", roast: "Medium", hue: "#a0522d" },
  Brazil: { notes: "Hazelnut · Milk chocolate", roast: "Medium-dark", hue: "#7b4a2a" },
  Kenya: { notes: "Blackcurrant · Grapefruit", roast: "Light", hue: "#b5453a" },
  Guatemala: { notes: "Cocoa · Spice · Toffee", roast: "Medium", hue: "#8c5a32" },
  Indonesia: { notes: "Cedar · Earthy · Dark chocolate", roast: "Dark", hue: "#4e3424" },
  "Costa Rica": { notes: "Honey · Citrus · Clean finish", roast: "Light-medium", hue: "#c08a3e" },
  Vietnam: { notes: "Bold · Dark chocolate · Strong", roast: "Dark", hue: "#3d2a1f" },
};

export function originInfo(country) {
  return origins[country] || { notes: "Single-origin coffee", roast: "Medium", hue: "#8a4b1f" };
}

export const beanIcon = `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><ellipse cx="32" cy="32" rx="18" ry="26" transform="rotate(30 32 32)" fill="currentColor"/><path d="M22 14c10 8 4 28 20 36" stroke="rgba(0,0,0,.35)" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg>`;

function stockLabel(qty) {
  if (qty <= 0) return `<span class="stock stock-out">Sold out</span>`;
  if (qty < 15) return `<span class="stock stock-low">Only ${qty} left</span>`;
  return `<span class="stock stock-ok">In stock</span>`;
}

export function beanCard(b, { cta = "" } = {}) {
  const info = originInfo(b.originCountry);
  return `
    <article class="bean-card">
      <div class="bean-art" style="--hue:${info.hue}">
        ${beanIcon}
        <span class="bean-origin">${escapeHtml(b.originCountry)}</span>
        ${b.isOrganic ? `<span class="tag tag-organic">Organic</span>` : ""}
      </div>
      <div class="bean-body">
        <h3>${escapeHtml(b.beanName)}</h3>
        <p class="bean-notes">${info.notes}</p>
        <dl class="bean-meta">
          <div><dt>Roast</dt><dd>${info.roast}</dd></div>
          <div><dt>Harvest</dt><dd>${escapeHtml(b.harvestDate)}</dd></div>
        </dl>
        ${b.regions ? `<p class="bean-ships">Ships to ${escapeHtml(b.regions)}</p>` : ""}
        <div class="bean-foot">
          <p class="price">&pound;${Number(b.pricePer250g).toFixed(2)} <span>/ 250g</span></p>
          ${stockLabel(b.stockQuantity)}
        </div>
        ${cta}
      </div>
    </article>`;
}

export function beanGrid(beans, opts) {
  return `<div class="bean-grid">${beans.map((b) => beanCard(b, opts)).join("")}</div>`;
}
