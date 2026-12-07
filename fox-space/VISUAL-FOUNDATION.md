# Fox Space visual foundation — 1.4.1

Accepted for local milestone finalization on 2026-12-06. See the
[milestone ledger](MILESTONES.md) and [qualification record](QUALIFICATION-1.4.1.md)
for completed checks and outstanding release requirements.

The visual system extends the pinned Discourse runtime; it does not replace its routes,
data models, composer, or native preferences. The reference images guide composition,
not category creation, permanent branding, or fabricated community content.

Fox Space is a native Discourse application. Refine and style existing native components
first. Structural extensions must provide a specific functional or compositional benefit;
homepage and category presentation are the primary candidates. Do not reconstruct ordinary
navigation, discussion, search, composer, profile or administration interfaces merely to
make them look different. The visual foundation remains in place during runtime repairs.

## Architecture

Nine thin themes in `themes/` each supply a native color scheme and semantic CSS tokens.
The `fox-space` directory is OLED Tangerine, the default. All attach the single
`fox-space-component` component. Each theme uses the same scheme for its light and dark
preference slots, so the operating system cannot replace the selected visual identity.
Members select themes using Discourse's native Interface preferences. Native fallback
is the default theme. Existing user selections are not overwritten.

Shared component responsibilities are fonts, native component styling, geometry,
spacing, interaction states, the visual preference controls, icon replacements, and
representative ambient scenes. No backend plugin or upstream core modification is needed.
The existing foundation plugin is unchanged.

`dev/build_visual.py` regenerates palettes and copies licensed fonts from the website's
installed packages. It bundles the installed Textmode.js ESM build with the existing
esbuild into an isolated `FoxSpaceTextmode` browser global, avoiding AMD loader conflicts.
No dependency upgrade, external font service, or remote artwork fetch is introduced.
Asset licenses accompany the files. Do not edit generated palette files by hand.

## Tokens and color

`--fs-bg`, `surface`, `raised`, and `floating` express containment. `fg`, `secondary`,
`muted`, and `disabled` express foreground roles. `separator`, `boundary`, and `strong`
distinguish structural rules from required interactive boundaries. `accent`, `accent-ink`,
`accent-secondary`, `link`, `hover`, `pressed`, `selected`, and `focus` express interaction.
`success`, `info`, `warning`, and `error` are semantic states. `code-bg` and `code-fg`
are reading surfaces; `art-bg` is independent of interface accents.

The nine base palettes retain every supplied base/surface/raised/foreground/accent value.
Supporting neutral text is #B8B8B8 for dark schemes and #504B43 for light schemes;
interactive boundaries use #858585 and #686258 respectively. Link colors on Obsidian,
Volcanic, Sandstone, Limestone and Terracotta are adjusted to #D4B2FF, #FFAC94, #684025,
#44552F and #873321 so small links work on raised surfaces as well as the page background.
Accent button ink is black or white according to measured luminance, including black
on Tangerine. These adjustments do not finalize branding.

Light semantic text uses success #1E5023, information #154D78, warning #624000 and error
#8A1420 to retain AA text contrast on the deeper earthy raised surfaces.

Category colors remain native category data. Ordinary usernames use neutral foreground.
No supporter tiers, recognition colors, role/PSS precedence, or user-defined username
colors are implemented. Future recognition must use dedicated semantics, not `--fs-accent`.

## Typography, spacing and geometry

Locally hosted Space Grotesk Variable supplies headings and interface identity; Inter
Variable supplies reading content; Adwaita Mono supplies code and selected metadata.
Bundled fonts cover Latin; Unicode beyond those subsets uses browser fallbacks. Font
loading uses swap. Reading text stays 1rem, independent of density. Display scale uses
responsive `clamp()`; reading content wraps rather than relying on fixed row heights.

Spacing tokens use 4, 8, 12, 16, 24, 32, 48, 64 and 96 pixels. Density presets set panel,
navigation, topic-row and reply spacing to the supplied specimen proportions. Topic
rows may grow. Controls retain minimum target sizes. Native avatars and designed controls
are rectangular; content imagery, emoji and icon paths are not reshaped. Dividers are
one pixel; visible keyboard focus is two pixels with offset. Selection also has border
and weight cues. Shadows are limited to floating surfaces.

## Preferences and artwork

Density, motion and ambient artwork are independent, browser-local preferences under
`fox-space.visual.v1`, shared across themes and tabs on this origin. They are not account
synced. Storage errors retain session choices; invalid saved values fall back safely.
The head script restores valid choices early. Native theme persistence remains separate.
Standard uses brief color/opacity transitions; reduced motion suppresses nonessential
CSS motion and draws a static ambient scene. Operating-system reduced motion always wins.

The native header-icons API opens labeled native selects in an appearance modal. It does
not replace native Interface preferences or imply account synchronization. Controls are
English-localized via theme translation keys. Inactive header icon controls have transparent
surfaces and borders, with neutral hover/pressed/selected states and visible square focus.

Artwork is embedded once in the `discovery-list-controls-above` editorial heading, restricted
to `/`, `/categories` and `/c/…`. Ordinary topic routes and global latest/new lists have no
scene. The sunset is explicitly labelled **Temporary sunset placeholder**. It is not
permanent category art or the separately deferred 3D/shader experiment. Rendering is capped
at 960×240, pixel density 1 and 12fps. Visibility and intersection stop animation; reduced
motion draws time-zero. ResizeObserver maintains container sizing. Component/element
teardown releases renderer and observers. Disabled artwork allocates no renderer initially;
turning it off pauses existing rendering. Context/setup failures retain static text art.
Canvas and cell backgrounds use the selected theme's `--fs-bg`; the existing temporary
sunset colors and renderer are retained. Initialization does not prove paint: the static
fallback stays visible until the default framebuffer contains foreground pixels, sampled
once after setup/resize rather than during normal steady rendering. Sampling restores GL
state. Unpainted initialization expires after eight seconds; context/setup failures and
unverified frames retain the static fallback. Resize clears paint status before redrawing.
Hidden regions are paused without resizing to an invalid tiny grid. The component owns
its media-query lifetime and checks effective reduced motion at each frame boundary as
well as on preference/media events; animation cannot depend solely on event delivery.
The Textmode 0.18.0 `setup()` promise only registers its callback; readiness is deferred
until that callback completes. Teardown cancels observers, listeners, timers and animation
frame callbacks as well as destroying the renderer. The interface remains usable without it.
The canvas is created inside its dedicated host and supplied through Textmode's supported
`canvas` option, so even a failed constructor cannot leave an orphan canvas on the page.
Header targets include their padding/borders within 44px minimum dimensions; the wordmark
scales within mobile widths so controls remain available at 320 CSS pixels.

Native mobile category containers own one bottom divider each, with zero inter-row margins
and density-scaled padding. Nested layout tables/rows and category footers do not add
structural dividers. Empty native subcategory placeholders take no space; actual hierarchy,
descriptions, links, statistics and permissions remain native.

## Supported extensions

Phosphor Regular paths come from the installed web package's selection data and are
packaged as the supported `icons-sprite` theme asset. `api.replaceIcon` maps representative
header/navigation/action icons; unmapped native icons intentionally remain native.
No native control is replaced to change its icon. Additional mappings and selected Fill
variants require later qualification, not fragile DOM patching.

## Development and qualification

From the authoritative repository, with installed website dependencies:

```powershell
python -B fox-space/dev/build_visual.py
python -B fox-space/tests/foundation_test.py
python -B fox-space/tests/visual_test.py
node --test fox-space/tests/preferences.test.mjs
node --test fox-space/tests/artwork.test.mjs
```

In the established Linux/WSL runtime, after reviewing the local changes:

```sh
bash fox-space/dev/lint_visual.sh
docker exec --user discourse fox-space-dev-forum-1 bin/rails runner /fs-dev/visual.rb
docker exec --user discourse fox-space-dev-forum-1 bin/rails runner /fs-dev/verify_visual.rb
python3 -B fox-space/dev/visual_browser.py
docker exec --user discourse fox-space-dev-forum-1 bin/rails runner /fs-dev/verify.rb
python3 -B fox-space/dev/runtime_smoke.py --persisted
```

The visual runner requires established fixtures and development restrictions, reuses
their stable theme/component IDs and administrator ID, imports nine selectable themes,
and checks identity and content counts. It changes the untouched default site title to
Fox Space, but leaves descriptions, categories, registration, legal content and account
preferences alone. Repeated imports update existing names/IDs. The original qualifier
also resolves its theme by stable fixture ID after the display name changes.

The lint helper uses a disposable ignored upstream theme copy; authored source alone is
linted, excluding third-party asset code. It copies formatting fixes back. Astro excludes
the separately compiled vendored theme asset directory from website diagnostics.

Browser execution is required: compilation, lint and HTTP success cannot detect runtime
module-resolution errors. The theme acceptance test boots the component through Discourse's
real module broker, then exercises native lists, categories, discussions, preferences and
artwork lifecycle. `visual_browser.py` resolves the component ID from private fixture state
and runs the pinned upstream `bin/qunit`/Testem runner. Its fixtures are browser-local mocks;
tests do not write to the forum's content database. A missing browser or missing system
libraries is a failed/blocked check, never a pass.

Use runtime-exported modifier modules:
`@ember/render-modifiers/modifiers/did-insert` and
`@ember/render-modifiers/modifiers/will-destroy`, each with a default import. The package
root `@ember/render-modifiers` is not exposed by this pinned Discourse module broker.
The canvas has an empty host owned by the renderer; the static fallback remains owned by
Ember. Never replace children containing framework-rendered content with a canvas.

Qualification is incomplete until the real interface is inspected at 1920×1080, smaller
desktop and mobile sizes, with zoom/reflow, keyboard-only interaction, all themes/densities,
motion/artwork permutations, menus, dialogs, search, composer, profiles, preferences and
moderation surfaces. Contrast tests validate token pairs, not complete WCAG conformance.
Screenshots and manual results must be real; see the local implementation report for
the checks actually performed and environment blockers.

The owner-approved category introduction and native visual refinement are recorded in
[Community configuration and appearance](COMMUNITY-CONFIGURATION.md). Further homepage
composition, legal material, registration/age rules, PSS and recognition, social/profile
systems and production infrastructure remain separately owner-directed.
