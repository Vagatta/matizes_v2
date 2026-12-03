import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const homePage = await readFile(new URL("../src/pages/index.astro", import.meta.url), "utf8");
const worker = await readFile(new URL("../cloudflare-worker/google-reviews.js", import.meta.url), "utf8");

test("homepage has no fabricated review cards or aggregate defaults", () => {
  assert.doesNotMatch(homePage, /Laura M\.|Javier R\.|Carmen R\./);
  assert.doesNotMatch(homePage, /Basado en \+120 reseñas/);
});

test("homepage shows the known Google rating before reviews finish loading", () => {
  const summary = homePage.match(/<div\b(?=[^>]*\bid="reviews-summary")[^>]*>/)?.[0];
  const rating = homePage.match(/<span\b(?=[^>]*\bid="reviews-rating")[^>]*>/)?.[0];

  assert.ok(summary);
  assert.doesNotMatch(summary, /\bhidden\b/);
  assert.ok(rating);
  assert.doesNotMatch(rating, /\bhidden\b/);
  assert.match(homePage, /id="reviews-rating"[^>]*>4,9<\/span>/);
  assert.match(homePage, /id="reviews-stars"[\s\S]*?\[1, 2, 3, 4, 5\]\.map/);
  assert.match(homePage, /id="reviews-count"[^>]*>Valoración en Google<\/span>/);
});

test("homepage includes the recent positive Google reviews as fallback cards", () => {
  const gridStart = homePage.indexOf('id="reviews-grid"');
  const controlsStart = homePage.indexOf('id="reviews-controls"', gridStart);
  const gridMarkup = homePage.slice(gridStart, controlsStart);
  const status = homePage.match(/<p\b(?=[^>]*\bid="reviews-status")[^>]*>/)?.[0];
  const expectedReviews = [
    ["Paola Lopez Chinchilla", "Una parada obligatoria si estás en Valladolid."],
    ["Inés", "100% recomendable este sitio"],
    ["Jon Mikel García Zurutuza", "Café, postres y calidad de servicio insuperables."],
    ["pedro luis lafuente", "2 ricos matchas: matcha maracuyá y matcha fruta de dragón."],
  ];

  assert.notEqual(gridStart, -1);
  assert.notEqual(controlsStart, -1);
  assert.match(status ?? "", /\bhidden\b/);
  assert.match(homePage, /\.reviews-empty-state\[hidden\][^{]*\{[^}]*display:\s*none\s*!important/s);
  assert.equal((gridMarkup.match(/data-review-rating="5"/g) ?? []).length, expectedReviews.length);
  assert.equal((gridMarkup.match(/data-review-source="Google"/g) ?? []).length, expectedReviews.length);

  for (const [author, quote] of expectedReviews) {
    assert.ok(gridMarkup.includes(`data-review-author="${author}"`), `missing review by ${author}`);
    assert.ok(gridMarkup.includes(quote), `missing quoted text from ${author}`);
  }
});

test("review cards keep a readable width on wide viewports", () => {
  const trackStyles = homePage.match(/\.reviews-track\s*\{([^}]+)\}/)?.[1] ?? "";
  const cardStyles = homePage.match(/\.reviews-track \.review-card\s*\{([^}]+)\}/)?.[1] ?? "";

  assert.match(trackStyles, /--review-card-width:\s*min\(72vw,\s*22rem\)/);
  assert.match(trackStyles, /calc\(\(100% - var\(--review-card-width\)\) \/ 2\)/);
  assert.match(cardStyles, /flex:\s*0 0 var\(--review-card-width\)/);
});

test("homepage uses a configured Worker URL, not the placeholder host", () => {
  assert.match(homePage, /PUBLIC_REVIEWS_WORKER_URL/);
  assert.doesNotMatch(homePage, /tusubdominio\.workers\.dev/);
});

test("Worker validates against configured origin, not a placeholder domain", () => {
  assert.match(worker, /env\.ALLOWED_ORIGIN/);
  assert.doesNotMatch(worker, /tudominio\.com/);
  assert.doesNotMatch(worker, /displayName \?\? 'Cliente'|rating \?\? 5/);
});
