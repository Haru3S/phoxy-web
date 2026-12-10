# Testing and validation

Run validation from the repository root after `npm ci`. The manifest provides `check`, `dev`, `build`, `preview`, and `astro`; there is no `test`, lint, formatter, or documentation-check script. The explicit isolated test command is:

```sh
npm run check
node --test tests/cryptoBackend.test.mjs tests/cryptoFrontend.test.mjs tests/uiSounds.test.mjs
git diff --check
```

Use `npm.cmd` on Windows if PowerShell blocks the npm script shim. The test suite bundles actual source with esbuild and uses synthetic boundaries; it does not load environment files or call Neon, Stripe, or NOWPayments.

## Test coverage

| File under `tests/` | Scope |
| --- | --- |
| `cryptoBackend.test.mjs` | 26 tests: strict validation, seven mappings, provider parsing, signatures/canonicalization, routes, deadlines, SQL promotion/rollback/idempotency, configuration and sandbox isolation |
| `cryptoFrontend.test.mjs` | 9 tests: real controller in a small DOM/VM harness, amounts/names/assets, QR payloads, one-request guard, same-tab recovery, errors and sandbox warning |
| `uiSounds.test.mjs` | 8 tests: shared event/audio harness, native labels, repeated activation, capture timing, disabled/touch/exclusions, preload |
| `uiSounds.browser.mjs` | Optional standalone Playwright/real-media regression; payment creation response intercepted |
| `nowPaymentsSandbox.e2e.mjs` | Explicit opt-in real Preview/provider/database lifecycle test; remote operations |

Backend tests apply both SQL migrations to disposable local PGlite after creating a test ledger. This checks SQL logic but does not prove Neon HTTP transport, deployed permissions, live schema, actual provider signatures, or account configuration. Browser harnesses do not establish full browser accessibility, layout, or media behavior.

No dedicated isolated suites cover Stripe routes, the visitor badge, full navigation, all procedural visuals, or production deployment. Do not infer those are verified by the crypto tests.

## Build without service credentials

The visitor endpoint runs at build time. A normal `npm run build` may make a Vercel analytics request when a local token is configured. For documentation validation, the following PowerShell command invokes the same Astro build with service secrets suppressed in the child process, preserving existing environment files:

```powershell
@'
const {spawnSync}=require('child_process');
const result=spawnSync(process.execPath,['node_modules/astro/bin/astro.mjs','build'],{
  stdio:'inherit',
  env:{...process.env,VISITORS_SECRET_KEY:'',STRIPE_SECRET_KEY:'',
    STRIPE_WEBHOOK_SECRET:'',PHXFDB_DATABASE_URL:'',
    NOWPAYMENTS_ENABLED:'false',NOWPAYMENTS_SANDBOX_DATABASE_URL:''}
});
process.exitCode=result.status ?? 1;
'@ | node
```

An unavailable visitor badge is expected in this build. This checks bundling/prerendering and adapter output, not remote payment or analytics availability.

## Optional runners

The audio browser runner requires a separately available Playwright module and Chromium/Edge; Playwright is not in the lockfile. `PLAYWRIGHT_MODULE_PATH` can select an existing module, `BROWSER_EXECUTABLE` an installed browser, and `UI_AUDIO_TEST_URL` defaults to `http://localhost:4321/support`. Start any development server in required background mode, use an isolated/no-secret environment, and stop it afterward. Run `node tests/uiSounds.browser.mjs` only after those prerequisites. It intercepts crypto creation, but loading `/support` still performs its configured server-side board read. Do not assume all network activity is intercepted.

The sandbox runner submits one $25 anonymous LTC creation to a real Preview route, then polls its isolated database for up to three minutes. It creates provider/test records and does not clean them up. It requires sandbox mode enabled, a reachable configured callback, approved migrations, separate database, and case `success`, `failed`, or `partially_paid`; `common` is not automated by the runner. Its invocation is:

```sh
node --env-file=.env.sandbox.local tests/nowPaymentsSandbox.e2e.mjs
```

This is a procedure for a separately authorized operational test. It was not executed during this initiative. Do not use production credentials, send funds, manufacture replacement IPNs, or automatically repeat uncertain creation. See [Support payments](Support-Payments).

## Documentation baseline results

On December 3, 2026, `npm ci --no-audit --no-fund` installed 364 packages without changing the lockfile. `astro check` passed across 88 files: zero errors, zero warnings, three hints. Those existing hints concern unused `pointerLastY`, unused `Analytics`, and deprecated `document.execCommand`.

All 43 isolated tests passed. The first sandboxed attempt failed during esbuild resolution because access to a parent directory was denied; an approved rerun with normal filesystem access passed. The build above passed and warned about local Node.js 26 versus generated Vercel Node.js 24.

Wiki navigation, sidebar coverage, repository references, examples, secret patterns, and whitespace were checked before commit; the detailed local report is under ignored `docs/reports/`. Remote services, database catalogs, browser playback, and hosting behavior were not reverified.

Sources: [tests](https://github.com/Haru3S/phoxy-web/tree/a9822a1/tests), [manifest](https://github.com/Haru3S/phoxy-web/blob/a9822a1/package.json), [historical audio measurements](https://github.com/Haru3S/phoxy-web/blob/a9822a1/docs/ui-audio.md).

Related: [Getting started](Getting-Started), [Wiki maintenance](Wiki-Maintenance), [Troubleshooting](Troubleshooting).

## Animation and interaction references

See [Textmode and character animations](Textmode-Animations) for renderer ownership, lifecycle differences, resource limits, and validation. See [Design system](Design-System) for audio preferences.

Run `node --test tests/presentation.test.mjs` for isolated native-navigation eligibility/recovery and asset loading/decode/error/cleanup checks. It also verifies gallery dimension hooks, inactive icon treatment, and index-only audio settings. Browser checks remain necessary for fade smoothness, actual history painting, lazy-image loading, keyboard/touch interaction and output-device audio.

Foxtrot adds `node --test tests/foxtrot.test.mjs` for continuous scene lifecycle, precision/complexity bounds, S3 parameterizations, quality budgets and controller cleanup/preferences. `tests/siteStructure.test.mjs` checks its built semantic links and the Vercel 301 redirect. Run a build before built-markup tests. `node tests/foxtrot.browser.mjs` is an opt-in loopback-only Edge/CDP runner against the background development server (default `http://127.0.0.1:4322/`). It captures all five scene families, higher zooms, transitions, desktop/mobile/DPR variants and fallbacks in ignored `docs/reports/foxtrot/`. It checks pause, reduced motion, visibility, loss/restoration and bounded framebuffers. It uses software WebGL by default; this is not hardware performance or cross-browser certification. See [the rendering reference](https://github.com/Haru3S/phoxy-web/blob/main/docs/foxtrot.md).
