// PRESENTATION LAYER (view) - home page: hero, featured coffees, philosophy, origins, delivery and live numbers.
// Every number and price here comes from the database; nothing is made up for marketing.
import { escapeHtml } from "../tasks/html.js";
import { dkk } from "../tasks/money.js";
import { primaryButton } from "./cta.js";
import { productImage, heroArt } from "./art.js";

export default function homeView({ stats = { beans: 0, origins: 0, regions: 0 }, featured = [], origins = [], regions = [], user = null } = {}) {
  const shopButton = user && user.role === "customer"
    ? `<a class="button outline" href="/coffee">Explore our coffee</a>`
    : `<a class="button outline" href="/coffee">Explore our coffee</a>`;

  const featuredCards = featured.map((b) => `
        <a class="product-card" href="/coffee/view?id=${b.beanID}">
          <div class="product-art">${productImage(b)}</div>
          <div class="product-body">
            <p class="origin">${escapeHtml(b.originCountry)}${b.isOrganic ? " &middot; Organic" : ""}</p>
            <h3>${escapeHtml(b.beanName)}</h3>
            <p class="price">${dkk(b.pricePer250g)} <span>per 250g</span></p>
          </div>
        </a>`).join("");

  const originLinks = origins.map((o) => `
        <a class="origin-tile" href="/coffee?origin=${encodeURIComponent(o.country)}">
          <span class="origin-name">${escapeHtml(o.country)}</span>
          <span class="origin-count">${o.count} ${o.count === 1 ? "coffee" : "coffees"}</span>
        </a>`).join("");

  const regionCards = regions.map((r) => `
        <article class="region-card">
          <h3>${escapeHtml(r.regionName)}</h3>
          <p>${r.beans} coffees available</p>
          <p class="fee">Shipping ${dkk(r.shippingFee)}</p>
        </article>`).join("");

  return `
    <section class="hero" aria-labelledby="home-title">
      <div class="hero-text">
        <p class="eyebrow">Single-origin &middot; Small-batch &middot; Worldwide</p>
        <h1 id="home-title">Discover the art of exceptional coffee.</h1>
        <p class="lead">We choose every coffee from a single origin and roast it in small batches.
          ${stats.beans} coffees from ${stats.origins} countries, delivered to ${stats.regions} regions.</p>
        <p class="hero-buttons">
          ${shopButton}
          ${primaryButton(user)}
        </p>
        <dl class="stats">
          <div><dt>${stats.beans}</dt><dd>coffees</dd></div>
          <div><dt>${stats.origins}</dt><dd>origins</dd></div>
          <div><dt>${stats.regions}</dt><dd>shipping regions</dd></div>
        </dl>
      </div>
      <div class="hero-art" aria-hidden="true">${heroArt()}</div>
    </section>

    <section class="home-section" aria-labelledby="featured-title">
      <div class="section-head">
        <p class="eyebrow">Featured collection</p>
        <h2 id="featured-title">Fresh from the roaster</h2>
        <p class="section-lead">A taste of what is on the shelf right now. All prices are in Danish kroner (DKK).</p>
      </div>
      <div class="product-grid">${featuredCards}</div>
      <p class="center"><a class="button outline" href="/coffee">See all our coffee</a></p>
    </section>

    <section class="home-section philosophy" aria-labelledby="why-title">
      <div class="section-head">
        <p class="eyebrow">Our philosophy</p>
        <h2 id="why-title">Quality in every cup</h2>
      </div>
      <div class="philosophy-grid">
        <article><span class="rule"></span><h3>Carefully selected origins</h3><p>Every coffee comes from one country, so you can taste exactly where it grew.</p></article>
        <article><span class="rule"></span><h3>Craftsmanship</h3><p>Roasted in small batches so the beans arrive fresh and full of character.</p></article>
        <article><span class="rule"></span><h3>A clear experience</h3><p>The price per bag and the shipping fee are always shown before you order.</p></article>
      </div>
    </section>

    <section class="home-section" aria-labelledby="origins-title">
      <div class="section-head">
        <p class="eyebrow">Coffee origins</p>
        <h2 id="origins-title">Explore by country</h2>
        <p class="section-lead">Choose an origin to see the coffees from there.</p>
      </div>
      <div class="origin-grid">${originLinks}</div>
    </section>

    <section class="home-section" aria-labelledby="how-title">
      <div class="section-head">
        <p class="eyebrow">How it works</p>
        <h2 id="how-title">From our shelf to your door</h2>
      </div>
      <div class="steps">
        <article><span class="step-no">1</span><h3>Pick your beans</h3><p>Browse single-origin coffees from growers around the world.</p></article>
        <article><span class="step-no">2</span><h3>Send a request</h3><p>Choose how many 250g bags you want, from your own region or any other.</p></article>
        <article><span class="step-no">3</span><h3>We confirm</h3><p>Our stock team checks the beans and confirms your order.</p></article>
        <article><span class="step-no">4</span><h3>Enjoy at home</h3><p>Your fresh beans are shipped to your door.</p></article>
      </div>
    </section>

    <section class="home-section" aria-labelledby="where-title">
      <div class="section-head">
        <p class="eyebrow">Delivery</p>
        <h2 id="where-title">Where we deliver</h2>
        <p class="section-lead">Shipping is a flat fee per order, set by your region.</p>
      </div>
      <div class="region-grid">${regionCards}</div>
    </section>
${user ? "" : `
    <section class="cta-band">
      <p class="eyebrow">Join us</p>
      <h2>Discover your next favourite coffee</h2>
      <p>Create a free account, choose your region and send your first order request.</p>
      <p class="story-buttons"><a class="button gold" href="/signup">Join Bean Voyage</a>
        <a class="button ghost" href="/story">Read our story</a></p>
    </section>`}
  `;
}
