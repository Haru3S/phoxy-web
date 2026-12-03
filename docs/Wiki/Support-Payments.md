# Support payments

The support page offers fiat, crypto, and TF2 panels. USD pledges are voluntary support. The interface's AVAILABLE labels are static; inspect server configuration and operational readiness separately. No payment was submitted or enabled during this documentation initiative.

## Shared public identity

Fiat and crypto reuse `displayNameValidation.ts` and `displayNameModeration.ts` in the browser and server. Names are trimmed, limited to 2–24 ASCII letters, numbers, or underscores, and checked against reserved names ignoring case. Moderation lowercases and removes underscores before checking a small set of blocked terms and political-advocacy patterns. It is deterministic filtering, not a comprehensive moderation service.

Skipping identity requests anonymity. Crypto discards the supplied string name and stores null identity fields; Stripe Checkout metadata uses “Anonymous,” then the webhook writes null ledger identity. Matching named contributions combine in the Total view ignoring case. There is no name ownership, account, or verified returning-person identity.

## Stripe flow

1. The browser selects identity and preset/custom USD amount, then POSTs to `/api/support/checkout`.
2. The server validates amount and identity and creates a one-time Stripe Checkout session with one line item, supporter metadata, and return URLs derived from the request origin.
3. The browser redirects to the returned hosted Checkout URL after its transition sound.
4. A success return is verified through GET `/api/support/checkout?session_id=...`. A paid USD session with an amount can display success. This request does not write the ledger.
5. The signed webhook handles `checkout.session.completed`, requires paid status, USD, and a positive integer cent amount, then inserts a contribution. Duplicate inserts use `ON CONFLICT DO NOTHING` and depend on the ledger's uniqueness constraints.

The creation API rounds numeric USD inputs to cents and permits $1–$1,000 after rounding. Crypto instead rejects fractional cents. Only the completed Checkout event is handled; delayed-payment success/failure events and refund reversal are not implemented. Successful session verification does not guarantee that the webhook has already stored a contribution.

## Crypto creation and browser recovery

The browser follows Identity → Amount → Currency → Payment. It uses $5/$10/$20/$50 presets or $1–$1,000 custom USD, at most two decimals. Public asset/network metadata is rendered from the server's centralized map. LTC is the initial UI preference; all seven mappings are eligible:

| Internal asset | Network | Provider `pay_currency` |
| --- | --- | --- |
| `ltc` | Litecoin | `ltc` |
| `btc` | Bitcoin | `btc` |
| `eth` | Ethereum | `eth` |
| `sol` | Solana | `sol` |
| `doge` | Dogecoin | `doge` |
| `usdc` | Solana | `usdcsol` |
| `usdt` | Solana | `usdtsol` |

The server creates a UUID order and persists it before provider access. It checks `/currencies`, POSTs `/payment` once with the USD pledge, mapped currency, server order, and configured callback, validates the result, and binds its provider ID. A 201 contains instructions, not confirmed support.

The browser renders exact amount, address, network, order/payment IDs, and a sandbox warning when applicable. QR generation is local: native Litecoin includes an amount-bearing URI; other mappings encode only the address, with the amount entered separately. QR failure does not invalidate a created payment.

Same-tab `sessionStorage` key `phoxy.cryptoPayment` preserves public instructions and chosen public identity or an unresolved-request guard. Draft names and anonymous names are not retained there. This is not a server identity or receipt. Storage failure leaves an in-memory guard but no reload recovery. Created instructions are not refreshed quotes; there is no expiry verification, settlement polling, “I sent it” crediting, or automatic reset after settlement.

No creation POST is automatically retried. Timeout, malformed success, 429, and other ambiguous failures lock the UI for reconciliation. Some known validation/unavailable responses permit correction. In particular, the UI treats 422 as correctable while the backend conservatively retains that order as `creation_unknown`; inspect the order/provider evidence before repeating an uncertain request. An order ID on an error is not a receipt.

## IPN verification and contribution promotion

The IPN handler reads bounded JSON and verifies `x-nowpayments-sig` with HMAC-SHA512 and a constant-time comparison before database or provider access. Canonicalization recursively sorts object keys; arrays become numeric-key objects to follow the implementation's Node-compatible algorithm. It rejects nesting deeper than 64 and does not try alternative encodings. Actual provider array-payload replay compatibility remains an external verification task.

A valid IPN must reference a known UUID and its already-bound provider payment. An early callback before binding returns 503 for provider retry. The handler fetches the current payment with its own API key and validates order, payment ID, original USD price, asset mapping, and supported status. Child/repeated-deposit payments are unsupported.

Only `finished` with positive provider-GET `outcome_amount` and an `outcome_currency` exactly matching the currency captured on the order can newly promote. `confirmed` and `sending` are intermediate. Waiting, confirming, confirmed, sending, spending, partially paid, failed, refunded, and expired do not independently create contributions. IPN settlement fields cannot substitute for missing provider-GET settlement data.

One READ COMMITTED transaction locks the order, updates current provider state, inserts the ledger contribution through the shared repository, and links it back. The order UUID is the contribution ID. Older provider timestamps cannot regress state; finished cannot regress to intermediate, and refunded is terminal. Failures roll back. HTTP cancellation can leave commit outcome unknown, but retries use the same ID.

The ledger recognizes the original gross USD pledge, not the market value of incoming crypto or net cash received. Fees and overpayments do not adjust that amount. Provider tolerance or manual finishing can recognize a smaller incoming payment at the original pledge. This is the implemented donation policy. A later refund updates the pending status but does not reverse an existing contribution.

## Operational limits

Creation provider requests have a ten-second timeout each; the browser waits up to 30 seconds. IPN has a 2.5-second total application deadline and a local two-second SQL statement timeout. These exclude host cold-start/network time before the handler. Provider 429 delays are sanitized; they never authorize repeating an ambiguous creation POST.

There is no distributed limiter, automated reconciliation, public crypto status endpoint, automatic refund accounting, or admin interface. Resolve unknown orders using provider evidence and an explicitly approved operator procedure; this repository supplies no reconciliation command. A fresh database also needs the missing ledger bootstrap schema before either crypto migration.

Sandbox uses separate credentials, host, callback, and database. Verify real provider callbacks, settlement, replay idempotency, account tolerance settings, database isolation, and response latency before public activation. The prepared sandbox runner is not proof that those checks have occurred. See [Configuration](Configuration), [Deployment](Deployment), and [Testing and validation](Testing-and-Validation).

Sources: [Checkout route](https://github.com/Haru3S/phoxy-web/blob/a9822a1/src/pages/api/support/checkout.ts), [Stripe webhook](https://github.com/Haru3S/phoxy-web/blob/a9822a1/src/pages/api/support/webhook.ts), [crypto controller](https://github.com/Haru3S/phoxy-web/blob/a9822a1/src/scripts/cryptoSupport.ts), [provider client](https://github.com/Haru3S/phoxy-web/blob/a9822a1/src/lib/support/nowPayments.ts), [signature verifier](https://github.com/Haru3S/phoxy-web/blob/a9822a1/src/lib/support/nowPaymentsSignature.ts), [crypto repository](https://github.com/Haru3S/phoxy-web/blob/a9822a1/src/lib/support/cryptoPaymentRepository.ts).
