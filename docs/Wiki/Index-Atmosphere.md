# Index environment and audio preferences

The index provides ordinary HTML navigation to `/about`, `/fs`, and `/support`. Navigation remains usable without JavaScript, rendering, or audio. Development history and visual review notes belong in the ignored `docs/reports/` directory.

## Implementation responsibilities

| Module | Responsibility |
| --- | --- |
| `indexAtmosphere.ts` | Controls, pointer eligibility, shared environment updates, and page lifecycle |
| `indexEnvironment.ts` | Shared wind state, bounded particles, and spring integration |
| `indexLandscape.ts` | Deterministic cached geometry and bounded rendering dimensions |
| `indexField.ts` | Dynamically loaded Textmode renderer, resizing, and cleanup |
| `audioPreferences.ts` | Shared audio multipliers, mute, storage, and live player updates |
| `indexAmbience.ts` | Optional index-only wind playback |

## Interaction and accessibility

Cursor-driven wind uses the visible viewport as its coordinate reference and smooths changes over time. Touch input and devices without a fine hover-capable pointer do not supply cursor force. Pointer exit returns the force toward neutral; autonomous wind continues.

Navigation links keep fixed semantic hit regions while their inner surfaces move. Hover, focus, and pointerdown stabilize them. The wind toggle exposes `aria-pressed` and stores its preference under `phoxy.index.physics.v1`. Disabling navigation physics does not stop the environment.

Reduced motion disables navigation physics and continuous environment updates, retaining a genuine static Textmode frame where rendering is supported. Rendering failure, context loss, and no-JavaScript operation leave a black background with working links.

## Rendering lifecycle and limits

Geometry is deterministic and cached until grid dimensions change. Rendering is capped at 24 FPS, a 1400x900 logical buffer, pixel density 1, and 10,000 grass elements. The fixed particle pool contains 36 objects; narrow viewports draw 18. Time steps and spring displacement are bounded in `indexEnvironment.ts`.

Resizing reads actual character-cell metrics and reserves cell-aligned overscan within the buffer limit. The canvas is centered, uniformly scaled, and clipped inside a decorative container without changing layout or intercepting input. Preserve these constraints when changing rendering geometry.

The canvas remains hidden until a valid frame is available. Hidden documents suspend animation; resuming resets delta timing. Page exit cancels frame work, aborts listeners, disconnects observers, destroys the renderer, and unsubscribes preferences. Back-forward cache restoration reinitializes through a duplicate-initialization guard. Context loss stays black until a fresh initialization.

## Audio preferences

The audio disclosure provides independent interface and ambience volume, global mute, and reset. Native range inputs preserve keyboard and touch operation. Escape closes the panel and returns focus. Reset restores both volumes to 100% and mute off without changing physics.

Preferences persist under `phoxy.audio.v1`, synchronize across routes and tabs, tolerate unavailable or malformed storage, and update registered players through weak references. At 100%, existing authored gains remain unchanged. Playback still requires trusted interaction; browser playback failures remain nonfatal. See [Design system](Design-System) for typography and shared UI audio behavior.

There is **no approved wind asset**. `WIND_ASSET = null` allocates no wind player. Before enabling it, obtain owner approval for the file, redistribution permission, loop boundaries, and authored gain. The provisional wind gain is 0.15 pending listening review. Optional wind playback pauses while hidden and releases media resources on exit. Missing-asset diagnostics belong in development output, not the public settings panel.

## Validation

Run `node --test tests/indexAtmosphere.test.mjs tests/siteStructure.test.mjs` after building, alongside the repository checks in [Testing and validation](Testing-and-Validation). Set `SITE_TEST_URL` to a local background server for HTTP route checks. Tests cover deterministic state, bounds, geometry, preferences, input eligibility, fallback, and lifecycle behavior. Synthetic tests do not establish browser accessibility, audible balance, or device performance.

Related: [Architecture](Architecture), [Design system](Design-System), [Index and Fox Space foundation](Index-and-Fox-Space).
