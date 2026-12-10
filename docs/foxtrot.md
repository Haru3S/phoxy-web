# Foxtrot mathematical CRT display

`/foxtrot` is a public entrance to the community hosted on Stoat. Join is a native
anchor to `https://stt.gg/6J7PEagD`; Home returns to `/`. The homepage now labels its
community entry Foxtrot. Astro's configured permanent `/fs` → `/foxtrot` redirect is
emitted as a Vercel 301 hosting rule. The old placeholder source is removed.
Community accounts, invitations, authentication and hosting remain external.

## Ownership and extension

`src/pages/foxtrot.astro` uses Layout and the existing PageNav component, Fontsource
typefaces and Phosphor icons. `src/styles/foxtrot.css` composes the fullscreen
environment without introducing a separate artwork pane or glass card.

Files under `src/scripts/foxtrot/` own independent stages:

| File | Responsibility |
| --- | --- |
| `scenes.ts` | Curated configurations, exponential trajectories, lifecycle, projection helpers, resource budgets |
| `mathematics.ts` | GPU escape-potential fields, parameterized spatial meshes, depth/lighting, scene crossfade |
| `conversion.ts` | Textmode 0.18 material conversion using bundled UrsaFont, coverage and directional gradients |
| `gpu.ts` | Native WebGL2 programs, textures, framebuffers, buffers and explicit resource deletion |
| `optics.ts` | Background diffusion, Gaussian beam, persistence, bloom and display encoding |
| `renderer.ts` | Pipeline orchestration, on-demand Textmode drawing, resize, adaptive quality, native resource lifetime |

`src/scripts/foxtrot.ts` owns semantic pause controls, motion preferences, document
visibility, initialization cancellation and page lifecycle. Add a configuration to
`scenes.ts` to extend an existing family. A new family also needs mathematical
sampling in `mathematics.ts`; the remaining optical pipeline can stay unchanged.
There are no new dependencies or application version changes.

Fractal Factory adds an independent, opt-in generative audio engine and a closed-by-default
processor panel beside pause. [Audio architecture and qualification](fractal-factory.md)
describe Emergent Signals, controls, lifecycle and measurements. The visual renderer
only exposes existing CPU trajectory metadata for sonification; its drawing pipeline
and optical settings are unchanged. Audio enable and visual pause are independent.

## Mathematical formulations

Mandelbrot and cubic Multibrot start at `z₀ = 0` and iterate `zₙ₊₁ = zₙᵈ + c`,
with degree 2 and 3 respectively. Julia uses degree 2, starts at the sampled
complex coordinate and holds the scene's curated `c` constant. Each family has
two destinations. Julia constants are intentionally fixed for coherent exploration.

Escape at squared radius 256 supplies a smooth logarithmic iteration potential.
Its level sets, iteration density and a radial orbit trap provide a scalar light
field. Textmode conversion additionally samples neighboring values for local
gradient direction. These signals choose actual glyphs, not random character
replacement. Fractal cameras have no rotation or shake.

The Clifford surface is
`q(u,v) = (cos α cos u, cos α sin u, sin α cos v, sin α sin v)` on the unit S3,
with `α = π/4`. Hopf fibers use the same parameterization with
`α = θ/2`, `u = t`, `v = t + φ`, at eighteen curated base points. The Hopf map
`(2 Re(z₁ conjugate(z₂)), 2 Im(z₁ conjugate(z₂)), |z₁|² − |z₂|²)` is constant
along each such fiber. Finite thin tube meshes make those curves visible.

Two independent rotations in the XW and YZ planes act in four dimensions before
stereographic projection `q.xyz / (1 − q.w)`. The pole region is clipped and
feathered above `w = 0.84`, ending at `0.92`; a denominator guard prevents vertex
overflow. A fixed three-dimensional view then applies perspective. Clifford
surfaces use a derivative-antialiased coordinate lattice, depth testing and
surface-normal lighting; fibers use shaded tube normals. Mesh sampling, tube
thickness, clipping and light response are visualization choices. Neither scene
is a Calabi–Yau manifold or a complete rendering of a higher-dimensional space.

## Lifecycle and precision

The ten-scene sequence repeats indefinitely, with durations of 43–57 seconds and
six-second smoothstep crossfades. The incoming scene advances during its fade-in,
then continues at that same time. Programs and meshes are prepared at setup;
scene changes allocate no new GPU resources. A single scene pair is reused.

Zoom is exponential: `span(t) = start × (end/start)^(t/duration)`. Single-precision
GLSL is used with center-dependent minimum spans. These are curated finite zooms;
there is no arbitrary precision or perturbation implementation. Approaching the
guard initiates a transition. Adaptive iteration counts increase with zoom and
respect the selected quality tier (maximum 160, 240 or 360).

A GPU-downsampled 16×12 field is read every two active seconds. Two consecutive
low-contrast or sparse samples can start a fade early after the initial nine
seconds. High coverage alone does not reject a detailed Julia scene. This costs
192 pixels per sample and avoids per-frame CPU pixel conversion. It is a visual
complexity heuristic, not a proof that every future parameter configuration is
interesting. New destinations still require numerical and visual review.

## Optical pipeline

The mathematical canvas supplies a live Textmode texture. Its existing four-target
material protocol produces ASCII glyphs with black cell backgrounds. The result
feeds a separate native WebGL2 optical canvas; there are three bounded contexts.
Cross-canvas texture transfers use GPU canvas APIs, with implementation-dependent
browser transfer costs.

Emission is decoded approximately into linear light. A separable Gaussian kernel
diffuses the background by about 13 CSS pixels behind the content, with 35%
darkening and a 100px feather. This was tuned from the brief's initial 18%
darkening reference for brighter scenes. There is no visible panel boundary.

A Gaussian electron-beam profile, neighboring-beam overlap and brightness-dependent
beam width form the raster at a fixed three-CSS-pixel pitch. Pixel-footprint
variance reduces aliasing as drawing resolution changes. The raster contribution
is mixed at 44%; this is an artistic setting, not calibrated CRT photometry.
Raster precedes temporal persistence. The previous excitation decays as
`exp(−dt / 0.045)` in linear light and is combined with current excitation.
Pause/resume and resize reset history to prevent stale trails.

Quarter-resolution tight glow and sixteenth-resolution broad halation diffuse
light across raster gaps before exposure mapping and display-gamma encoding.
RGBA16F intermediate buffers are used where supported, with RGBA8 fallback.
The amber intensity ramp approaches warm white under high exposure. Glyph cores
remain distinct. No RGB mask, chromatic aberration, film noise or glitch layer is
introduced. Native HTML text uses matching smooth raster luminance and several
scales of achromatic/amber text glow; rules and icons remain semantic DOM.
DOM and GPU layers approximate equivalent optics, rather than sharing a literal
post-processing framebuffer.

The optical approach is informed by Gaussian beam and linear-light CRT shader
practice, including the [libretro halation reference](https://github.com/libretro/glsl-shaders/blob/master/crt/shaders/crt-interlaced-halation/crt-interlaced-halation-pass2.glsl).
This implementation is original and deliberately artistic, without a claim of
measured hardware accuracy. [Clifford tori and Hopf fibers](https://www.math.uni-bielefeld.de/~sek/top/hopf/clifford.htm)
provide the geometric reference. [A real amber VT320](https://www.friendlywire.com/articles/vintage-computers/)
and [Old Aperture atmosphere](https://www.hlportal.de/?sec=portal2&site=story)
guide luminous cores against darkness; their branding, layouts and physical
monitor casing are not copied.

## Accessibility, fallbacks and resource budgets

Join and Home render before JavaScript and never wait for the GPU. Canvas output
is decorative and hidden from assistive technology. A real build-time Clifford
projection provides a static fallback for missing JavaScript, WebGL failure or
lost contexts. Forced-colors mode suppresses decoration and optical text masking.

The native pause button has an accessible name and pressed state; tab-scoped
`phoxy.foxtrot.paused` storage is optional. Reduced motion renders one static frame
and prevents resuming animation until that preference changes. Motion preferences
are checked on change and with a low-frequency idle poll for delayed browser
notifications. Hidden documents stop drawing. Page exit cancels scheduling,
disconnects observers/listeners and disposes textures, programs, framebuffers,
renderbuffers, buffers and Textmode resources. BFCache return mounts once again;
context restoration rebuilds the disposed pipeline. A 14-second setup deadline
leaves the static fallback if initialization cannot complete.

Rendering targets at most 24fps. The Textmode logical buffer is capped near
1440×1000 with whole-cell rounding and stable square Ursa glyph proportions.
Mathematical sampling uses 1.5, 2 or 3 samples per glyph dimension. The optical
framebuffer is bounded at approximately 2.1 million pixels and DPR 1.5. Lower
quality also reduces optical resolution (65% or 85% of the capped density).
Persistent slow frames lower quality, with an eight-second adaptation interval.
Quality does not oscillate upward during a session. This heuristic responds to
observed cadence, not a hardware benchmark.

## Qualification

Run `npm run check`, `npm run build`, the explicit `tests/*.test.mjs` suites and
`git diff --check`. Built-markup tests require the build first. For local HTTP
checks set `SITE_TEST_URL=http://127.0.0.1:4322/`. The Wiki validator and its tests
are documented in [Wiki maintenance](Wiki/Wiki-Maintenance.md).

Start the dev server with `astro dev --background`, after checking its status.
`node tests/foxtrot.browser.mjs` uses an isolated Edge profile and native CDP,
accepts only loopback URLs and makes no community/payment requests. Its output
directory defaults to ignored `docs/reports/foxtrot/`. `BROWSER_EXECUTABLE`,
`SITE_TEST_URL` and `FOXTROT_OUTPUT` can override local test settings. It removes
only its owned temporary browser profile, after verifying the resolved path.

The runner exercises real shader compilation, all scene families, higher zooms,
live crossfade completion, pause, keyboard controls, reduced motion, synthetic
visibility, context loss/restoration, native resource deletion, mobile/DPR layout,
JavaScript/WebGL fallbacks and `/fs` redirection. Results, timing samples, captures
and artistic review are recorded in the local completion report. The suite uses
software WebGL; it does not certify physical mobile GPUs, other browser engines,
WCAG compliance, display calibration or live Stoat invite availability. Browser
dispatch timing excludes asynchronous GPU completion. Dense fractal structure and
the strength of bloom remain appropriate subjects for owner artistic review.
