# Security

This page records implemented controls and known limits from source inspection. It is not a penetration test, dependency vulnerability audit, privacy certification, or confirmation of external provider/hosting settings.

## Implemented controls

- Payment/database modules use server-only secret access. The public crypto asset map and pure name validators can be shared with browser code without importing credentials.
- Neon queries parameterize values. Crypto promotes contributions in an atomic transaction with a fixed order UUID, row lock, and unique binding/link constraints.
- Stripe verifies raw-body webhook signatures before handling events. Crypto verifies HMAC-SHA512 in constant time before database/provider access, then independently fetches provider state.
- Crypto creation accepts a strict field allowlist and 4 KiB JSON cap; IPN accepts up to 64 KiB. Amount, asset/network, identity, IDs, decimal bounds, and supported provider statuses are checked.
- NOWPayments API URLs are restricted to the selected official HTTPS host/path, redirects are rejected, requests are uncached, and timeouts bound provider work. IPN has a total application deadline and SQL statement timeout.
- Crypto configuration fails closed; sandbox settings do not fall back to production credentials. Production hosting context rejects sandbox mode, and database selection checks for apparent reuse.
- Anonymous/private identities are withheld from public name display. Named support is validated and deterministically moderated. Crypto logs avoid raw IPNs and provider error bodies.

## Known limitations

There is no user authentication, name ownership, public API caller credential, distributed rate limiter, CAPTCHA, or repository-defined WAF policy. Crypto origin checks constrain browser headers when present but cannot authenticate clients that omit them. No repository-defined CORS policy or global security-header middleware is present. External hosting controls may exist but were not verified.

Stripe creation has no equivalent route-level origin check, body cap, field allowlist, or explicit idempotency key. Its parsed-body handling assumes an object, so JSON `null` is not guarded before field access. The webhook likewise has no application body cap. Only completed Checkout events are recognized; refunds and delayed-payment event lifecycles are incomplete.

The paid-session GET endpoint exposes limited verification/amount data to callers holding a valid session reference, without an ownership check. Display names can collide and are merged by case-insensitive label. Moderation covers a small ruleset; additional enum reasons in types do not mean all categories have active detectors.

The board trusts valid database rows as verified and reads all contributions without pagination. Crypto refunds do not reverse existing ledger recognition. No public payment-status endpoint, reconciliation job, operator console, retention job, or complete database recovery plan is tracked. Creation guards are browser-local; clearing storage or using another tab is not prevented by a server idempotency token.

Crypto HMAC array canonicalization follows a specific Node-style algorithm; actual provider payload compatibility still requires replay testing. Provider cold starts, network delays, actual quotas, fee/tolerance policy, and callback reachability remain external launch checks. Isolated test success cannot establish them.

## Sensitive information handling

`.env*` and `.vercel/` are ignored. This is not protection for already tracked files or copied values. Keep real database URLs, API keys, IPN secrets, webhook secrets, deployment tokens, private keys, and provider payloads out of documentation and commits. Configuration examples use placeholders. Infrastructure target identifiers and the configured Steam trade URL's parameters are not reproduced in this suite.

Do not claim that no personal information reaches third parties. Stripe/NOWPayments handle payment data; Vercel analytics is configured; hosting may log requests. The Stripe webhook currently logs accepted public name, amount, contribution/event/session IDs and can log provider errors. Other crypto logs include reconciliation IDs. Anonymous public presentation does not make hosting/provider activity anonymous.

The Codec component serializes trusted repository data into a `set:html` JSON script. Keep that source trusted and review escaping before introducing untrusted content. There is no public content ingestion pipeline in the current site.

Sources: [support libraries](https://github.com/Haru3S/phoxy-web/tree/a9822a1/src/lib/support), [support routes](https://github.com/Haru3S/phoxy-web/tree/a9822a1/src/pages/api/support), [Codec template](https://github.com/Haru3S/phoxy-web/blob/a9822a1/src/components/interests/CodecVisual.astro), [ignore rules](https://github.com/Haru3S/phoxy-web/blob/a9822a1/.gitignore).

Related: [Authentication and authorization](Authentication-and-Authorization), [Data management](Data-Management), [Configuration](Configuration).
