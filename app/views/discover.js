// PRESENTATION LAYER (view) - origin explorer, flavour finder and brewing guide.
import { escapeHtml } from "../tasks/html.js";
import { dkk } from "../tasks/money.js";
import { bagArt } from "./art.js";
import { productCard } from "./coffee.js";
import { ROAST_LEVELS } from "../tasks/validate.js";
import { BREW_BASICS } from "../tasks/discover-data.js";

const sections = [["/origins", "Origins"], ["/flavours", "Flavour finder"], ["/brewing", "Brewing guide"]];
const subnav = (active) => `<nav class="subnav" aria-label="Discover">${sections.map(([href, label]) =>
  `<a href="${href}"${href === active ? ' aria-current="page"' : ""}>${label}</a>`).join("")}</nav>`;

export function originsView(origins) {
  return `
    ${subnav("/origins")}
    <section class="catalogue-head" aria-labelledby="o-title">
      <p class="eyebrow">Explore</p>
      <h1 id="o-title">Where our coffee grows</h1>
      <p class="lead">Every coffee has a place behind it. Choose a country to learn about the land, the cup and the coffees we bring from there.</p>
    </section>
    <div class="origin-grid">${origins.map((o) => `
      <a class="origin-card" href="/origins/view?country=${encodeURIComponent(o.country)}">
        <div class="origin-art">${bagArt(o.beans[0])}</div>
        <div class="origin-body">
          <p class="origin">${escapeHtml(o.guide.area)}</p>
          <h2>${escapeHtml(o.country)}</h2>
          <p class="notes">${escapeHtml(o.guide.cup)}</p>
          <p class="hint">${o.beans.length} coffee${o.beans.length === 1 ? "" : "s"} &middot; from ${dkk(o.cheapest)}</p>
        </div>
      </a>`).join("")}</div>`;
}

export function originView(o) {
  return `
    ${subnav("/origins")}
    <nav class="crumbs" aria-label="Breadcrumb"><a href="/origins">Origins</a> <span aria-hidden="true">/</span> ${escapeHtml(o.country)}</nav>
    <section class="catalogue-head" aria-labelledby="o-title">
      <p class="eyebrow">${escapeHtml(o.guide.area)}</p>
      <h1 id="o-title">${escapeHtml(o.country)}</h1>
      <p class="lead">${escapeHtml(o.guide.intro)}</p>
    </section>
    <div class="facts">
      <div class="panel"><h2>The land</h2><p>${escapeHtml(o.guide.landscape)}</p></div>
      <div class="panel"><h2>In the cup</h2><p>${escapeHtml(o.guide.cup)}</p></div>
    </div>
    <h2>Coffees from ${escapeHtml(o.country)}</h2>
    <div class="product-grid">${o.beans.map(productCard).join("")}</div>
    <p class="center"><a href="/origins">&larr; All origins</a></p>`;
}

const radio = (name, value, label, current, hint = "") => `
  <label class="choice"><input type="radio" name="${name}" value="${escapeHtml(value)}"${value === current ? " checked" : ""}>
    <span><strong>${escapeHtml(label)}</strong>${hint ? `<small>${escapeHtml(hint)}</small>` : ""}</span></label>`;

export function flavourView({ flavours, methods, choice, results, needChoice = false }) {
  const resultHtml = results === null ? "" : results.length ? `
    <section class="dash-section" aria-labelledby="res-title">
      <h2 id="res-title">${results.length} coffee${results.length === 1 ? "" : "s"} for you</h2>
      <div class="product-grid">${results.map((r) => `
        <div class="fav-item">${productCard(r.bean)}
          <p class="why">${escapeHtml(r.reasons.join(" · "))}</p></div>`).join("")}</div>
    </section>` : `
    <section class="dash-section" role="status">
      <p class="empty">No coffee matches all of that right now. Try another flavour or roast, or <a href="/coffee">browse every coffee</a>.</p>
    </section>`;

  return `
    ${subnav("/flavours")}
    <section class="catalogue-head" aria-labelledby="f-title">
      <p class="eyebrow">Flavour finder</p>
      <h1 id="f-title">Find a coffee you will love</h1>
      <p class="lead">Tell us what you like. Choose one or more, and we will match it to our coffees.</p>
    </section>
    <form method="GET" action="/flavours" class="finder">
      <fieldset><legend>What do you like to taste?</legend>
        <div class="choices">${radio("flavour", "", "No preference", choice.flavour)}${flavours.map((f) => radio("flavour", f.id, f.label, choice.flavour, f.text)).join("")}</div></fieldset>
      <fieldset><legend>Roast</legend>
        <div class="choices">${radio("roast", "", "Any roast", choice.roast)}${ROAST_LEVELS.map((r) => radio("roast", r, r, choice.roast)).join("")}</div></fieldset>
      <fieldset><legend>How do you brew?</legend>
        <div class="choices"><label class="sr-only" for="brew">Brewing method</label>
          <select id="brew" name="brew"><option value="">Not sure yet</option>${methods.map((m) =>
            `<option value="${m.id}"${m.id === choice.brew ? " selected" : ""}>${escapeHtml(m.name)}</option>`).join("")}</select>
          <label class="check"><input type="checkbox" name="organic" value="yes"${choice.organic ? " checked" : ""}> Organic only</label></div></fieldset>
      <button type="submit">Show my coffees</button>
    </form>
    ${needChoice ? '<p role="status" class="notice">Choose a flavour, a roast or a brewing method first.</p>' : ""}
    ${resultHtml}`;
}

export function brewingView({ methods, method, dose, error, water, coffees, limits }) {
  return `
    ${subnav("/brewing")}
    <section class="catalogue-head" aria-labelledby="b-title">
      <p class="eyebrow">Brewing guide</p>
      <h1 id="b-title">Brew it well</h1>
      <p class="lead">Pick how you make coffee and we will show how much to use, how fine to grind and what to do.</p>
    </section>
    <nav class="method-tabs" aria-label="Brewing methods">${methods.map((m) =>
      `<a href="/brewing?method=${m.id}"${m.id === method.id ? ' aria-current="page"' : ""}>${escapeHtml(m.name)}</a>`).join("")}</nav>

    <div class="brew-layout">
      <article class="panel" aria-labelledby="m-title">
        <h2 id="m-title">${escapeHtml(method.name)}</h2>
        <dl class="brew-facts">
          <div><dt>Grind</dt><dd>${escapeHtml(method.grind)}</dd></div>
          <div><dt>Water</dt><dd>${escapeHtml(method.temp)}</dd></div>
          <div><dt>Time</dt><dd>${escapeHtml(method.time)}</dd></div>
          <div><dt>Ratio</dt><dd>1 : ${method.ratio}</dd></div>
        </dl>
        <ol class="brew-steps">${method.steps.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ol>
        <p class="tip"><strong>Tip:</strong> ${escapeHtml(method.tip)}</p>
      </article>

      <aside class="panel" aria-labelledby="calc-title">
        <h2 id="calc-title">How much coffee?</h2>
        <form method="GET" action="/brewing">
          <input type="hidden" name="method" value="${method.id}">
          <label for="water">Water (ml)</label>
          <input type="number" id="water" name="water" value="${escapeHtml(String(water))}" min="${limits.min}" max="${limits.max}" step="10" required>
          <button type="submit">Calculate</button>
        </form>
        ${error ? `<p role="alert" class="error">${escapeHtml(error)}</p>` : ""}
        <p class="dose" role="status"><strong>${dose.coffee} g</strong><span>of coffee for ${dose.water} ml of water</span></p>
      </aside>
    </div>

    <section class="dash-section" aria-labelledby="pick-title">
      <h2 id="pick-title">Coffees that suit ${escapeHtml(method.name.toLowerCase())}</h2>
      <p class="hint">Best with ${method.roasts.map((r) => r.toLowerCase()).join(" or ")} roast.</p>
      ${coffees.length ? `<div class="product-grid">${coffees.map(productCard).join("")}</div>` : '<p class="empty">No coffees for sale right now.</p>'}
    </section>

    <section class="dash-section" aria-labelledby="basics-title">
      <h2 id="basics-title">Four habits for better coffee</h2>
      <div class="facts four">${BREW_BASICS.map(([t, d]) => `<div class="panel"><h3>${escapeHtml(t)}</h3><p>${escapeHtml(d)}</p></div>`).join("")}</div>
    </section>`;
}
