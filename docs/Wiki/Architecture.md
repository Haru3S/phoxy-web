# Architecture

Astro combines build-time portfolio pages with routes that opt into request-time rendering. The Vercel adapter packages the server routes. Browser modules enhance rendered HTML through `data-*` hooks and DOM events; there are no hydrated framework islands or client-side router integrations.

```mermaid
flowchart TD
    Content[Versioned TypeScript data and public assets] --> Build[Astro build]
    Build --> Static[Index, portfolio, Fox Space placeholder, links, 404, visitor badge]
    Visitor[Browser] --> Static
    Visitor --> Support[Support page rendered per request]
    Support --> Ledger[(Neon support_contributions)]
    Visitor --> Checkout[Checkout API]
    Checkout --> Stripe[Stripe Checkout]
    Stripe --> Webhook[Signed Stripe webhook]
    Webhook --> Ledger
    Visitor --> Crypto[Crypto creation API]
    Crypto --> Pending[(Neon support_crypto_payments)]
    Crypto --> Provider[NOWPayments]
    Provider --> IPN[Signed IPN endpoint]
    IPN --> Verify[Fetch current provider payment]
    Verify --> Transaction[Atomic order update and ledger promotion]
    Transaction --> Pending
    Transaction --> Ledger
```

The `/` entrance and `/fs` placeholder are static Astro pages sharing typography and UI audio through Layout. `/about` retains the portfolio components. Fox Space has no database, authentication, or forum service. See [Index and Fox Space](Index-and-Fox-Space).

## Rendering and frontend

`src/layouts/Layout.astro` imports global styles, fonts, icon styles, shared UI sounds, and page entrance scripts. Pages supply content through its slot and can override title and description. Components import their styles and browser controllers. Shared scripts query for relevant hooks and generally return or skip work when the target is absent.

The default output is static. `/support` and all support API files explicitly export `prerender = false`. `/api/visitors` does not; its analytics fetch occurs at build time in the current configuration. Its cache header therefore does not establish a live five-minute refresh schedule. See [Pages and routing](Pages-and-Routing).

## Server boundaries

Stripe routes own Checkout creation, return verification, and webhook processing. Support repositories use parameterized Neon queries. The supporter board reads the shared contribution ledger on every request, with a three-second query timeout and an unavailable state on failure.

Crypto uses a separate pending-order table before any contribution exists. The creation route generates the UUID and binds a provider payment to it. The signed IPN route retrieves current provider state and commits updates and promotion in one database transaction. Production uses the shared database client; sandbox selects an isolated database. See [Support payments](Support-Payments) and [Data management](Data-Management).

No scheduled reconciliation worker, queue, middleware, authentication service, or migration runner is present. Operational policies described here must be distinguished from services supplied outside the repository.

Sources: [Astro configuration](https://github.com/Haru3S/phoxy-web/blob/a9822a1/astro.config.mjs), [layout](https://github.com/Haru3S/phoxy-web/blob/a9822a1/src/layouts/Layout.astro), [support page](https://github.com/Haru3S/phoxy-web/blob/a9822a1/src/pages/support.astro), [crypto repository](https://github.com/Haru3S/phoxy-web/blob/a9822a1/src/lib/support/cryptoPaymentRepository.ts).

## Index atmosphere and shared audio preferences

Version 1.1.0 was accepted by the owner. The open 1.2.1 refinement cycle supersedes the static index presentation and deferred audio-preference descriptions above. See [Index atmosphere](Index-Atmosphere) for the current field, physics, controls, asset status, lifecycle, validation commands, and fallbacks. Existing portfolio and support behavior remain unchanged apart from authored-gain audio preference integration.
