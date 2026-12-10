# Textmode and character animations

This reference covers the site's procedural character renderers and related text interfaces. It records source ownership, runtime behavior, and maintenance requirements. Visual tuning, implementation-cycle history, and owner review notes belong in ignored `docs/reports/`.

## Renderer inventory

Paths below are relative to `src/`.

| Surface | Implementation | Rendering and interaction |
| --- | --- | --- |
| Index (`/`) | `scripts/indexField.ts`, `indexLandscape.ts`, `indexEnvironment.ts`, `indexAtmosphere.ts` | Instanced WebGL2 grass on seeded Perlin terrain, converted through Textmode.js/UrsaFont; shared wind, particles and bounded HTML navigation motion |
| Foxtrot (`/foxtrot`) | `scripts/foxtrot.ts`, `scripts/foxtrot/` | GPU fractal families and four-dimensional projections, Textmode/UrsaFont conversion, Gaussian raster, persistence, diffusion and bloom; semantic HTML links |
| Links (`/links`) | `components/links/LinkVisual.astro`, `scripts/linkVisual.ts` | `textmode.js` procedural torus; projected depth cells, light-to-glyph mapping, and smoothed pointer distortion |
| Support (`/support`) | `components/support/SupportVisual.astro`, `scripts/supportVisual.ts` | `textmode.js` procedural water, fish, and bounded pointer ripples |
| Contact (`/about`) | `components/contact/ContactVisual.astro`, `scripts/contactVisual.ts` | Native Canvas 2D character streams and procedural pipe animation |
| LoveField (`/about`) | `components/interests/LoveField.astro`, `scripts/loveField.ts` | Native Canvas 2D text objects, reactive character cells, and decaying trails, driven by `data/interests.ts` |
| Error page | `components/404/404Visual.astro`, `scripts/notFoundVisual.ts` | Native Canvas 2D projected coordinate grid with pointer-controlled orientation; `notFoundGlitch.ts` owns separate text/audio interactions |
| Codec (`/about`) | `components/interests/CodecVisual.astro`, `scripts/codec.ts` | DOM text/dialogue interface using embedded JSON data; not a canvas or `textmode.js` renderer |

`SunsetVisual.astro` and `sunsetParallax.ts` render raster artwork with a WebGL depth shader. They are maintained separately from the character renderers; see [Components](Components) and [Testing and validation](Testing-and-Validation).

## Rendering contracts

The installed `textmode.js` library is used by Index, Links, and Support. Custom character canvases do not share its renderer lifecycle. Preserve component data hooks, canvas ownership, and the distinction between decorative drawing and semantic HTML controls.

Projected geometry, spatial hashes, correlated waves, and glyph ramps are implemented locally in the owning scripts. Reuse appropriate techniques without coupling unrelated page controllers. Cache invariant geometry where practical, bound state populations and time steps, and avoid random per-frame replacement when temporal coherence is required. These are maintenance principles, not guarantees that all existing renderers implement the same optimizations.

Size canvases from their containers and preserve glyph proportions. Account for whole-cell grid rounding when fitting `textmode.js` surfaces. The index specifically uses centered, uniformly scaled, cell-aligned overscan within its logical buffer budget; this is not a universal configuration for the older effects. Pointer coordinates must remain relative to the intended visible interaction region.

## Motion, visibility, and cleanup

| Implementation | Existing behavior and limits |
| --- | --- |
| Index | Dynamically imports the renderer; caches geometry by grid size; caps rendering at 24 FPS, a 1400x900 logical buffer, pixel density 1, and 10,000 grass elements. Uses a fixed 36-particle pool, drawing 18 on narrow viewports. Hidden documents suspend animation; page exit releases resources; guarded initialization supports back-forward cache restoration. |
| Links and Support | Use container ResizeObservers. Reduced motion selects time-zero rendering; Links also suppresses pointer distortion updates and Support suppresses pointer ripple input. Do not assume these older controllers stop the library loop or provide the index's visibility/context-loss teardown. |
| Contact and LoveField | Use viewport intersection and reduced-motion checks to manage Canvas animation, with resize handling. Inspect each controller when changing scheduling; they do not inherit the index controller's lifecycle. |
| 404 | Uses its own frame scheduling and reduced-motion handling. Pointer orientation is persistent rather than an index-style tethered spring. |
| Codec | Updates dialogue on a timer; reduced motion removes its fade rather than stopping dialogue changes. Its dialogue region uses `aria-live="polite"`. |

For new or revised controllers, stop unnecessary work while hidden, avoid duplicate initialization, disconnect observers/listeners, cancel frame work, and release GPU/media resources when appropriate. Test actual cleanup rather than inferring it from another renderer.

## Accessibility and failure behavior

Keep navigation and form controls in semantic HTML, independently usable when decorative rendering fails. The index keeps fixed link hit regions, stabilizes moving surfaces on hover/focus/pointerdown, and persists its navigation-physics toggle under `phoxy.index.physics.v1`. Disabling that toggle does not stop environmental animation. Fine hover-capable pointers can influence wind; touch input retains native scrolling and activation.

The index hides its canvas until a valid frame exists. Unsupported rendering, context loss, and no JavaScript leave a black background with working links. Reduced motion disables its navigation physics and continuous simulation while retaining a genuine static frame where supported. Other effects have their own fallback behavior; do not claim a site-wide black fallback or comprehensive reduced-motion certification.

Audio playback and preferences are separate from decorative rendering. See [Design system](Design-System) for trusted-input activation, authored gains, storage, mute, and the owner-supplied looping wind recording.

## Index grassland pipeline

The homepage uses `grassGeometry.ts` for seeded multi-octave gradient Perlin terrain,
regional density/height patches and terrain-anchored instance data. `grassScene.ts`
owns native WebGL2 buffers/programs and three stochastic, overlapping grass detail
levels. `grassShaders.ts` bends subdivided, tapered blades in world space: stationary
roots, quadratic tip weighting, directional wind, traveling Perlin gusts, turbulence
and per-instance stiffness/phase. Geometry is uploaded once, not rebuilt each frame.

A bounded offscreen canvas renders 3D first. `indexField.ts` supplies that canvas to
Textmode 0.18.0's public `createTexture`/`image` APIs. `landscapeConversion.ts` registers
a material-shader conversion using local contrast and edge orientation plus luminance,
with the package's bundled UrsaFont and glyph atlas. Conversion stays on the GPU API
path without JavaScript pixel readback. The installed version uses four MRT outputs,
including state payload; requalify that contract before upgrading Textmode. Standard
brightness conversion remains a fallback if the custom shader is unavailable.

The existing cursor wind, particles, navigation springs, audio disclosure, page
transitions and native focus/touch controls remain. `setGustStrength` exposes a bounded
continuous scalar for future audio-envelope modulation; no analyser or direct
per-blade audio deformation is implemented. Reduced motion renders a static scene;
hidden pages pause. Context loss, setup timeout and page exit dispose both stages,
textures and listeners, leaving the functional black-background HTML fallback.
See [the implementation reference](https://github.com/Haru3S/phoxy-web/blob/main/docs/index-grassland.md) for budgets and qualification.

## Validation

Run the repository checks in [Testing and validation](Testing-and-Validation). `tests/indexAtmosphere.test.mjs` covers index environment state, resource bounds, geometry, settings, and lifecycle through isolated renderer boundaries. `tests/siteStructure.test.mjs` covers semantic navigation and built markup; `SITE_TEST_URL` enables local HTTP route checks. `tests/sunsetParallax.test.mjs` covers the separate raster renderer, and `tests/uiSounds.test.mjs` covers shared audio interaction.

These suites do not provide equivalent isolated lifecycle coverage for every character renderer. Browser checks should cover resize, motion preferences, pointer/touch eligibility, hidden-page behavior, restoration, and failure handling for the effect being changed. Synthetic tests do not establish appearance, accessibility certification, audible balance, or device performance.

Related: [Architecture](Architecture), [Components](Components), [Design system](Design-System).

## Foxtrot mathematical display

[Fractal Factory](Fractal-Factory) adds independent, opt-in generative music influenced by this renderer's bounded CPU state and existing contrast estimate. It preserves the visual pipeline and adds no sonification framebuffer readbacks. Its audio controls, synthesis, effects and lifecycle are documented separately.

Foxtrot owns three bounded WebGL2 contexts: scalar mathematical sampling, the installed Textmode 0.18 converter, and native CRT optical passes. There are no new dependencies. Mandelbrot, cubic Multibrot and Julia scenes use smooth escape potential and curated exponential zoom. Clifford tori and Hopf fibers are parameterized on S3, transformed in four dimensions, stereographically projected and depth-tested; they are not Calabi–Yau visualizations. See [the rendering reference](https://github.com/Haru3S/phoxy-web/blob/main/docs/foxtrot.md) for equations, budgets and limitations.

The display crossfades resident scenes on unequal schedules. Precision bounds and occasional 16x12 complexity sampling can end a fractal exploration early. GPU diffusion behind the HTML precedes Gaussian raster and time-based phosphor decay. Two bloom scales surround luminous glyph cores; DOM typography/rules reproduce equivalent glow and smooth raster luminance while remaining accessible HTML.

Pause is a native button, saved for the tab under `phoxy.foxtrot.paused`. Reduced motion renders a static scene and disables resume until the preference changes. Hidden pages stop drawing; page exit releases resources; context restoration rebuilds the pipeline. A build-time static Clifford projection and working links remain if JavaScript/WebGL fails. Rendering is capped at 24 frames/second, with conservative downward quality adaptation and bounded buffers. Browser checks do not certify physical devices or accurate CRT photometry.
