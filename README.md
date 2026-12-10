# GTM Engine site

Single-page site for the GTM Engine and GTM Stack. A procedural 3D car (three.js) opens up as you scroll, and each engine part leads to a working demo on simulated data.

## Run

```
npm ci
npm run dev        # local dev server
npm run build      # static build in dist/
npm run preview    # serve dist/ on port 4173
```

## Checks before deploy

- `npm run check:numbers` (with `npm run preview` running) reads every number a visitor can see and fails if any number is missing from `scripts/verified-numbers.json`, which ties each one to its line in the briefs.
- `npm run check:stats` (also runs before every `npm run build`) checks the A/B playground's math in `src/lib/stats.js` against `scripts/stats-golden.json`: 26 cases whose probabilities, intervals and verdicts come from an independent high-precision reference (`scripts/stats-reference.py`, mpmath and scipy). A gap fails the build. After changing the rules or adding cases, rerun `python3 scripts/stats-reference.py` (needs `pip install mpmath scipy`; add `--engine ../gtm-platform` to also record what the GTM Engine says).
- Every demo shows a Simulated data badge and its scope label. No email-sending vendor is named anywhere.

## Deploy

Cloudflare Workers with static assets (`wrangler.jsonc` serves `dist/`). Build command `npm ci && npm run build`, deploy command `npx wrangler deploy`. Security headers live in `public/_headers`.

Copyright (c) 2026 Wade Compliance Solutions LLC. All rights reserved.
