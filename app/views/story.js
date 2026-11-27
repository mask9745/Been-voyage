// PRESENTATION LAYER (view) - "Our story" page: intro, journey steps, numbers, team and call to action.
export default function storyView(stats = { beans: 0, origins: 0, regions: 0 }, user = null) {
  return `
    <section class="story-hero" aria-labelledby="story-title">
      <p class="eyebrow">Our story</p>
      <h1 id="story-title">Good coffee has <em>no borders.</em></h1>
      <p class="lead">Bean Voyage began with one simple idea: everyone should be able to enjoy great coffee,
        wherever in the world they live.</p>
    </section>

    <section class="story-quote">
      <p>&ldquo;The best beans grow far from where most of us drink them. We built Bean Voyage to close that distance.&rdquo;</p>
    </section>

    <section aria-labelledby="journey-title">
      <h2 id="journey-title" class="center">The journey of every bean</h2>
      <ol class="journey">
        <li><span class="step-icon">&#127793;</span><h3>Grown</h3><p>Each coffee comes from one origin, so you taste a single place.</p></li>
        <li><span class="step-icon">&#128293;</span><h3>Roasted</h3><p>Roasted in small batches to bring out the character of the bean.</p></li>
        <li><span class="step-icon">&#128230;</span><h3>Sent</h3><p>Shipped to the region where you live, and only if we sell it there.</p></li>
        <li><span class="step-icon">&#9749;</span><h3>Enjoyed</h3><p>Brewed fresh in your own kitchen, wherever that is.</p></li>
      </ol>
    </section>

    <section class="story-numbers" aria-label="Bean Voyage in numbers">
      <div><strong>${stats.beans}</strong><span>coffees</span></div>
      <div><strong>${stats.origins}</strong><span>countries of origin</span></div>
      <div><strong>${stats.regions}</strong><span>regions we deliver to</span></div>
    </section>

    <section class="story-two">
      <div>
        <h2>How we choose our beans</h2>
        <p>We keep our range small and careful. Every bean shows its origin, its price per 250g and the
          regions where it is sold, and we offer organic beans wherever we can.</p>
      </div>
      <div>
        <h2>One region, no surprises</h2>
        <p>Every customer lives in one region, and every bean is sold in one or more regions. You only
          see the coffee we can send to you, so there are no disappointments at the end.</p>
      </div>
    </section>

    <section aria-labelledby="team-title">
      <h2 id="team-title" class="center">The people behind it</h2>
      <div class="team">
        <article class="person">
          <span class="avatar">D</span>
          <h3>Dipsagar</h3>
          <p class="role">Customers</p>
          <p>Looks after sign-up, accounts and privacy, so every customer is welcome and their details stay safe.</p>
        </article>
        <article class="person">
          <span class="avatar">A</span>
          <h3>Aswin</h3>
          <p class="role">Stock</p>
          <p>Looks after the beans, from adding new coffees to making sure every region has what it needs.</p>
        </article>
      </div>
    </section>

${user ? "" : `    <section class="story-cta">
      <h2>Ready for your first cup?</h2>
      <p>Join Bean Voyage, choose your region, and see what we can send you.</p>
      <p class="story-buttons">
        <a class="button" href="/signup">Create your account</a>
        <a class="button outline" href="/coffee">Explore our coffee</a>
      </p>
    </section>`}`;
}
