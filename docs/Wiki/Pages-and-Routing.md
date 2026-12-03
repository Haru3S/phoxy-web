# Pages and routing

Astro maps files under `src/pages/` to routes. The baseline has no dynamic route segments, redirects configuration, middleware, i18n routing, or client-side router. Navigation uses ordinary anchors and local DOM state.

| Route | Source under `src/pages/` | Rendering | Behavior |
| --- | --- | --- | --- |
| `/` | `index.astro` | Prerendered | Hero, About, navigation, Projects, Work, Contact, Interests, Gallery, Footer |
| `/links` | `links.astro` | Prerendered | Sorted external links, procedural text visual, page navigation |
| `/support` | `support.astro` | Per request | Live supporter-board read, method panels; sends `Cache-Control: no-store` |
| 404 fallback | `404.astro` | Prerendered `/404.html` | Custom error display, home link, glitch/audio interactions |
| `/api/visitors` | `api/visitors.ts` | Prerendered | GET badge JSON generated during build |
| `/api/support/checkout` | `api/support/checkout.ts` | Per request | POST Checkout creation; GET paid-session verification |
| `/api/support/webhook` | `api/support/webhook.ts` | Per request | POST signed Stripe events |
| `/api/support/crypto/payment` | `api/support/crypto/payment.ts` | Per request | POST pending crypto payment creation |
| `/api/support/crypto/ipn` | `api/support/crypto/ipn.ts` | Per request | POST signed crypto notification processing |

## Navigation details

`MainNav.astro` links to `/#contact`, `/links`, and `/support`. `PageNav.astro` renders two supplied navigation items on the links and support pages. The footer links to Home, Links, Support, Contact, and `#top`. Homepage components expose section IDs such as `about`, `projects`, `work`, `contact`, `interests`, and `gallery`.

Fiat, crypto, and TF2 are panels inside `/support`, not child routes. `supportNavigation.ts` switches `data-support-page` elements, manages focus and transitions, and adjusts scroll affordances. Browser Back is not a history of support panels.

Stripe returns to `/support?payment=success&session_id={CHECKOUT_SESSION_ID}` or `/support?payment=cancelled`. The browser verifies a success return through the GET Checkout API before showing the success step and removing query parameters. A success query string alone does not create a contribution. There is no corresponding crypto return route or public crypto status API.

## Routing caveats

The visitor endpoint lacks `prerender = false`. Local build output confirms that `/api/visitors` is emitted as a static route. Its `public, max-age=300` response header does not make the server run its Vercel query every five minutes. Build-time missing-token/upstream failures produce an unavailable badge artifact; hosting status/header behavior for that artifact was not verified.

The homepage wraps Contact and Interests in sections whose IDs repeat IDs in the nested components. The footer's `#top` target has no explicit matching ID in the homepage source. These existing markup issues were recorded without changing functionality; do not treat this documentation as an accessibility or anchor audit pass.

Sources: [page tree](https://github.com/Haru3S/phoxy-web/tree/a9822a1/src/pages), [navigation](https://github.com/Haru3S/phoxy-web/tree/a9822a1/src/components/navigation), [footer](https://github.com/Haru3S/phoxy-web/blob/a9822a1/src/components/footer/Footer.astro), [return verification controller](https://github.com/Haru3S/phoxy-web/blob/a9822a1/src/scripts/fiatSupport.ts).

Related: [API reference](API-Reference), [Features](Features), [Architecture](Architecture).
