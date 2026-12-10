# External integrations

The following table separates runtime services from outbound links and bundled assets. Live account permissions, configuration, and availability were not checked during this documentation initiative.

| Integration | Direction and implementation | Failure/operational implications |
| --- | --- | --- |
| Vercel hosting adapter | Build packages static output and request-time routes through `@astrojs/vercel` | Generated function runtime must match supported hosting Node versions |
| Vercel web analytics | Adapter `webAnalytics.enabled = true` injects analytics; unused direct `Analytics` import remains in layout | Actual collection and dashboard configuration are external |
| Vercel analytics API | Visitor handler calls an HTTPS visit-count endpoint with server/build token and checked-in target identifiers | Badge is currently built statically; no live refresh job |
| Stripe | Server SDK creates/retrieves Checkout sessions; browser opens hosted Checkout; provider POSTs signed events | Hosted payment processing; only completed Checkout event creates ledger recognition |
| Neon PostgreSQL | Serverless HTTP client reads ledger, writes contributions, transacts crypto state | Requires existing schema and valid server URL; board handles read failure separately |
| NOWPayments | Server calls currencies/payment APIs with API key; provider POSTs signed IPNs; handler fetches payment state | Disabled without explicit configuration; no automatic payment-creation retry |
| Steam | TF2 panel opens a configured trade-offer URL in a new tab | No Steam OAuth, API call, trade monitoring, valuation, or automatic ledger entry |
| Shields.io | README embeds a badge consuming `/api/visitors` | README display depends on external badge rendering and generated endpoint output |
| Hosted Stoat | `/foxtrot` Join anchor opens `https://stt.gg/6J7PEagD` | External community; no invitation API, authentication, or backend integration |
| Profile/project sites | Versioned data renders outbound links | Not application APIs; no data sync or authentication integration |

## Local visual dependencies

Fontsource fonts, Phosphor styles/icons, `textmode.js`, and `qrcode-generator` are npm dependencies bundled by the application. QR generation does not upload addresses to an external QR service. Artwork, portraits, animation, sound cues, voice lines, and music are served from `public/`.

The offline contact dialog does not integrate an email-delivery service. Copying its address prepares a visitor to use their own email application. Foxtrot uses only an outbound Stoat invitation link.

## Boundaries to preserve

Payment API keys and IPN/webhook secrets belong on the server. Configure the NOWPayments callback as the application's HTTPS IPN route, and the API base as the selected provider host. They serve different directions of communication. Sandbox must use its own provider credentials and isolated database; a Preview hostname alone does not guarantee isolation.

Provider account settings, fees, settlement identifiers, retry schedules, current quotas, enabled payment methods, and hosting protection are not fully encoded in source. Verify them in an explicitly authorized operational session. The historical NOWPayments notes contain external references and older observations; do not treat those as current provider contracts without checking the provider's authoritative documentation.

Sources: [adapter configuration](https://github.com/Haru3S/phoxy-web/blob/a9822a1/astro.config.mjs), [visitor API](https://github.com/Haru3S/phoxy-web/blob/a9822a1/src/pages/api/visitors.ts), [server support routes](https://github.com/Haru3S/phoxy-web/tree/a9822a1/src/pages/api/support), [TF2 panel](https://github.com/Haru3S/phoxy-web/blob/a9822a1/src/components/support/TF2Support.astro), [dependencies](https://github.com/Haru3S/phoxy-web/blob/a9822a1/package.json).

Related: [Configuration](Configuration), [Deployment](Deployment), [Security](Security).
