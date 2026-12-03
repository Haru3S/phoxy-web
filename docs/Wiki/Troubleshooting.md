# Troubleshooting

Diagnose from the failing boundary and preserve evidence without copying credentials or full provider payloads into reports. Do not retry an ambiguous payment-creation request as a generic recovery step.

| Symptom | Likely boundary and next check |
| --- | --- |
| PowerShell refuses `npm.ps1` | Use `npm.cmd` for the same command; no execution-policy change needed |
| Dev server appears stuck or port occupied | Run `npm run dev -- status`, inspect `npm run dev -- logs`, then stop the known server before restarting in background mode |
| esbuild reports parent-directory access denied | Execution sandbox may block path discovery; use an approved normal-filesystem test run rather than changing source or disabling tests |
| Check reports three hints | Baseline has unused work-reel state/import and deprecated clipboard fallback; see validation page |
| Build warns about Node.js runtime | Local Node.js can satisfy the manifest yet differ from the adapter's hosting support; align versions for deployment |
| Supporter board unavailable | Check core database configuration, ledger schema/permissions, Neon availability, and three-second read timeout |
| Board is empty | A successful read with no valid records differs from an unavailable read; malformed rows are filtered and pending crypto orders are excluded |
| Stripe creation returns 500 | Check server secret and provider configuration in the correct environment; inspect redacted logs |
| Stripe success screen but no board entry | GET verifies the session; only webhook persistence writes the contribution. Check event delivery, paid/USD fields, database insert, and deduplication |
| Stripe webhook returns 400 | Verify endpoint-specific signing secret and unmodified raw body/signature; currency/amount branches also return 400 |
| Crypto returns 503 before an order exists | Check exact enable flag, environment, credentials, URL constraints, settlement identifier, then pending database availability |
| Crypto returns 403 | Browser origin must match configured callback origin; cross-site fetch metadata is rejected |
| Crypto creation error includes an order | Reconcile it against provider evidence before another creation attempt; a timeout may already have created a payment |
| Crypto UI remains locked after reload | Its same-tab guard intentionally prevents repeats; do not clear it as proof that the prior request failed |
| Saved crypto instructions look old | They are not refreshed quotes; no expiry/status API exists. Confirm with an operator before treating them as usable |
| IPN returns 401 | Check selected environment's IPN secret, complete JSON payload, signature shape, and exact canonicalization |
| IPN returns 503 for binding | Callback can arrive before creation saves its provider ID; allow provider retry rather than binding an arbitrary IPN ID |
| Finished payment does not promote | Check current provider GET, matching order/payment/price/asset, positive outcome, captured settlement currency, and migration 002 |
| Sandbox succeeds but Preview board is empty | Crypto uses sandbox database; board uses `PHXFDB_DATABASE_URL`. Confirm both Preview settings intentionally target the same isolated branch |
| Sandbox rejected in Production | Intentional `VERCEL_ENV=production` safety check; use an isolated Preview test setup |
| Visitor badge unavailable or stale | It is prerendered. Check build-time token, selected Vercel target, and build output; cache age does not schedule a refresh |
| Contact fields refuse input | Intentional offline state; use Copy My Email. There is no message delivery endpoint |
| Copy or audio fails | Clipboard/media policies, secure context, permissions, or unavailable assets may apply; contact has a legacy copy fallback, crypto offers manual address copying |
| Wiki links fail locally | Extensionless links target Wiki page names. Use filenames in the checkout or publish the full page set after authorization |

## Payment incident evidence

Use order/payment/event identifiers only where needed, with redaction appropriate to the audience. Compare provider records, current database linkage, callback delivery, and logs. The repository contains no safe automatic reconciliation or refund-reversal command. Do not invent manual ledger entries, reapply migrations, change secrets, or enable production payments solely to eliminate an error message.

External database/provider/hosting operations require their own authorization. The documentation initiative's local commit permission does not authorize those actions.

Sources: [API routes](https://github.com/Haru3S/phoxy-web/tree/a9822a1/src/pages/api), [supporter read](https://github.com/Haru3S/phoxy-web/blob/a9822a1/src/lib/support/supporterRepository.ts), [crypto recovery controller](https://github.com/Haru3S/phoxy-web/blob/a9822a1/src/scripts/cryptoSupport.ts).

Related: [Configuration](Configuration), [API reference](API-Reference), [Testing and validation](Testing-and-Validation), [Security](Security).
