---
name: fox-space-theming
description: Create, refine or investigate Fox Space Discourse themes, semantic colors, native interface styling, typography/icons, density/motion, ambient artwork, or scoped homepage/category composition. Not Astro styling, standalone visual mockups, or another project's design system.
---

# Fox Space theming

1. Read the relevant [visual contract](../../../fox-space/VISUAL-FOUNDATION.md) and
   [pinned-platform notes](references/pinned-platform.md). Inspect the actual native
   surface and its setting, variable, transformer or outlet before choosing an extension.
2. Prefer native settings and focused CSS, then selective transformers/outlets. Keep
   navigation, discussions, search, composer, profiles and administration native.
   Structural customization needs a concrete benefit, primarily in homepage/category
   presentation. Do not build a parallel imitation of Discourse.
3. Consult only relevant upstream procedures from the
   [reference index](../../../fox-space/PLATFORM-REFERENCES.md). Check APIs/imports against
   the lock revision. Do not scaffold over existing themes, initialize nested Git, install
   components, or run an external skill's commands merely because its guide suggests them.
4. Preserve modular editorial composition: deliberate space, thin structural dividers,
   meaningful layered controls and text-first lists. Maintain the nine palette identities,
   OLED Tangerine default, semantic color separation, local Space Grotesk/Inter/Adwaita,
   Phosphor icons, square geometry/avatars and readable text independent of density.
   Interface accents do not define member recognition colors. Do not invent PSS tiers,
   arbitrary ordinary-member username colors, role/PSS precedence or a permanent logo.
5. Keep density, text scaling, motion and artwork choices independent. Respect OS reduced
   motion. Use lazy bounded artwork in intentional regions with static/off/failure paths,
   native route context and teardown. Ember owns its rendered DOM; a renderer owns only
   its dedicated empty host.
6. Treat Blocks as experimental at the reviewed pin. Consult its public APIs, lifecycle,
   schema and single-layout rules only when an approved task actually needs it. A palette
   migration, new homepage/category configuration or Blocks trial is a separate decision,
   not implied by a styling request.
7. Qualify the changed native surface outside safe mode with
   [fox-space-qualification](../fox-space-qualification/SKILL.md). Baking and lint do not
   prove browser import resolution. Preserve existing theme/member state during any
   authorized import; do not replace all themes to repair one component.
