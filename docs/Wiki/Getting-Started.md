# Getting started

Use a local checkout, Node.js `>=22.12.0`, and npm. Install the graph recorded by the lockfile from the repository root:

```sh
npm ci
```

On Windows, substitute `npm.cmd` when PowerShell's execution policy blocks `npm.ps1`; changing the execution policy is unnecessary. The VS Code workspace recommends the Astro extension. Local checks for this baseline used Node.js 26.7.0 and npm 12.0.2. The Vercel adapter selected Node.js 24 for the generated function and warned that local Node.js 26 is unsupported there; align local and hosting versions for deployment work.

## Start and manage development

The repository's agent instructions require background mode:

```sh
npm run dev -- --background
npm run dev -- status
npm run dev -- logs
npm run dev -- stop
```

These invoke `astro dev --background`, `astro dev status`, `astro dev logs`, and `astro dev stop`. Read the URL reported by the server; the default port is 4321. Do not start a second server without checking status. Stop the server when its use is complete. The checked-in editor launch configuration uses foreground `astro dev`; agents should use the commands above instead.

## Configure only the services needed

The index, legacy `/fs` placeholder, portfolio, and links page use repository data and assets. Active website setup does not require Discourse services; do not start the retired Fox Space runtime for desktop setup. They do not need payment credentials. The support page can render without a database, showing its unavailable-board state; actual payment operations require the corresponding server configuration. See [Configuration](Configuration) for all variable names and safe placeholders.

Environment files are ignored, but never assume an existing local file is a disposable test configuration. Do not copy production credentials into a browser bundle, test fixture, Wiki page, or command transcript. Keep crypto disabled until a separate sandbox setup has been validated.

## Validate the checkout

```sh
npm run check
node --test tests/cryptoBackend.test.mjs tests/cryptoFrontend.test.mjs tests/uiSounds.test.mjs
npm run build
git diff --check
```

The isolated tests use synthetic credentials and disposable local PostgreSQL. Do not replace the explicit list with an indiscriminate run of every `.mjs` file: the sandbox runner performs remote operations. The build prerenders the visitor badge and may query Vercel when its token is present; see [Testing and validation](Testing-and-Validation) for a build with service secrets suppressed.

`npm run preview` exists, but it is not a verified Vercel runtime emulator. Use adapter-supported tooling for deployment validation. No dev server or browser was needed for this documentation-only change.

Sources: [manifest](https://github.com/Haru3S/phoxy-web/blob/a9822a1/package.json), [agent instructions](https://github.com/Haru3S/phoxy-web/blob/a9822a1/AGENTS.md), [editor launch configuration](https://github.com/Haru3S/phoxy-web/blob/a9822a1/.vscode/launch.json).

Related: [Development workflow](Development-Workflow), [Troubleshooting](Troubleshooting).
