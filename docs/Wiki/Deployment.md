# Deployment

The repository targets Vercel through `@astrojs/vercel`. Its configuration enables adapter web analytics and the Tailwind Vite plugin. No GitHub Actions workflows, Dockerfile, infrastructure-as-code configuration, tracked `vercel.json`, automatic migration runner, or deployment script is present at this baseline. Remote deployment settings cannot be reconstructed from the adapter declaration alone.

## Local build and generated output

`npm run build` invokes `astro build`. The documentation validation produced static output and server bundles, including `.vercel/output/static` and a generated function. `/`, `/links`, `/404.html`, and `/api/visitors` were prerendered. `/support` and support APIs remain request-time routes. `.vercel/`, `dist/`, and generated types are ignored and are not deliverables to commit for this initiative.

The local runtime was Node.js 26.7.0. The adapter warned that Vercel Serverless Functions did not support that version and selected Node.js 24. This is the observed local build result, not a verified statement about the project's remote runtime settings. Use a supported Node version and inspect the generated runtime before an authorized deployment.

## Requirements before an authorized deployment

1. Confirm target environment and provider mode. Keep crypto's enable switch disabled while schema and callbacks are incomplete.
2. Validate build/type checks and isolated tests; inspect source and generated route behavior.
3. Supply server variables for each needed service. Distinguish build-time visitor-token use from request-time payment/database secrets.
4. Verify the existing contribution ledger and crypto settlement columns in the intended database. The ledger bootstrap migration is missing. Apply tracked SQL only with separate authorization and after inspecting target state.
5. Configure Stripe's matching signed webhook and NOWPayments' canonical HTTPS IPN callback as applicable. Provider callbacks must reach their handlers; hosting protection must not block them before signature verification.
6. Validate Preview behavior with isolated databases and test/sandbox provider settings before activating live payments. Confirm real callbacks, idempotency, settlement policy, and response times.

These are operational prerequisites, not actions performed by this documentation change. No remote settings, schema, or deployment were modified.

## Environment isolation

NOWPayments refuses sandbox mode when `VERCEL_ENV=production`. In sandbox it selects sandbox-prefixed settings and a separate database; production mode uses `PHXFDB_DATABASE_URL`. The board and Stripe always use the core URL, so Preview must explicitly select an isolated core database if it should display or write test contributions. A missing production URL reduces the sandbox client's ability to detect accidental reuse; review actual database ownership and privileges.

Migration 002 is required by current crypto queries. Existing null expected settlement values are not automatically backfilled. Do not enable current crypto code against an unmigrated database. Creation uncertainty and legacy orders require an operator procedure; there is no background reconciliation worker.

## Recovery and observability limits

Build rollback through hosting would not undo database migrations, external payments, or ledger inserts. This repository defines no complete backup/restore or rollback runbook. Logs exist in payment handlers and adapter output; no dedicated monitoring configuration or alerting workflow is tracked. Test failures, provider dashboards, database state, and hosting logs must be interpreted together during authorized operations, with sensitive data redacted.

`npm run preview` is declared, but it was not tested as a Vercel emulation path. Successful local build alone does not verify provider callbacks, hosting HTTP headers/status, deployment protection, or production availability.

Sources: [Astro configuration](https://github.com/Haru3S/phoxy-web/blob/a9822a1/astro.config.mjs), [package scripts](https://github.com/Haru3S/phoxy-web/blob/a9822a1/package.json), [crypto database selection](https://github.com/Haru3S/phoxy-web/blob/a9822a1/src/lib/support/cryptoDatabase.ts), [migrations](https://github.com/Haru3S/phoxy-web/tree/a9822a1/migrations).

Related: [Testing and validation](Testing-and-Validation), [Configuration](Configuration), [Troubleshooting](Troubleshooting).
