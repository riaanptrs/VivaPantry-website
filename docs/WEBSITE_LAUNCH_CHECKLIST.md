# VivaPantry website launch checklist

## Current website state

The approved marketing refresh intentionally keeps the Android access route in **closed-test mode**. Eligibility is controlled in Google Play and the existing Google Group; an outbound click is not proof that a tester enrolled or installed the app. No app release, billing policy, auth implementation, Supabase data, or production declaration changes are part of this website release.

- Keep `testers/`, `pt-BR/testers/` and `es/testers/` noindex while testing is limited. Verify group membership access, opt-in and install with an eligible Android test account before changing public availability language.
- Only replace the tester CTA with a public Play Store download CTA after Play Console confirms production availability in target countries and an independent store visit confirms it. Do not display a public iOS badge without an actual release.
- Use verified current screenshots from a demo account when app localization is ready. Existing images are labeled as English UI. Capture actual pantry and meal-plan screens without private account or receipt information. Marketing guides are original illustrative workflows, not promises of exact automatic behavior.
- Verify subscription availability and store-specific pricing, renewal and cancellation rules before publishing monetary prices. Keep the published receipt allowance and safety guidance until approved product terms change.
- Website account deletion instructions are not a verification of backend deletion. Check all data categories and shared-household ownership, provider retention, subscription handling, deletion timeline and Play Data Safety privately against the app's actual behavior. Never run destructive tests on real accounts.

## Free-tier measurement and search readiness

The static website now emits allowlisted `vivapantry:marketing` browser events for page views and CTA clicks. These contain only a fixed event name, locale and page key. **No collector is enabled, no cookies or analytics IDs are created, and no event is sent over the network.** The language preference remains the existing local preference. No secrets belong in the website repository or browser. The existing OptiLife public UptimeRobot status page is linked; private Axiom dashboards remain private.

1. Verify domain ownership in Google Search Console using an authorized DNS/HTML verification mechanism and submit `https://vivapantry.com/sitemap.xml`. Inspect canonical and multilingual URL reports and real Core Web Vitals when sufficient traffic exists.
2. Select and configure an approved no-cost analytics plan compatible with the website's privacy disclosures and applicable consent requirements. If using Axiom, forward only fixed, allowlisted aggregate events via a rate-limited server-side collector with server-held credentials. Do not publish an ingest token, transmit personal data, or infer or store a user identity. Do not include URLs, query strings, referrers, emails, receipts, household or app authentication information. Validate retention, access, cost limits and opt-out/consent before enabling collection. Client event hooks are not a measurement service by themselves.
3. Compare tester guide views and group/opt-in/store clicks with aggregate Play Console enrolled testers and installations. Do not count a click as an install. App registration, onboarding and first successful pantry/meal/list workflows require separate app analytics verification; do not alter the app as part of a marketing site update.
4. Monitor conversion and feedback first, then decide whether to spend on marketing. Use the guides and actual screenshots in organic marketing. No paid campaigns are enabled.

## Maintenance and rollback

Update localized copy in `src/locales/`, generator in `scripts/build-static-seo-site.mjs`, source CSS in `styles/site.css`, and `src/site-ui.js`; run `node scripts/build-static-seo-site.mjs` and `node --test tests/*.test.mjs`. Verify links, mobile and desktop menu, keyboard focus, CTA destination, locale switches and account entry helpers. Revert only the website refresh commit if rollback is required. Do not reset the application repository, database or Git history.
