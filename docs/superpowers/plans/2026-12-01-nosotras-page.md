# Nosotras Page Implementation Plan

> **For agentic workers:** Implement natively in this session; run the plan's checks before completion.

**Goal:** Add a Mat!zes story page introducing Ainara and Eider using facts from the supplied interview.

**Architecture:** Create a static Astro route at `/nosotras` using the existing layout, header, footer, palette, and typography. Add the route to the shared desktop/mobile navigation and footer; paraphrase the interview and link to its source.

**Tech Stack:** Astro, Tailwind CSS, Node's built-in test runner.

**Spec:** User request to add a “Nosotras” area based on the supplied EL ESPAÑOL interview.

## Global Constraints
- Preserve the existing Astro architecture and Mat!zes visual language.
- Use only facts confirmed by the supplied article; paraphrase rather than reproduce its copy.
- Do not reuse the article's photograph or invent portraits.
- Keep the page responsive and reachable from desktop and mobile navigation.

## Review Focus
- Direct `/nosotras` route: render owner names, verified story, and source attribution.
- Mobile menu and footer: expose the page with the same `/nosotras` URL.
- Image rights: keep the layout text-led rather than using the article's photograph.
- Outdated personal details: omit ages and prices.

## Tasks
- [ ] Add failing checks for page facts, source link, and navigation entry.
- [ ] Implement `/nosotras` and link it from the shared header and footer.
- [ ] Run the tests and `pnpm build`; inspect the route at desktop and mobile widths.
