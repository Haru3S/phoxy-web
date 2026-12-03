# Configuration

`astro.config.mjs` configures Tailwind's Vite plugin and the Vercel adapter. There is no checked-in environment example or Astro environment schema. Payment/database configuration is read with `getSecret` from `astro:env/server`; the visitor badge reads `import.meta.env.VISITORS_SECRET_KEY` during prerendering. Keep all service credentials server-side and without `PUBLIC_` prefixes.

## Core services

| Variable | Consumer and requirement |
| --- | --- |
| `PHXFDB_DATABASE_URL` | Neon connection URL for board reads, Stripe ledger writes, and production crypto |
| `STRIPE_SECRET_KEY` | Checkout creation, session verification, and webhook SDK |
| `STRIPE_WEBHOOK_SECRET` | Signature verification for the configured Stripe callback |
| `VISITORS_SECRET_KEY` | Vercel API bearer token for build-time visitor badge generation |
| `VERCEL_ENV` | Hosting context; value `production` rejects crypto sandbox mode |

Absent database configuration makes the board unavailable rather than blocking the support page. Missing Stripe secrets yield API 500 responses. Missing visitor token generates an unavailable badge during build. These independent services do not share a single global enable switch.

## NOWPayments selection

`NOWPAYMENTS_ENABLED` must be exactly `true`; absence or another value fails closed with 503 before database/provider access. `NOWPAYMENTS_ENVIRONMENT` accepts exactly `production` or `sandbox`, defaulting to production only when absent. Whitespace/case variants are invalid.

| Production variable | Sandbox counterpart | Constraint |
| --- | --- | --- |
| `NOWPAYMENTS_API_KEY` | `NOWPAYMENTS_SANDBOX_API_KEY` | Nonempty trimmed API key |
| `NOWPAYMENTS_IPN_SECRET` | `NOWPAYMENTS_SANDBOX_IPN_SECRET` | Nonempty trimmed IPN secret; distinct role from API key |
| `NOWPAYMENTS_API_URL` | `NOWPAYMENTS_SANDBOX_API_URL` | Official selected HTTPS host and `/v1` or `/v1/` |
| `NOWPAYMENTS_IPN_CALLBACK_URL` | `NOWPAYMENTS_SANDBOX_IPN_CALLBACK_URL` | Application HTTPS URL with exactly `/api/support/crypto/ipn`; no credentials, query, or fragment |
| `NOWPAYMENTS_SETTLEMENT_CURRENCY` | `NOWPAYMENTS_SANDBOX_SETTLEMENT_CURRENCY` | Exact account outcome/network identifier, lowercase alphanumeric, 2–16 characters |

Production's API base is `https://api.nowpayments.io/v1`; sandbox's is `https://api-sandbox.nowpayments.io/v1`. API URL credentials, ports, query, fragments, other hosts, and other paths are rejected. Callback URLs are separately validated; the callback is your application, not the provider API.

Sandbox additionally requires `NOWPAYMENTS_SANDBOX_CASE` (`success`, `common`, `failed`, or `partially_paid`) and `NOWPAYMENTS_SANDBOX_DATABASE_URL`. It reads only sandbox-prefixed settings, without production credential fallback. Production ignores sandbox case settings and does not send a simulation field.

The sandbox database client compares normalized host and database path with `PHXFDB_DATABASE_URL` when that variable exists, removing Neon's `-pooler` difference. It rejects an apparent match; aliases and database privileges still require operator review. Stripe and the board continue using `PHXFDB_DATABASE_URL` even when crypto is in sandbox mode. To view sandbox contributions on a Preview board, that Preview's core database URL must also select the isolated branch.

## Safe local template

Use only variables needed for the current task. The following is a disabled starting point; angle-bracket values are placeholders, not usable credentials:

```dotenv
PHXFDB_DATABASE_URL=postgresql://<user>:<password>@<isolated-host>/<database>?sslmode=require
STRIPE_SECRET_KEY=<stripe-test-secret>
STRIPE_WEBHOOK_SECRET=<stripe-test-webhook-secret>
NOWPAYMENTS_ENABLED=false
NOWPAYMENTS_ENVIRONMENT=sandbox
NOWPAYMENTS_SANDBOX_API_URL=https://api-sandbox.nowpayments.io/v1
NOWPAYMENTS_SANDBOX_API_KEY=<sandbox-api-key>
NOWPAYMENTS_SANDBOX_IPN_SECRET=<sandbox-ipn-secret>
NOWPAYMENTS_SANDBOX_SETTLEMENT_CURRENCY=<exact-configured-outcome-currency>
NOWPAYMENTS_SANDBOX_IPN_CALLBACK_URL=https://<preview-host>/api/support/crypto/ipn
NOWPAYMENTS_SANDBOX_CASE=success
NOWPAYMENTS_SANDBOX_DATABASE_URL=postgresql://<user>:<password>@<separate-test-host>/<database>?sslmode=require
```

Do not overwrite an existing environment file or change hosting settings merely to read documentation. Astro/Vite loads mode-specific environment files; avoid assuming `.env.development.local` affects a production build. Restart development after variable changes and rebuild/redeploy through an authorized workflow when build-time settings change. The environment file contents on the documentation workstation were not inspected or copied into this suite.

## Optional test runner settings

`PLAYWRIGHT_MODULE_PATH`, `BROWSER_EXECUTABLE`, and `UI_AUDIO_TEST_URL` belong to `tests/uiSounds.browser.mjs`, not payment configuration. The sandbox E2E runner reads its explicit sandbox environment and test database, and does not need API/IPN secrets locally. See [Testing and validation](Testing-and-Validation).

Sources: [configuration](https://github.com/Haru3S/phoxy-web/blob/a9822a1/astro.config.mjs), [provider configuration and client](https://github.com/Haru3S/phoxy-web/blob/a9822a1/src/lib/support/nowPayments.ts), [database selection](https://github.com/Haru3S/phoxy-web/blob/a9822a1/src/lib/support/cryptoDatabase.ts), [visitor endpoint](https://github.com/Haru3S/phoxy-web/blob/a9822a1/src/pages/api/visitors.ts).
