import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const homePage = await readFile(new URL("../src/pages/index.astro", import.meta.url), "utf8");
const worker = await readFile(new URL("../cloudflare-worker/google-reviews.js", import.meta.url), "utf8");

test("homepage has no fabricated review cards or aggregate defaults", () => {
  assert.doesNotMatch(homePage, /Laura M\.|Javier R\.|Carmen R\./);
  assert.doesNotMatch(homePage, /Basado en \+120 reseñas/);
});

test("homepage shows the requested Google rating with five stars", () => {
  assert.match(homePage, /id="reviews-rating"[^>]*>4,9<\/span>/);
  assert.match(homePage, /id="reviews-stars"[\s\S]*?\[1, 2, 3, 4, 5\]\.map/);
  assert.match(homePage, /id="reviews-count"[^>]*>Valoración en Google<\/span>/);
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
