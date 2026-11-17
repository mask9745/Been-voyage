import { escapeHtml } from "../tasks/html.js";
import { beanGrid, beanIcon } from "./beans.js";

export default function homeView({ beans, regions, stats, user }) {
  const featured = [...beans]
    .filter((b) => b.stockQuantity > 0)
    .sort((a, b) => b.isOrganic - a.isOrganic || b.pricePer250g - a.pricePer250g)
    .slice(0, 3);

  const primaryCta = user
    ? `<a class="button button-lg" href="/coffee">Browse the coffee</a>`
    : `<a class="button button-lg" href="/signup">Create your account</a>
       <a class="button button-lg button-ghost" href="/coffee">Explore our beans</a>`;

  const shipping = regions.map((r) => `
    <li>
      <span class="region-name">${escapeHtml(r.regionName)}</span>
      <span class="region-fee">&pound;${Number(r.shippingFee).toFixed(2)}</span>
    </li>`).join("");

  return `
    <section class="hero" aria-labelledby="home-title">
      <div class="hero-copy">
        <p class="eyebrow">Single-origin · Small-batch · Worldwide</p>
        <h1 id="home-title">Coffee beans from every corner of the world, to yours.</h1>
        <p class="lead">We buy directly from growers in ${stats.origins} countries, roast in small batches, and ship fresh beans to customers across ${stats.regions} regions.</p>
        <div class="hero-actions">${primaryCta}</div>
        <ul class="hero-stats">
          <li><strong>${stats.beans}</strong> coffees</li>
          <li><strong>${stats.origins}</strong> origins</li>
          <li><strong>${stats.regions}</strong> shipping regions</li>
        </ul>
      </div>
      <div class="hero-art" aria-hidden="true">
        <div class="cup">
          <div class="steam"><span></span><span></span><span></span></div>
          <div class="cup-body"><div class="crema"></div></div>
          <div class="cup-handle"></div>
          <div class="saucer"></div>
        </div>
        <span class="float-bean b1">${beanIcon}</span>
        <span class="float-bean b2">${beanIcon}</span>
        <span class="float-bean b3">${beanIcon}</span>
      </div>
    </section>

    <section class="band" aria-labelledby="featured-title">
      <div class="section-head">
        <div>
          <p class="eyebrow">This season</p>
          <h2 id="featured-title">Featured coffees</h2>
        </div>
        <a class="link-arrow" href="/coffee">See all ${stats.beans} coffees &rarr;</a>
      </div>
      ${beanGrid(featured)}
    </section>

    <section class="band" aria-labelledby="how-title">
      <div class="section-head">
        <div>
          <p class="eyebrow">How it works</p>
          <h2 id="how-title">From the farm to your grinder</h2>
        </div>
      </div>
      <ol class="steps">
        <li>
          <span class="step-num">1</span>
          <h3>Create an account</h3>
          <p>Sign up with your email and tell us which region you live in.</p>
        </li>
        <li>
          <span class="step-num">2</span>
          <h3>Find your coffee</h3>
          <p>Every bean is sold in one or more regions. We show you the ones we can send to you.</p>
        </li>
        <li>
          <span class="step-num">3</span>
          <h3>Track your orders</h3>
          <p>Log in any time to see your orders, update your details or close your account.</p>
        </li>
      </ol>
    </section>

    <section class="band split" id="shipping" aria-labelledby="shipping-title">
      <div>
        <p class="eyebrow">Shipping</p>
        <h2 id="shipping-title">We ship to ${stats.regions} regions</h2>
        <p>Flat shipping per order, whatever you choose. Beans are packed within days of roasting in resealable, valved bags.</p>
        <a class="button" href="/coffee">Check what ships to you</a>
      </div>
      <ul class="region-list">${shipping}</ul>
    </section>

    <section class="cta-banner" aria-labelledby="cta-title">
      <h2 id="cta-title">Your next favourite coffee is a long way from home.</h2>
      <p>Join Bean Voyage and we'll show you every bean we can send to your door.</p>
      ${user ? `<a class="button button-light" href="/coffee">Shop the coffee</a>` : `<a class="button button-light" href="/signup">Join Bean Voyage</a>`}
    </section>
  `;
}
