# Authentication and authorization

There is no visitor login, registration, password storage, user session, role system, or admin interface in the baseline. Public support actions are available to unauthenticated callers when configured. A donation display name is not an authenticated identity.

## Trust boundaries

| Boundary | Implemented verification | Limit |
| --- | --- | --- |
| Browser → Stripe creation | Server amount and name validation | No user authentication, route-level origin rule, or explicit idempotency key |
| Stripe → webhook | SDK verifies raw-body signature with webhook secret | Handles only completed Checkout events; signing is provider authentication, not user authentication |
| Browser → paid-session lookup | `cs_` ID shape and Stripe session retrieval | No user ownership check; session reference permits a limited status/amount lookup |
| Browser → crypto creation | Strict schema/body bounds, configured gate, conditional origin checks | Headers are not credentials; non-browser clients can omit them |
| NOWPayments → IPN | HMAC-SHA512, known order/bound payment, independent provider GET | Signed payload alone cannot promote; provider credentials and valid settlement are required |
| Server → Neon | Server-only connection URL | Database privileges are external configuration, not defined as role grants in this checkout |

Secrets are read through `astro:env/server` for payment/database code. The visitor badge uses server/build-side `import.meta.env.VISITORS_SECRET_KEY`. No secret needs a `PUBLIC_` prefix, and no client credential is required for hosted Checkout creation.

## Identity and privacy

Reserved display names reduce obvious impersonation but do not establish ownership. Anyone can select an otherwise permitted public name. The Total view groups names ignoring case, so it cannot prove repeated contributions came from one person.

The public identity predicate requires a verified record, approved moderation, a non-anonymous choice, and a non-null name. Recent can show anonymous amounts, dates, and source labels. Anonymity here means withholding the display name; it is not a claim that providers, hosting, or logs cannot identify a payment.

There is no account deletion, supporter login, or moderation console. Operational database/provider access is outside the website UI and must be handled by authorized operators.

Sources: [identity validation](https://github.com/Haru3S/phoxy-web/blob/a9822a1/src/lib/support/displayNameValidation.ts), [public identity rules](https://github.com/Haru3S/phoxy-web/blob/a9822a1/src/lib/support/supporterPrivacy.ts), [API routes](https://github.com/Haru3S/phoxy-web/tree/a9822a1/src/pages/api/support).

Related: [Security](Security), [Support payments](Support-Payments), [Data management](Data-Management).
