# Verified Google Reviews Plan

> **For agentic workers:** Implement natively in this session; run the plan's checks before completion.

**Goal:** Remove fabricated testimonial content and show reviews only when returned by Google's Places API.

**Architecture:** Keep the static Astro site and the existing Cloudflare Worker proxy. Read the Worker URL from a public build variable, keep the Google API key server-side, and render no rating or review fallback when live data is unavailable.

**Tech Stack:** Astro, browser JavaScript, Cloudflare Workers, Google Places API, Node's built-in test runner.

**Spec:** User request: remove false reviews and obtain genuine ones.

## Global Constraints
- Never hardcode review text, authors, ratings, or review counts.
- Only render reviews returned by the configured Google Places Worker.
- Keep the Google API key in a Cloudflare Worker secret, never in browser code.
- Treat review fields as untrusted text.

## Review Focus
- Worker URL missing: show no fabricated review or rating and retain a Google listing link.
- Worker/API failure: preserve the same safe fallback.
- Invalid or empty review payload: render no review cards.
- Review content containing markup: render it as text, not HTML.
- Worker origin: allow the configured production origin and local development only.

## Files
- `src/pages/index.astro`: remove static review data and load/render configured live reviews.
- `cloudflare-worker/google-reviews.js` and `cloudflare-worker/wrangler.toml`: configure origin safely.
- `.env.example`: document the non-secret Worker URL.
- `tests/reviews.test.mjs`: prevent fabricated fallback content and placeholder endpoints from returning.

## Tasks
- [x] Add and run a failing regression test for static fake reviews and placeholder endpoints.
- [x] Remove the static testimonials/rating and render only valid live results using safe DOM text nodes.
- [x] Configure the Worker origin and run the tests plus `pnpm build`.
- [ ] Deploy the Worker, add its URL as `PUBLIC_REVIEWS_WORKER_URL`, and set the Google API key as a Cloudflare secret.
