# Technology stack

The manifest requires Node.js `>=22.12.0` and uses ECMAScript modules (`"type": "module"`). The checked-in npm lockfile records exact resolved versions. The values below are declared dependency ranges, not a recommendation to upgrade.

| Package | Manifest range | Role |
| --- | --- | --- |
| `astro` | `^7.3.5` | File routing, templates, build, server endpoints |
| `@astrojs/vercel` | `^11.0.11` | Vercel adapter, configured web analytics injection |
| `tailwindcss`, `@tailwindcss/vite` | `^4.3.3` | Tailwind v4 through Vite; CSS import in global styles |
| `stripe` | `^23.0.0` | Server Checkout and webhook SDK |
| `@neondatabase/serverless` | `^1.2.0` | PostgreSQL access over Neon HTTP |
| `@vercel/analytics` | `^2.0.1` | Installed analytics integration; direct layout import is unused |
| `textmode.js` | `^0.18.0` | Procedural text rendering on links, support, and VotV visuals |
| `qrcode-generator` | `^2.0.4` | Locally generated crypto payment QR SVG |
| `@phosphor-icons/web` | `^2.1.2` | Regular icon font/styles |
| Fontsource packages | `^5.3.0` | Inter Variable, Space Grotesk Variable, Adwaita Mono |

The development dependencies are TypeScript `^6.0.3`, `@astrojs/check` `^0.9.10`, `@types/node` `^24.19.1`, esbuild `^0.28.2`, and PGlite `^0.5.8`. esbuild bundles actual source into isolated test harnesses; PGlite provides disposable embedded PostgreSQL for crypto SQL tests.

## Configuration conventions

`tsconfig.json` extends `astro/tsconfigs/strict`, forces module detection, includes generated Astro types, and excludes `dist/`. `astro.config.mjs` registers the Tailwind Vite plugin and Vercel adapter with `webAnalytics.enabled = true`. It does not define content collections, framework integrations, i18n, an environment schema, or an explicit `site` URL.

Most presentation is custom CSS rather than utility-heavy templates. Browser interactions use native TypeScript and DOM APIs. Playwright is referenced only by the optional audio browser runner and is not an installed project dependency.

Sources: [package manifest](https://github.com/Haru3S/phoxy-web/blob/a9822a1/package.json), [lockfile](https://github.com/Haru3S/phoxy-web/blob/a9822a1/package-lock.json), [TypeScript configuration](https://github.com/Haru3S/phoxy-web/blob/a9822a1/tsconfig.json), [Astro configuration](https://github.com/Haru3S/phoxy-web/blob/a9822a1/astro.config.mjs).

Related: [Getting started](Getting-Started), [Design system](Design-System), [Testing and validation](Testing-and-Validation).
