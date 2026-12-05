# Index atmosphere and presentation

Version `1.1.0` is owner-accepted. Target `1.2.0` adds an abstract, contemplative field suspended in darkness. This cycle remains open for owner visual, physical-motion, and audio acceptance. No release or publication is implied by the version field.

## Composition and implementation

The stationary heading is exactly **Phoxy / Fox**. Three independent rectangular controls retain About Me (`/about`), Fox Space (`/fs`), and Support (`/support`). Large dark regions remain uninterrupted; only grass occupies the lower viewport, fading into black without a hard horizon. Inspiration informs restraint and atmosphere, not reproduced imagery or game interfaces. No figures, architecture, trees, religious objects, or extra promotional sections are introduced.

`indexAtmosphere.css` is index-only. The accepted FS placeholder retains `entrance.css`. Controls use a three-column desktop layout and a single column at 600px. Existing typography remains. Semantic anchors and their stationary hit areas work without animation or JavaScript; only inner visual surfaces transform. Focus outlines, hover stabilization, touch activation, and no drag behavior protect navigation. Settings controls are stationary, with keyboard-accessible native inputs and an Escape-close disclosure panel.

## Shared environment and navigation physics

`indexEnvironment.ts` supplies deterministic spatially correlated wind from multiple slowly varying waves. The same function and accumulated visible time drive field orientation and independent link forces. Density is stable per cell, so each frame does not replace the field with random characters.

Each surface has position/velocity states for X, Y, and rotation. A damped spring uses stiffness 18, damping 10, bounded frame deltas of 50ms, and integration substeps no larger than 1/120 second. Maximum displacement is 3 CSS pixels horizontally, 6 vertically, and 0.5 degrees. Forces vary by link position; hover, focus, and pointerdown reset movement. Spacing and stable hit regions keep links separate. The physics toggle resets positions without stopping the field. Preference key `phoxy.index.physics.v1` stores `on` or `off`; denied storage falls back to session behavior.

Reduced-motion preference always disables physics, including when an older saved preference says on. The toggle reflects this constraint and is disabled while it applies. The field uses time zero and stops continuous rendering. Hidden tabs stop the controller frame loop and renderer; returning resets the clock delta to avoid a simulation jump. Page exit aborts listeners and destroys resources; persisted-page restoration initializes once again.

## Textmode and fallback

`indexField.ts` dynamically imports the installed `textmode.js` infrastructure only for the index. It uses grayscale `/`, `|`, and backslash glyphs, coherent wind, fixed density, and depth-dependent brightness. The render buffer is capped at 960 by 540, font size 10, and 24 frames per second. Character operations are bounded by this grid; no physics engine or new rendering dependency is installed.

A server-rendered decorative character field is visible until the first successful rendered frame. Import/WebGL/initialization/draw failure or context loss keeps/restores that static field. Reduced motion retains a static frame; no-JavaScript users retain the preformatted field and working links. Navigation does not depend on renderer availability. Field contents are hidden from assistive technology. Hardware appearance, actual GPU cost, and atmospheric acceptance need browser review; unit tests simulate renderer boundaries.

## Audio preferences and assets

`audioPreferences.ts` retains authored gains and multiplies them by the relevant preference. Defaults are interface 100%, ambience 100%, and global mute off. At interface 100%, shared rollover/release/deny remain 0.2/0.25/0.25; Contact 0.3, Scout 0.17, 404 effects/music 0.3/0.16, and fiat's authored default gain remain intact. Page-specific sounds, including the 404 music, are treated as the interface mix; only index wind belongs to the ambience mix.

The small audio disclosure contains interface and ambience sliders, global mute, and reset-to-defaults. Settings persist under `phoxy.audio.v1`, apply across routes and open tabs, and tolerate malformed/denied storage. Reset restores the original mix; it does not reset physics. Weak references update live audio elements without retaining completed Scout players. Existing sound activation, event eligibility, deduplication, and page controllers remain intact.

There is **no approved wind asset** in this checkout. `indexAmbience.ts` therefore has `WIND_ASSET = null` and allocates no wind player. The panel states this explicitly. No replacement sound was downloaded, generated, or redistributed. To enable ambience later, the owner must approve the asset, its redistribution permission, loop boundaries, and authored gain. The provisional wind gain is 0.15 pending asset-specific listening review.

With an approved asset configured, the index creates one looping player after eligible trusted input (never hover or synthetic input), fades gain changes at 0.12 gain units per second, pauses while hidden, and releases source/listeners/frame work on exit. First load is silent. Browser play rejection remains nonfatal and can be retried by a later valid interaction. Loop seamlessness and click-free boundaries depend on the approved file and have not been audibly verified.

## Validation and review

Run `npm run check`, a credential-suppressed production build, the existing application suites, and `node --test tests/indexAtmosphere.test.mjs tests/siteStructure.test.mjs`. Set `SITE_TEST_URL` to a credential-suppressed local background server to include the five-route HTTP checks. Run the Wiki validator before committing. No payment/backend or Wiki automation code changes are needed.

Focused regressions cover bounded physics at varied frame intervals, reduced motion, independent gains, mute/reset/storage, trusted activation, absent asset behavior, fades and cleanup, duplicate controller initialization, and Textmode lifecycle through synthetic boundaries. They do not establish artistic acceptance, actual browser rendering, audible mix, or target-device performance. The browser access host was unavailable during implementation; no screenshot-based acceptance is claimed.

All five routes and the accepted About/Links/Support navigation sequence remain in place. No forum backend, account service, Discourse, PSS, payment redesign, or unrelated page redesign is included.

Related: [Index and Fox Space foundation](Index-and-Fox-Space), [Design system](Design-System), [Architecture](Architecture), [Testing and validation](Testing-and-Validation).
