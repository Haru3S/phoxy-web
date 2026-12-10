# Pages and routing

Astro maps files under `src/pages/` to routes. The site has no dynamic route segments, middleware, i18n routing, or client-side router. Navigation uses ordinary anchors and local DOM state. Astro configuration defines a permanent compatibility redirect from `/fs` to `/foxtrot`.

| Route | Source under `src/pages/` | Rendering | Behavior |
| --- | --- | --- | --- |
| `/` | `index.astro` | Prerendered | Index atmosphere with semantic About Me, Foxtrot, Support navigation and pure-black rendering fallback |
| `/about` | `about.astro` | Prerendered | Relocated portfolio with existing components, visuals, and interactions |
| `/foxtrot` | `foxtrot.astro` | Prerendered | Mathematical ASCII/amber CRT artwork, Stoat Join link, Home, and pause control |
| `/fs` | Configuration redirect | Permanent (301) | Compatibility redirect to `/foxtrot`; emitted as a Vercel hosting route |
| `/links` | `links.astro` | Prerendered | Sorted external links, procedural text visual, page navigation |
| `/support` | `support.astro` | Per request | Live supporter-board read, method panels; sends `Cache-Control: no-store` |
| 404 fallback | `404.astro` | Prerendered `/404.html` | Custom error display, home link, glitch/audio interactions |
| `/api/visitors` | `api/visitors.ts` | Prerendered | GET badge JSON generated during build |
| `/api/support/checkout` | `api/support/checkout.ts` | Per request | POST Checkout creation; GET paid-session verification |
| `/api/support/webhook` | `api/support/webhook.ts` | Per request | POST signed Stripe events |
| `/api/support/crypto/payment` | `api/support/crypto/payment.ts` | Per request | POST pending crypto payment creation |
| `/api/support/crypto/ipn` | `api/support/crypto/ipn.ts` | Per request | POST signed crypto notification processing |

## Navigation details

The index links to `/about`, `/foxtrot`, and `/support`, in that order. Foxtrot uses PageNav for Join (`https://stt.gg/6J7PEagD`, arrow-up-right) and Home (`/`, house). The invitation uses native external navigation and needs no website login. Portfolio MainNav rows are Home (`/`, house), Contact (`/about#contact`, envelope-simple), and Links (`/links`, link), in that order. The primary sequence is Home -> About -> Links -> Support -> Home. Dedicated donation/payment controls and callback routes retain their destinations. The 404 Home link returns to the index. Links PageNav rows are Support (`/support`, tip-jar), then About (`/about`, user). Support PageNav rows are Links (`/links`, link), then Home (`/`, house). Support is the terminal primary destination, with a direct return to the index.

Fiat, crypto, and TF2 are panels inside `/support`, not child routes. `supportNavigation.ts` switches `data-support-page` elements, manages focus and transitions, and adjusts scroll affordances. Browser Back is not a history of support panels.

Stripe returns to `/support?payment=success&session_id={CHECKOUT_SESSION_ID}` or `/support?payment=cancelled`. The browser verifies a success return through the GET Checkout API before showing the success step and removing query parameters. A success query string alone does not create a contribution. There is no corresponding crypto return route or public crypto status API.

## Routing caveats

The visitor endpoint lacks `prerender = false`. Local build output confirms that `/api/visitors` is emitted as a static route. Its `public, max-age=300` response header does not make the server run its Vercel query every five minutes. Build-time missing-token/upstream failures produce an unavailable badge artifact; hosting status/header behavior for that artifact was not verified.

Portfolio anchors now belong to `/about`: `top`, `about`, `projects`, `work`, `contact`, `interests`, and `gallery`. The relocation removes duplicate Contact/Interests wrapper IDs and supplies a real `top` target. Old external bookmarks such as `/#contact` are not redirected; update them to `/about#contact`. No canonical link or configured public `site` origin existed; this cycle does not invent a deployment hostname.

Sources: [page tree](https://github.com/Haru3S/phoxy-web/tree/a9822a1/src/pages), [navigation](https://github.com/Haru3S/phoxy-web/tree/a9822a1/src/components/navigation), [footer](https://github.com/Haru3S/phoxy-web/blob/a9822a1/src/components/footer/Footer.astro), [return verification controller](https://github.com/Haru3S/phoxy-web/blob/a9822a1/src/scripts/fiatSupport.ts).

Related: [API reference](API-Reference), [Features](Features), [Architecture](Architecture).
