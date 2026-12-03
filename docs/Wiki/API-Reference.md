# API reference

These are website-specific endpoints. There is no published OpenAPI schema, API version prefix, API-key system for callers, or user authentication. Amounts are USD numbers unless identified as provider decimal strings. Support responses use JSON and `Cache-Control: no-store`. Error text below is illustrative of implemented branches; malformed inputs outside validated branches can still cause framework errors.

## POST `/api/support/checkout`

Creates a Stripe Checkout session. Requires server `STRIPE_SECRET_KEY`.

```json
{"amount":25,"anonymous":false,"displayName":"Example"}
```

`amount` must be finite numeric USD and rounds to 100–100,000 cents. `anonymous` must be boolean. Named support requires a valid approved name. Anonymous Checkout ignores the supplied name. Unknown fields are not explicitly rejected; there is no route-level body cap or origin check. The code assumes a parsed object, so JSON `null` is not a supported request.

| Status | Meaning/body |
| --- | --- |
| 200 | `{"checkoutUrl":"https://checkout.stripe.com/<provider-session-path>"}` |
| 400 | Invalid JSON, amount, identity, or name; `{"error":"..."}` |
| 500 | Missing configuration, provider failure, or no Checkout URL |

POST creation does not insert a contribution and has no explicit provider idempotency key.

## GET `/api/support/checkout?session_id=<session-id>`

Requires a `cs_`-prefixed session ID and `STRIPE_SECRET_KEY`. Retrieves that Stripe session; it does not authenticate a person or write the ledger.

| Status | Meaning/body |
| --- | --- |
| 200 | Paid USD session with non-null amount; `{"verified":true,"amount":25}` |
| 400 | Missing/invalid ID, or provider retrieval failure |
| 409 | Session not confirmed as paid USD with an amount; `verified: false` |
| 500 | Missing secret key |

The invalid-ID/configuration branches return an error without necessarily including `verified`.

## POST `/api/support/webhook`

Requires `stripe-signature`, raw Stripe event text, `STRIPE_SECRET_KEY`, and `STRIPE_WEBHOOK_SECRET`. Stripe SDK signature verification precedes event processing.

Only paid USD `checkout.session.completed` events with positive integer amounts are inserted. Names are validated/moderated again; unusable identities remain private. Other signed events, unpaid completed sessions, and duplicate contributions are acknowledged without new ledger recognition.

Returns 200 `{"received":true}` on acknowledgment; 400 for missing/invalid signature, unexpected currency, or invalid amount; 500 for missing secrets or persistence failure. There is no application body-size cap, refund handler, or delayed-payment success handler here.

## POST `/api/support/crypto/payment`

Requires enabled, valid NOWPayments configuration. Accepts `application/json` up to 4 KiB. A supplied `Origin` must equal the configured callback origin, and `Sec-Fetch-Site: cross-site` is rejected. Clients omitting both headers are not authenticated or blocked by that origin rule.

```json
{"amount":25,"asset":"ltc","anonymous":true}
```

Only `amount`, `asset`, `anonymous`, and optional string `displayName` are accepted. Amount is $1–$1,000 in whole cents; the asset must match the centralized map. Anonymous input discards a supplied string name; a supplied non-string name is still invalid.

Illustrative 201 response, using synthetic instructions that must not receive funds:

```json
{
  "environment":"sandbox",
  "orderId":"74ee8dc8-3b87-44f9-81e0-bd3fd5d6d17d",
  "paymentId":"123456789",
  "status":"waiting",
  "amount":25,
  "priceCurrency":"usd",
  "asset":"ltc",
  "network":"litecoin",
  "payCurrency":"ltc",
  "payAmount":"0.25",
  "payAddress":"synthetic-provider-address-do-not-pay"
}
```

| Status | Meaning |
| --- | --- |
| 201 | Provider payment bound; instructions returned, no contribution created |
| 400 | Invalid JSON/media type/body size/schema/identity/amount/asset |
| 403 | Rejected origin or cross-site browser request |
| 422 | Provider currency unavailable; order ID returned |
| 429 | Provider rate limit; order ID and sanitized `Retry-After` returned |
| 503 | Disabled/misconfigured, pending-order persistence failure, or provider/binding uncertainty |

Pre-order unavailable responses have no order ID. Post-order errors include it for reconciliation; do not automatically repeat creation. The server generates the UUID, callback, currency/network mapping, and provider request. Clients cannot choose those values.

## POST `/api/support/crypto/ipn`

Requires enabled NOWPayments configuration, `application/json` up to 64 KiB, and a 128-hex-character `x-nowpayments-sig`. The full parsed payload participates in signing, including unknown properties. At minimum, the handler needs a valid `order_id` UUID v4 and positive provider `payment_id` after signature verification. Hand-written example notifications are not a substitute for real signed provider replay.

Returns 200 `{"received":true}` after verified processing, including supported intermediate states that do not promote. Returns 400 for malformed JSON/order/payment or unknown/mismatched binding; 401 for failed signature; 503 for configuration, pending binding, provider/database/settlement failures, or deadline expiration. Rate-limit responses can include sanitized `Retry-After`; deadline expiration uses `1`. Non-2xx allows provider retry.

See [Support payments](Support-Payments) for canonicalization, provider-GET verification, and promotion policy. There is no GET status endpoint for crypto.

## GET `/api/visitors`

Queries a Vercel analytics count using `VISITORS_SECRET_KEY` and checked-in project/team identifiers, then returns a Shields endpoint payload:

```json
{"schemaVersion":1,"label":"Visitors","message":"123","color":"b7bdf8"}
```

Success sets `Cache-Control: public, max-age=300`. Missing token returns a 500 unavailable/red payload in the handler; upstream errors return 502. This endpoint is prerendered during build, so these handler statuses do not prove the deployed static artifact's HTTP status. There is no explicit provider timeout or payload schema validation, and a missing count defaults to zero. Infrastructure identifiers and secret values are intentionally omitted here.

Sources: [API source tree](https://github.com/Haru3S/phoxy-web/tree/a9822a1/src/pages/api), [crypto HTTP utilities](https://github.com/Haru3S/phoxy-web/blob/a9822a1/src/lib/support/cryptoHttp.ts), [crypto validation](https://github.com/Haru3S/phoxy-web/blob/a9822a1/src/lib/support/cryptoValidation.ts).

Related: [Authentication and authorization](Authentication-and-Authorization), [Security](Security), [Configuration](Configuration).
