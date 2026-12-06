# Fox Space platform reference index

This is a reference-first index, not an installed upstream skill collection. Read only
guidance relevant to the task. Paths below are authoritative at the recorded revisions;
the current core lock remains [`upstream.lock.json`](upstream.lock.json). Resolve its native
checkout through [`DEVELOPMENT.md`](DEVELOPMENT.md). A moving upstream page is not evidence
of compatibility with this pin.

## Provenance and licensing

| Source | Reviewed revision | Attribution, license and reuse |
| --- | --- | --- |
| [Discourse core](https://github.com/discourse/discourse/tree/b69b9c02e63f78d44c1598919081d0e6406abf4f) | `b69b9c02e63f78d44c1598919081d0e6406abf4f` | Discourse contributors; repository `LICENSE.txt` is GPL-2.0, subject to per-file notices. Link/read original guidance in the pinned checkout; no upstream instruction bodies are vendored here. |
| [Official Discourse theme skills](https://github.com/discourse/discourse-theme-skills/tree/45508d28431748d464871a83e3e6026af03992e2) | `45508d28431748d464871a83e3e6026af03992e2` | Copyright Civilized Discourse Construction Kit, Inc.; MIT, see that revision's `LICENSE`. Reference only; no discoverable copy, demonstration theme or component installed. |
| [Codex skill conventions](https://learn.chatgpt.com/docs/build-skills) | Live documentation; repository checks record the actual CLI version | OpenAI guidance on `.agents/skills`, YAML discovery metadata and progressive loading. No document body copied. Local discovery must be observed separately from structural validation. |

Fox Space skills and compatibility summaries are project-specific instructions written
for this repository. Referencing upstream material does not relicense that material.
If future work vendors upstream text/code, review its exact license and preserve required
notices before copying; do not infer permission from this reference-only implementation.

### Bundled visual asset provenance

Versions are locked in the root `package-lock.json`; `dev/build_visual.py` records
the exact package-relative source paths and transformations. These are required
runtime assets, distinct from ignored generated development captures and caches.

| Input | Locked version | Reuse and accompanying notice in shared component `assets/` |
| --- | --- | --- |
| `@fontsource-variable/space-grotesk` | 5.3.0 | Latin variable WOFF2; OFL-1.1, `fs-heading-LICENSE.txt` |
| `@fontsource-variable/inter` | 5.3.0 | Latin variable WOFF2; OFL-1.1, `fs-body-LICENSE.txt` |
| `@fontsource/adwaita-mono` | 5.3.0 | Latin regular WOFF2; OFL-1.1, `fs-mono-LICENSE.txt` |
| `@phosphor-icons/web` | 2.1.2 | Selected Regular paths assembled as native SVG sprite; MIT, `phosphor-LICENSE.txt` |
| `textmode.js` | 0.18.0 | ESM bundled as isolated browser global using locked esbuild 0.28.2; MIT, `fs-textmode-LICENSE.txt` |

Bundled notices retain upstream attribution. Fox Space's GPL-2.0 project license
does not replace these asset notices. No upstream discoverable skill or external
theme component is bundled.

## Choose relevant guidance

Core skill paths are relative to the pinned checkout. Core exposes `.skills/` through
its own `.agents/skills` symlink; do not install those into this application's skill tree.

| Task | Authoritative core source/guidance |
| --- | --- |
| Frontend components/lifecycle | `.skills/discourse-frontend-conventions/SKILL.md`; `frontend/discourse/app/lib/api.js`; `frontend/discourse/app/app.js` (module broker) |
| CSS, semantics, responsive/accessibility review | `.skills/discourse-writing-html-css/SKILL.md` and its relevant linked references; native component styles and variables |
| Native settings/server changes | `.skills/discourse-site-settings/SKILL.md`; `config/site_settings.yml`; relevant model/service/ACL source |
| Native JS regression tests | `.skills/discourse-writing-js-tests/SKILL.md`; `docs/developer-guides/docs/05-themes-components/15-e2e-testing.md`; `frontend/discourse/testem.js` |
| Ruby/service regression tests | `.skills/discourse-writing-rspec-tests/SKILL.md`; affected core specs |
| Outlets, wrappers, transformers | `frontend/discourse/app/lib/plugin-api.gjs`; actual templates/components using the outlet; do not infer support from an outlet name alone |
| Homepage/category presentation | `frontend/discourse/app/templates/application.gjs`; `frontend/discourse/app/components/discovery/layout.gjs`; `app/models/category_page_style.rb`; `app/models/mobile_category_page_style.rb` |
| Palette import, native theme/preference ownership | `app/models/remote_theme.rb`; `app/models/color_scheme.rb`; `frontend/discourse/app/lib/theme-selector.js`; `frontend/discourse/app/controllers/preferences/interface.js` |
| Experimental Blocks | `frontend/discourse/app/blocks/index.ts`; `frontend/discourse/app/lib/registry/block-outlets.ts`; `frontend/discourse/app/initializers/freeze-block-registry.ts`; public APIs in `lib/plugin-api.gjs` |

External MIT guidance at its recorded revision:

- `.claude/skills/discourse-theme-authoring/SKILL.md`: selected authoring guidance and its
  sibling `css-variables.md`, `icons.md`, `transformers.md` references.
- `.claude/skills/discourse-block-authoring/SKILL.md`: selected public API, schema and
  lifecycle guidance, subject to the compatibility differences below.

These are source paths in the external repository, not locally discoverable skills.
Use revision-qualified GitHub URLs by appending `/blob/<revision>/<path>` to its repository
URL, or inspect a separately authorized checkout. Do not fetch/install merely to route a task.

## Compatibility and maintenance

The [theming pin notes](../.agents/skills/fox-space-theming/references/pinned-platform.md)
record the missing render-modifier module, outlet distinctions, theme ownership and
experimental Blocks differences. Do not run an upstream new-project scaffolding procedure
against existing Fox Space theme directories: it can create nested Git and install packages.
Do not automatically update the core or external revision to match current documentation.

When the core pin changes, compare affected exports, outlets, preferences, imports and
upstream instructions; update this index and the narrow compatibility notes together.
Validate actual startup/navigation plus affected behavior and state preservation.
When official guidance changes, review its SHA, license, referenced resources and command
effects before adopting it. When an owner architecture decision changes, update the single
design/development source and only affected skill routing. Keep proposals distinct from
approved behavior; an incident report alone must not become a permanent universal rule.
