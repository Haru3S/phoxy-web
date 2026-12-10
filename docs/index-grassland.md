# Homepage grassland and wind

The index retains its semantic HTML navigation and existing effects. The background
now renders an actual 3D grassland in native WebGL2 before character conversion in
the installed Textmode.js 0.18.0. No additional rendering dependency is installed.

`grassGeometry.ts` generates seeded gradient Perlin terrain (three octaves, seed 8129),
normals and grass instance data once. Roots use the same height function as the
terrain mesh. Regional noise influences density and height; deterministic spatial
randomness supplies width, orientation, stiffness, resting bend and phase.

The source renderer has three instanced tapered blade meshes with 7/4/2 vertical
segments. Stochastic overlapping detail ranges and smooth density/height attenuation
blend toward textured terrain with distance. The population is capped at 24,000.
Native instanced triangle strips avoid per-object updates or per-frame geometry uploads.
The vertex shader combines persistent wind, advected low-frequency Perlin gusts and
smaller turbulence. Displacement is weighted by `pow(bladeHeight01, 2.0)`, keeping
roots fixed. Cursor influence and per-instance variation affect the same spatial field.

`grassScene.ts` owns the source GPU resources; `indexField.ts` owns the visible
Textmode canvas, live texture and scene lifetime. The source is three samples per
glyph dimension, capped at 900 by 600; Textmode downsamples it into cells and renders
the bundled UrsaFont. Its visible logical buffer remains within 1400 by 900 with
proportional, cell-aligned overscan. Rendering is capped at 24fps and pixel density 1.
The package credits UrsaFrank's UrsaFont under CC0; it is not a new downloaded font.

`landscapeConversion.ts` uses the public conversion registry, material-shader API and
glyph atlas. Neighbor samples preserve local contrast and select vertical, horizontal
or diagonal glyphs for strong edges; other cells use the luminance ramp. The verified
0.18.0 material protocol has four render targets, including state payload. The
package's default brightness conversion is a fallback if custom conversion fails.
There is no application-side pixel readback; cross-canvas texture transfer ultimately
depends on the browser/GPU implementation.

Fog, terrain ripples, moon/haze, particles, cursor wind, navigation springs and page
transitions remain bounded effects. Existing controls and preferences stay independent.
`setGustStrength(environment, value)` accepts 0–2 for later continuous audio-envelope
modulation; wind simulation currently runs without any audio analyser or playback
dependency. Tunings are starting points, not a physical wind model.

The supplied `wind.webm` is copied unchanged to `public/audio/ambience/`: stereo Opus,
48 kHz, approximately 193.294 seconds, SHA-256
`e4cb4f48b9b1a7baaad364d111accb031087af499f71d9e5f2d9f393705838c3`.
Native looping starts after a trusted click/pointer/key interaction. Authored gain
0.15 is multiplied by the saved ambience level; global mute fades to zero and pauses.
Hidden pages pause immediately, and route exit releases the media source. Browser
autoplay denial is nonfatal. Audio is independent of reduced motion and navigation wind.

Reduced motion draws a static landscape; visibility stops animation. Live source or
Textmode context loss tears down both GPU stages, and renderer failures leave the
black HTML fallback. Setup is bounded by a twelve-second deadline. Font, conversion
and renderer initialization are distinguished from an actual completed draw.

Run `npm run check`, the isolated `tests/*.test.mjs` suites and `npm run build`.
The existing index tests cover deterministic anchored geometry, bounded population/
buffers, independent gust controls, preferences/audio and two-stage lifecycle using
isolated boundaries. Real-browser qualification must additionally check compiled
shaders, actual source/output pixels, instanced drawing, geometry upload counts,
audio decoding/loop boundaries/mute, mobile layout and motion/context-loss handling.
Headless software WebGL does not qualify physical-device performance, every GPU or
perceived audio balance. Local captures and detailed results belong in ignored reports.

`node tests/indexGrassland.browser.mjs` is an optional real-GPU-API/real-media runner
using a fresh headless Chromium profile and native CDP, with no Playwright dependency.
Start the local Astro server in background mode first. `SITE_TEST_URL` defaults to
`http://127.0.0.1:4322/`; only loopback hosts are accepted. `BROWSER_EXECUTABLE` selects
Chrome/Edge (default is the standard Windows Edge path); `INDEX_GRASS_OUTPUT` chooses
the ignored results/capture directory. The runner instruments only its private browser
context and checks native looping, mute, motion changes, mobile reflow, instancing,
no per-frame buffer uploads and context-loss disposal. It deletes its owned temporary
profile after closing the browser. Missing browser support is not a test pass.

Fox Space's retired Discourse artwork, themes, configuration and research remain on
`feature/fox-space`, separate from this homepage implementation. Foxtrot's hosted Stoat
community introduces no new homepage renderer or infrastructure here.
