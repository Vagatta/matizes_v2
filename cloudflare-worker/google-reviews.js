/**
 * Cloudflare Worker — Google Reviews proxy
 * Deploy: wrangler deploy
 *
 * Secrets (nunca en código):
 *   wrangler secret put GOOGLE_PLACES_API_KEY
 *
 * El PLACE_ID es público, lo hardcodeamos aquí.
 */

const PLACE_ID = 'ChIJV3xQEB4TRw0RIU86WohTnT4';
const LOCAL_DEV_ORIGIN = /^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?$/;

const CORS = (origin) => ({
  'Access-Control-Allow-Origin': origin,
  'Access-Control-Allow-Methods': 'GET',
  'Content-Type': 'application/json',
  'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
  'Vary': 'Origin',
});

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const allowedOrigin = env.ALLOWED_ORIGIN || '';
    const isLocalDev = LOCAL_DEV_ORIGIN.test(origin);
    const responseOrigin = isLocalDev ? origin : allowedOrigin;

    if (request.method !== 'GET') {
      return new Response(JSON.stringify({ error: 'Method not allowed', reviews: [] }), {
        status: 405,
        headers: CORS(responseOrigin),
      });
    }

    if (origin && !isLocalDev && origin !== allowedOrigin) {
      return new Response(JSON.stringify({ error: 'Forbidden' }), {
        status: 403,
        headers: CORS(responseOrigin),
      });
    }

    if (!env.GOOGLE_PLACES_API_KEY) {
      return new Response(JSON.stringify({ error: 'API key not configured', reviews: [] }), {
        status: 503,
        headers: CORS(responseOrigin),
      });
    }

    try {
      const url = `https://places.googleapis.com/v1/places/${PLACE_ID}?languageCode=es`;
      const res = await fetch(url, {
        headers: {
          'X-Goog-Api-Key': env.GOOGLE_PLACES_API_KEY,
          'X-Goog-FieldMask': 'reviews,rating,userRatingCount',
        },
      });

      if (!res.ok) {
        const err = await res.text();
        return new Response(JSON.stringify({ error: 'Google API error', detail: err, reviews: [] }), {
          status: res.status,
          headers: CORS(responseOrigin),
        });
      }

      const data = await res.json();

      const reviews = (data.reviews || []).map((r) => ({
        author: r.authorAttribution?.displayName ?? null,
        profilePhoto: r.authorAttribution?.photoUri ?? null,
        rating: r.rating ?? null,
        text: r.text?.text ?? '',
        relativeTime: r.relativePublishTimeDescription ?? '',
      })).filter((review) =>
        review.author &&
        review.text.trim() &&
        Number.isFinite(review.rating) &&
        review.rating >= 1 &&
        review.rating <= 5
      );

      return new Response(JSON.stringify({
        rating: data.rating ?? null,
        totalReviews: data.userRatingCount ?? null,
        reviews,
      }), {
        status: 200,
        headers: CORS(responseOrigin),
      });
    } catch (err) {
      return new Response(JSON.stringify({ error: 'Worker error', reviews: [] }), {
        status: 500,
        headers: CORS(responseOrigin),
      });
    }
  },
};
