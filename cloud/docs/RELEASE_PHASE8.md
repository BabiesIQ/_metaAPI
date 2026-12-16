# Release checklist — frontend
Phase 7 integrations deferred. No Railway deployment is triggered manually by this commit.
- Existing backend versions remain compatible with the browser-side Google return recovery. New backend uses /auth/complete only when completion=1 is supplied.
- Session gates also cover trailing slash and case variants; unsafe external return destinations remain rejected.
- CI includes redirect, cookie consent, locale coverage, static SEO generation and Caddy routing tests.
- Production browser testing, all-language natural translation, Search Console/Bing verification, multilingual crawlable URLs and full monetary/reward integration remain release gates. Preview pages must not suggest active discounts or free VPS claims.
- Confirm Railpack uses the repository Caddyfile before release; validate sitemap, 404, private noindex headers, cache headers, login/signup and existing checkout and SSH workflows. Keep customer containers running and preserve data, provider IDs and TCP endpoints.
