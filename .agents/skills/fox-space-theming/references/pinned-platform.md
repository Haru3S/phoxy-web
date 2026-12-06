# Pinned platform compatibility

Use the current [lock](../../../../fox-space/upstream.lock.json) and
[provenance/source index](../../../../fox-space/PLATFORM-REFERENCES.md).
The findings below were checked against core `b69b9c02e63f78d44c1598919081d0e6406abf4f`
and official external guidance `45508d28431748d464871a83e3e6026af03992e2` during the
1.4.1 platform review. They are compatibility constraints, not authorization for new work.

| Concern | Verified source and Fox Space consequence |
| --- | --- |
| Runtime imports | Core `frontend/discourse/app/app.js` module broker and individual modifier modules: `@ember/render-modifiers` root is unavailable to theme runtime imports at this pin. Use the supported default exports from `@ember/render-modifiers/modifiers/did-insert`, `did-update`, `will-destroy` as needed. Theme compilation does not prove module availability. Keep real native boot coverage. |
| Initialization | `lib/api.js` exposes `apiInitializer`; `lib/plugin-api.gjs` owns supported extensions. Establish preference defaults before dependent consumers, tolerate missing/malformed stored choices and isolate renderer failures. Follow existing component tests rather than inventing a second preference store. |
| Outlets | `lib/plugin-api.gjs` implements `renderInOutlet`; wrapper outlets require supported before/after positioning. `components/discovery/layout.gjs` has the `discovery-list-area` wrapper and `discovery-list-container-top` child; `templates/application.gjs` owns header/hero/main context. Inspect the exact callsite and route context. A similarly named Blocks region is not a plugin outlet. |
| Icons | Official theme-authoring `icons.md` plus pinned core icon implementation: use supported sprite registration/rendering and the existing Fox Space Phosphor assets. An npm package or an arbitrary icon name is not proof the sprite exists at runtime. |
| Theme/palette ownership | `app/models/remote_theme.rb` imports schemes; automatic initial light/dark selection is not the same as the owner-approved OLED Tangerine default. `lib/theme-selector.js` and preferences/interface own native member selection/cookies. Preserve the existing nine-theme architecture until a separately authorized migration. |
| Themeable settings | Core `config/site_settings.yml` marks the reviewed `search_experience` and `enable_welcome_banner` settings themeable; components do not own such settings. Verify current setting definitions before choosing a native setting over an extension. |
| Blocks status/lifecycle | Core `blocks/index.ts` marks the API experimental; `initializers/freeze-block-registry.ts` freezes registration. Public `api.registerBlock`, `api.registerBlockOutlet` and `api.renderBlocks` must follow lifecycle/schema constraints and a single layout owner. Do not import registry internals. |
| Blocks guidance discrepancy | External block-authoring guidance restricts custom outlet registration to plugins; pinned core `lib/blocks/-internals/registry/helpers.ts` explicitly supports a theme namespace. Source establishes availability, not approval or stability. Use public APIs for any separately approved investigation and recheck the pin; no Blocks trial is part of routine styling. |
| Core Blocks regions | `lib/registry/block-outlets.ts`: `hero-blocks`, `homepage-blocks`, `main-outlet-blocks`, `sidebar-blocks`, `sidebar-discovery`. Availability alone does not justify replacing native discussion/navigation or changing homepage configuration. |

Paths beginning `lib/`, `components/`, `templates/`, `blocks/` or `initializers/` above are
relative to `frontend/discourse/app/`; server/config paths are core-root relative.
External guidance is MIT (Civilized Discourse Construction Kit, Inc.); core is GPL-2.0
with per-file notices. These are original local summaries and source pointers, not copied
upstream procedures. Attribution and exact revision links are centralized in the index.

For Textmode artwork, retain the [visual contract](../../../../fox-space/VISUAL-FOUNDATION.md):
lazy creation, bounded resources, native route context, a dedicated renderer-owned empty
host, cleanup, reduced/static/off behavior and a usable fallback on initialization/context
failure. Do not let optional artwork prevent the native application from starting.
Recheck these deltas and focused browser tests whenever the core pin or integration changes.
