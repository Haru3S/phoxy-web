# Index atmosphere and presentation

Version `1.1.0` is owner-accepted. Implementation checkpoint `a045f1cb44e41b299f34ae53cf98815ed2bf27af` introduced the 1.2.0 atmosphere and audio preferences. The owner reviewed that implementation and directed the **1.2.1 atmospheric refinement** patch. The owner subsequently accepted 1.2.1 and authorized target 1.2.2. Version 1.2.2 remains open for review; the approved wind asset and audible wind verification are still outstanding. Historical development reports remain local under ignored `docs/reports/`.

## Responsibilities and typography

The index retains ordinary HTML links to `/about`, `/fs`, and `/support`, a stationary Adwaita Mono identity, and stationary settings controls. Only inner link surfaces move; semantic hit regions remain fixed. The three-column composition becomes a single column at 600px. See [Design system](Design-System) for the website-wide Space Grotesk interface / Inter content / Adwaita Mono technical and artistic convention. Existing loaded font assets are reused.

- `indexEnvironment.ts`: deterministic autonomous wind, smoothed cursor force, bounded particle state, and spring integration.
- `indexLandscape.ts`: pure spatial noise, cached landscape geometry, and proportional buffer sizing.
- `indexField.ts`: Textmode drawing and renderer lifecycle, dynamically imported by the index controller.
- `indexAtmosphere.ts`: DOM controls, shared environment updates, input eligibility, preferences, and page lifecycle.
- `audioPreferences.ts` and `indexAmbience.ts`: existing authored-gain preferences and optional index-only wind playback.

## Previous procedural implementation research

The refinement reviewed the repository implementations rather than adding a new rendering dependency:

| Existing source | Relevant technique and decision |
| --- | --- |
| `supportVisual.ts` | Layered correlated sine waves, ridge thresholds, glyph shading, and cell transforms provide organic variation without per-frame random replacement. Retain coherent wind and depth-dependent glyph selection. |
| `linkVisual.ts` | Procedural torus sampling, 3D rotations, perspective projection, depth-cell resolution, light-to-glyph ramps, coordinate hashing, and smoothed pointer influence inform perspective field mapping and stable spatial variation. Cache static geometry instead of recreating its per-frame map. |
| `sunsetParallax.ts` | Existing WebGL vertex/fragment shaders use depth attenuation and smooth transitions, bounded texture sizes, capped time deltas, visibility suspension, and explicit resource cleanup. Reuse these lifecycle and cost principles; the index needs no additional shader pass. |
| `contactVisual.ts`, `notFoundVisual.ts`, `loveField.ts` | Canvas character systems use bounded streams/trails, projection, pointer state, timed decay, and visibility-aware frame scheduling. Particles use a fixed reusable pool rather than importing those page-specific effects. |

The old 960x540 buffer and font size 10 stretched a coarse grid across the visible region. Version 1.2.1 originally used font size 8 and a maximum 1400x900 logical buffer, scaling both axes together to retain glyph proportions. The 1.2.2 correction below supersedes that original framing. Pixel density is explicitly 1, avoiding unbounded device-pixel-ratio multiplication. Rendering stays at 24 FPS; simulation uses visible elapsed time rather than frame counts. These are bounded quality choices, not verified hardware-performance results.

## Landscape, shared wind, and particles

Three-octave value-noise fBm and a small domain warp define stable organic clusters. Inverse-depth mapping changes spatial frequency with distance; deterministic subcell offsets break regular alignment. Distance attenuation and glyph/brightness variation distinguish near and distant grass. Geometry is rebuilt only when Textmode grid dimensions change, capped at 10,000 blades. Each frame only evaluates coherent wind, deformation, and drawing. The full canvas avoids a lower rectangular rendering boundary; the field fades from around the upper quarter into darkness. Only field and airborne particles are added.

Cursor position maps to `u = clamp(2*x/viewportWidth - 1, -1, 1)` and target force `0.85*u*abs(u)`. Exponential smoothing with a 0.85-second time constant avoids abrupt changes and gives frame-rate-independent force smoothing. Autonomous spatial wind has amplitude 0.3; the combined force is clamped to [-1, 1]. Landscape, particles, and navigation all sample this shared state with different sensitivities.

Passive pointer events change the target only; they never render directly. Touch events and devices without a fine hover-capable pointer do not supply cursor force. Pointer exit/cancel, blur, resize, capability changes, and visibility transitions neutralize the target. Pointer exit returns gradually through the same smoothing. Touch scrolling and link activation remain native.

The fixed pool contains 36 reusable particle objects; narrow viewports draw the first 18. Normalized positions are bounded, with individual depth, velocity inertia, slow turbulence, deterministic 24-58 second lifetimes, and gentle age/edge fades. Motion follows horizontal wind, with small bidirectional vertical turbulence rather than continuous downward precipitation. Particle births reset existing objects; there are no unbounded arrays, trails, per-frame object allocations, glow, mist, or extra effects.

Spring stiffness 18, damping 10, maximum delta 50ms, and integration substeps at most 1/120 second remain unchanged. Bounds are 3 CSS pixels horizontally, 6 vertically, and 0.5 degrees. Hover, focus, and pointerdown stabilize surfaces. The Phosphor wind toggle exposes its state with `aria-pressed`, an accessible name/title, and an off-state slash. Physics preference `phoxy.index.physics.v1` persists across visits/tabs. Turning it off resets only link movement; wind and particles continue.

## Initialization and lifecycle

There is no server-rendered character landscape or decorative loading substitute. Initially the HTML interface appears on pure black. The actual canvas becomes visible only after a valid grid frame is drawn. Failed imports, initialization, drawing, resizing, unsupported WebGL, and context loss leave pure black with working links. Teardown hides the canvas before releasing/removing it. The library loading transition is disabled, and its initialization canvas remains hidden. No JavaScript leaves the same pure-black background and functional navigation.

Reduced motion disables link physics and continuous environment updates, resets shared state to its deterministic initial frame, and requests a genuine static Textmode frame where supported. Hidden documents stop both schedulers; return resets delta timing without catching up hidden time. Resize preserves aspect ratio, rebuilds geometry when necessary, and redraws a static frame in reduced motion. Page exit aborts listeners, cancels controller work, disconnects observers, destroys the renderer, resets transforms, and unsubscribes preferences. Persisted-page restoration initializes once through the root guard. Context loss deliberately stays black until a new page initialization.

## Audio controls and assets

The compact audio disclosure has native 0-100 range inputs, 1% steps, associated labels, percentage outputs, a header mute toggle, reset action, and Escape-close behavior. Native range keyboard/touch semantics are retained. Space Grotesk labels and Adwaita Mono readouts follow the typography convention. Mute uses `aria-pressed`; reset restores interface 100%, ambience 100%, mute off without changing physics.

Parhelion source was inspected locally: `src/theme/styles.rs::slider_style`, `src/ui/widgets/toggle.rs::keyboard_slider`, `src/ui/editors/radar/local.rs`, and the phase-6 design-system guidance. The web adaptation uses its slim 5px filled rail, 8px rectangular rounded handle, compact value/label grouping, brighter hover/active state, and visible keyboard focus. Browser-specific track/thumb styles cover Chromium/WebKit and Firefox. Native appearance is restored in forced-colors mode. Touch targets remain 44px tall. This is a design translation, not a dependency or a claim of exact desktop parity.

`audioPreferences.ts` is unchanged. Defaults preserve authored gains: shared rollover/release/deny 0.2/0.25/0.25; Contact 0.3; Scout 0.17; 404 effects/music 0.3/0.16; fiat authored default 1. The interface and ambience multipliers remain independent. `phoxy.audio.v1` persists settings across routes/tabs, tolerates malformed/denied storage, and updates live audio through weak references. Trusted-interaction gating, event deduplication, page-specific playback, and nonfatal play rejection remain intact.

There is **no approved wind asset**. `WIND_ASSET = null` allocates no wind player; this development limitation is deliberately absent from the public panel. No asset was downloaded, generated, substituted, or redistributed. The owner must supply/approve the file, redistribution permission, loop boundaries, and authored gain. Provisional wind gain remains 0.15, pending listening review. Existing optional wind behavior still fades at 0.12 gain units/second, pauses while hidden, and releases media/listeners/frame work on exit. Seamless loops and audible balance remain unverified.

## Validation and review limits

Run `npm run check`, a credential-suppressed production build, all existing application suites, `node --test tests/indexAtmosphere.test.mjs tests/siteStructure.test.mjs`, and the Wiki validator. `SITE_TEST_URL` enables the five-route HTTP checks against a local background server. Regression coverage includes cursor direction/curve/smoothing, deterministic bounded particle reuse, cached spatial geometry, buffer limits, physics-off environmental updates, settings, renderer failure/resize/context loss, reduced motion, and page restoration.

Synthetic tests do not establish actual glyph appearance, artistic acceptance, browser accessibility, audible balance, or mobile/GPU performance. Browser-host access was unavailable during refinement; the attempted native capture returned the wrong application's image, so no reliable visual/browser acceptance is claimed. Owner review remains required for the landscape, particles, wind sensitivity, typography, responsive spacing, keyboard/touch controls, static reduced-motion frame, and hardware cost. The earlier 1.2.0 verification limits remain open.

All five routes, accepted navigation hierarchy, portfolio content, Fox Space placeholder, payment/API/database infrastructure, and Wiki workflow are preserved. See [Index and Fox Space foundation](Index-and-Fox-Space), [Architecture](Architecture), and [Testing and validation](Testing-and-Validation).

## Version 1.2.2 geometry correction

The prior row-constant depth, mid-field fade saturation, integer brightness levels, and one shared depth threshold for glyph families could reinforce horizontal bands. Depth now includes stable subcell offsets; attenuation uses a continuous power curve without the saturation knee, and glyph-family changes are distributed by deterministic blade variation. Integer monochrome output still has finite tonal resolution; no temporal randomness conceals it.

Font size is now 11. The field begins near 10% of the surface, with larger formations (noise coordinates scaled by 0.55) and stronger foreground shading. Coverage, glyph size, feature scale, and resolution remain separate parameters. Cached geometry, 10,000-blade maximum, 36/18 particle draw limits, pixel density 1, and 24 FPS remain unchanged.

Textmode rounds responsive grids down to complete cells. Previously the canvas was stretched exactly to the container, exposing unused grid margins and allowing rounding to distort glyph proportions. The renderer now reads actual cell metrics after setup and on resize. Logical dimensions round outward to whole cells and reserve 3-4 extra cells per axis, centered as 1.5-2 cells of overscan at each edge. The logical size remains within 1400x900 by reserving overscan before calculating a uniform scale. CSS centers the uniformly scaled canvas in both axes and the existing decorative container clips excess without affecting layout or pointer input. Cursor force continues to use window.innerWidth. Particles and grass share the centered oversized grid.

Navigation now uses a 48rem desktop group maximum, 56px minimum height, 18px Space Grotesk text, and a 16rem stacked mobile maximum. Identity, springs, controls, audio, routes and infrastructure are unchanged. Synthetic coverage checks cover cell alignment, uniform display scale, coverage and bounds across desktop/mobile/ultrawide/orientation sizes. Browser host access remains unavailable; actual edge coverage and artistic appearance require owner review.
