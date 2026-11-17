import render from "../render.js";
import { getCurrentUser } from "../tasks/auth.js";

export default async function notFoundController(request) {
  const user = request ? await getCurrentUser(request) : null;
  return render(
    () => `
      <section class="page-hero center">
        <p class="eyebrow">Error 404</p>
        <h1>This page has wandered off</h1>
        <p class="lead">We couldn't find what you were looking for.</p>
        <p class="hero-actions"><a class="button" href="/">Back to home</a> <a class="button button-ghost" href="/coffee">Browse coffee</a></p>
      </section>`,
    { title: "Page not found", status: 404, user },
  );
}
