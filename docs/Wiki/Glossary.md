# Glossary

| Term | Meaning in this repository |
| --- | --- |
| Astro frontmatter | Code between a component's `---` markers; runs while rendering, not as browser event code |
| Prerendering | Producing route output at build time; current visitor badge is included |
| Request-time route | A route with `prerender = false`, processed by the adapter/server for requests |
| Adapter | Integration that packages Astro output for its hosting runtime; this project uses Vercel |
| Controller | Browser TypeScript that binds DOM hooks and implements interactions |
| Data hook | A `data-*` attribute shared by template markup and its browser controller |
| PHXF-DB | Existing documentation/log label for the database accessed through `PHXFDB_DATABASE_URL`; not a separate service implemented here |
| Contribution ledger | `support_contributions`, the board's recognized contribution records |
| Pending order | `support_crypto_payments` row tracking provider creation/settlement before and after ledger linkage |
| Display name | Public contribution label, without an account or ownership guarantee |
| Anonymous | Public identity withheld; contribution amount/date/source may still appear in Recent |
| Moderation | Local deterministic rules for public names; no external moderation API |
| Checkout session | Stripe-hosted payment session created by the website's server |
| Webhook | Stripe's signed server-to-server event notification |
| IPN | NOWPayments instant payment notification, authenticated before current-provider-state verification |
| Order ID | Server-generated UUID v4; also the eventual crypto contribution primary key |
| Payment ID | Provider-generated crypto payment reference bound to an internal order |
| `pay_currency` | Provider identifier for incoming asset/network, such as Solana USDC's mapping |
| `pay_amount` | Provider's quoted incoming crypto amount |
| `actually_paid` | Provider-reported amount received in the incoming asset |
| Outcome/settlement | Provider-reported final currency and amount after processing/conversion; distinct from incoming crypto |
| Promotion | Atomic creation/linking of a verified crypto ledger contribution |
| Idempotency | Repeated processing avoids duplicate recognition; not a guarantee that creation POSTs are safe to repeat |
| `creation_unknown` | Order whose creation result requires reconciliation; not proof that provider creation failed |
| Sandbox | Explicit provider simulation mode using separate settings and database |
| Preview | A hosting environment; isolation still requires correct provider and database settings |
| PGlite | Embedded PostgreSQL used by isolated backend tests |
| Textmode | Procedural character-based rendering used by several visuals |
| TF2 | Team Fortress 2; its support panel links to external Steam trade offers |

Related: [Architecture](Architecture), [Support payments](Support-Payments), [Data management](Data-Management), [Technology stack](Technology-Stack).
