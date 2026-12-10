# Overview

The website presents projects, creative work, interests, artwork, profile links, and voluntary support options. Visitors can browse without an account. Its backend is limited to payment handling, supporter data access, and a visitor badge.

## Implementation boundaries

| Area | Current implementation |
| --- | --- |
| Index | Procedural dark grass-field `/` entrance with semantic About Me, Fox Space, and Support links and preference controls |
| Portfolio | Static `/about` assembled from existing components and TypeScript data |
| Community | Foxtrot is a private community on hosted Stoat; the legacy `/fs` placeholder remains, with no hosted-service integration implemented |
| Profile links | Static `/links` page with grouped, sorted external links |
| Contact | Dialog with read-only fields and an email-copy action; no message delivery API |
| Fiat support | Server-created Stripe Checkout sessions and signed webhook persistence |
| Crypto support | NOWPayments order creation, signed IPN handling, server verification, and ledger promotion; gated by server configuration |
| TF2 support | External Steam trade-offer link; no automated trade verification or ledger insertion |
| Supporter board | Server-rendered database records with Recent, Total, and Amount views |
| Visitor badge | Shields-compatible JSON from Vercel analytics; currently a prerendered endpoint |
| Error page | Custom 404 with procedural visuals and interaction-triggered audio |

The frontend uses Astro templates, CSS, and browser TypeScript. There is no React, Vue, or Svelte integration, separate API server, CMS, account system, or application session store in this checkout. Portfolio content is versioned in the repository; support records live in PostgreSQL through Neon.

## Status and limits

The source marks support methods as available in the interface without checking service health. An available button does not prove credentials, database schema, callbacks, or provider accounts are configured. The support page degrades to an unavailable-board message when its database read fails.

Display names are public labels and are not owned identities. Matching names, ignoring case, combine in the Total view. Crypto payment creation only produces instructions; confirmed contributions are created later through the verified IPN path. Refunds do not automatically remove existing ledger recognition.

See [Features](Features) for browser behavior, [Architecture](Architecture) for request flows, and [Security](Security) for the implementation's limits.

Sources: [pages](https://github.com/Haru3S/phoxy-web/tree/a9822a1/src/pages), [support components](https://github.com/Haru3S/phoxy-web/tree/a9822a1/src/components/support), [support libraries](https://github.com/Haru3S/phoxy-web/tree/a9822a1/src/lib/support).
