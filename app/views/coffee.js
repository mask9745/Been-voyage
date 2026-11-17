import { escapeHtml } from "../tasks/html.js";
import { beanGrid } from "./beans.js";

export default function coffeeView({ beans, regions, regionID, user, ownRegionID }) {
  const current = regions.find((r) => r.regionID === regionID);

  const chips = [`<a class="chip${regionID ? "" : " active"}" href="/coffee?region=all">All regions</a>`]
    .concat(regions.map((r) =>
      `<a class="chip${r.regionID === regionID ? " active" : ""}" href="/coffee?region=${r.regionID}"${r.regionID === regionID ? ` aria-current="page"` : ""}>${escapeHtml(r.regionName)}${r.regionID === ownRegionID ? " (you)" : ""}</a>`
    )).join("");

  const organic = beans.filter((b) => b.isOrganic);
  const rest = beans.filter((b) => !b.isOrganic);

  const cta = user ? "" : `<a class="button button-block" href="/signup">Sign up to order</a>`;

  const intro = current
    ? `${beans.length} coffee${beans.length === 1 ? "" : "s"} ship to ${escapeHtml(current.regionName)}, with flat shipping of &pound;${Number(current.shippingFee).toFixed(2)} per order.`
    : `All ${beans.length} coffees we roast. Pick your region to see what we can send to you.`;

  return `
    <section class="page-hero">
      <p class="eyebrow">The collection</p>
      <h1>Our coffee</h1>
      <p class="lead">${intro}</p>
      <nav class="chips" aria-label="Filter by region">${chips}</nav>
    </section>

    ${beans.length === 0 ? `<p class="empty">No coffees ship to this region yet.</p>` : ""}

    ${organic.length ? `
    <section class="band" id="organic" aria-labelledby="organic-title">
      <div class="section-head"><div>
        <p class="eyebrow">Certified organic</p>
        <h2 id="organic-title">Organic coffees</h2>
      </div></div>
      ${beanGrid(organic, { cta })}
    </section>` : ""}

    ${rest.length ? `
    <section class="band" aria-labelledby="classic-title">
      <div class="section-head"><div>
        <p class="eyebrow">Everyday favourites</p>
        <h2 id="classic-title">Classic origins</h2>
      </div></div>
      ${beanGrid(rest, { cta })}
    </section>` : ""}
  `;
}
