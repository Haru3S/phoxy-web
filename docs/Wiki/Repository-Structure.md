# Repository structure

```text
phoxy-web/
|-- .github/              Branding assets, Wiki workflow, and sync publisher
|-- .vscode/             Editor settings and launch configuration
|-- docs/
|   |-- Wiki/            Markdown pages staged for GitHub Wiki publication
|   |-- reports/         Ignored local completion reports, created as needed
|   |-- nowpayments-backend.md
|   `-- ui-audio.md
|-- migrations/          Two manual SQL migrations for crypto pending orders
|-- public/
|   |-- assets/          Artwork, hero layers, portraits, animation, debug asset
|   |-- audio/           UI cues, Scout lines, and 404 music
|   `-- favicon.*
|-- src/
|   |-- components/      Feature folders and shared navigation/UI
|   |-- data/            Portfolio data and supporter types
|   |-- layouts/         Shared HTML document shell
|   |-- lib/support/     Server payment/database code and shared pure validation
|   |-- pages/           Six Astro pages and five API source files
|   |-- scripts/         Browser controllers and procedural rendering
|   |-- styles/          Global, page, and feature CSS
|   `-- env.d.ts         Phosphor style-module declaration
|-- tests/               Five isolated app suites, Wiki tests, two opt-in runners
|-- AGENTS.md            Agent development instructions and Astro guide links
|-- CLAUDE.md            Matching development instructions
|-- astro.config.mjs     Tailwind Vite plugin and Vercel adapter
|-- package.json         Scripts, engine requirement, dependency ranges
|-- package-lock.json    Locked npm dependency graph
|-- tsconfig.json        Astro strict TypeScript configuration
`-- README.md            Repository introduction and documentation entry point
```

`node_modules/`, `.astro/`, `dist/`, and `.vercel/` are generated or installed and ignored. Environment files matching `.env*` are ignored. Do not copy any of those into the Wiki.

## Finding an implementation

Start at a file in `src/pages/`, follow its component imports, then follow those components' script/style/data imports. Payment routes additionally lead into `src/lib/support/`. Work reel logic is embedded in `src/components/work/Work.astro`, so it does not appear as a separate controller in `src/scripts/`.

Not every source file is active. `src/data/support.ts` contains placeholder support metadata and is consumed by `SupportCard.astro`, but current pages use `SupportHome.astro` directly. Older styles exist alongside the currently imported feature styles; trace imports before assuming a similarly named file controls a feature.

See [Components](Components), [Data management](Data-Management), and [Development workflow](Development-Workflow).

Source: [baseline repository tree](https://github.com/Haru3S/phoxy-web/tree/a9822a1).
