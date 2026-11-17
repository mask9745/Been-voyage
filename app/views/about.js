export default function aboutView() {
  return `
    <section class="page-hero">
      <p class="eyebrow">Our story</p>
      <h1>A voyage that starts with a single bean</h1>
      <p class="lead">Bean Voyage began with a simple idea: the best coffee in the world shouldn't depend on where you happen to live.</p>
    </section>

    <section class="band split">
      <div>
        <h2>Why we started</h2>
        <p>Great coffee is grown in the highlands of Ethiopia, the volcanic slopes of Guatemala and the islands of Indonesia, but it's hard to buy fresh unless you live near a specialty roaster.</p>
        <p>We set out to bring those coffees to people everywhere. We buy green beans from trusted growers, roast them in small batches and ship them to customers in Europe, North America, Asia and Oceania.</p>
      </div>
      <figure class="quote-card">
        <blockquote>"Every bag tells you where it came from, when it was harvested and how it should taste. No mystery blends."</blockquote>
        <figcaption>The Bean Voyage promise</figcaption>
      </figure>
    </section>

    <section class="band" id="sourcing" aria-labelledby="values-title">
      <div class="section-head"><div>
        <p class="eyebrow">How we source</p>
        <h2 id="values-title">What we care about</h2>
      </div></div>
      <div class="values">
        <article>
          <h3>Traceable origins</h3>
          <p>Every coffee is single-origin. We list the country and harvest date on every bean we sell.</p>
        </article>
        <article>
          <h3>Fresh roasting</h3>
          <p>We roast in small batches so beans reach you at their best, not after months on a shelf.</p>
        </article>
        <article>
          <h3>Organic where we can</h3>
          <p>Several of our coffees are certified organic, and we're adding more every season.</p>
        </article>
        <article>
          <h3>Honest shipping</h3>
          <p>One flat shipping fee per region. We only show you beans we can actually send to you.</p>
        </article>
      </div>
    </section>

    <section class="cta-banner">
      <h2>Ready to taste the world?</h2>
      <p>Browse our current coffees, from bright Kenyan AA to deep, earthy Sumatra.</p>
      <a class="button button-light" href="/coffee">See our coffee</a>
    </section>
  `;
}
