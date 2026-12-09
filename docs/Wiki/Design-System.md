# Design system

The site uses a monochrome base, large typography, thin rules, procedural text/canvas visuals, and sound feedback. There is one global palette and no user-selectable theme or theme persistence.

## Styles and typography

`src/styles/global.css` imports Tailwind v4 with `@import "tailwindcss"` and defines shared variables:

| Token | Baseline value or purpose |
| --- | --- |
| `--color-bg` | `#000` |
| `--color-fg`, `--color-border` | `#fff` |
| `--color-hover` | White at 8% opacity |
| `--load-enter-distance` | `12px` |
| `--load-enter-duration` | `320ms` |
| `--visual-enter-delay` | `260ms` |
| `--visual-enter-duration` | `360ms` |

The layout loads Inter Variable for body text, Space Grotesk Variable for headings, and Adwaita Mono at weights 400/700 for technical labels. Regular Phosphor icons use `ph ph-*` classes. Fonts and icon assets are installed dependencies rather than remote font services.

Use the existing font assets according to this convention:

| Typeface | Use |
| --- | --- |
| Space Grotesk Variable | Structure and interface: headings, navigation, buttons, menus, tabs, labels, settings, interactive controls |
| Inter Variable | Reading content: body text, paragraphs, articles, descriptions, documentation, explanations |
| Adwaita Mono | Code, technical content, numerical readouts, and deliberate identity or artistic typography |

The index heading `Phoxy / Fox` intentionally remains Adwaita Mono. Its navigation and audio labels use Space Grotesk; percentages use Adwaita Mono. Global interface defaults reuse existing font imports without adding assets or duplicate font declarations. Explicit artistic/technical treatments can override these defaults. Inter remains the content default rather than the interface default.

CSS is split between imported global/page/feature styles and scoped `<style>` blocks. Large headings use `clamp()`, tight tracking, and `.lens-text` treatments. Components may define local colors; procedural renderers have their own palettes. Responsive rules are feature-specific, commonly using a 700px breakpoint. Avoid treating that value as a universal layout abstraction.

## Motion and progressive behavior

The layout adds `.js` before paint, then `.page-ready` at DOM readiness after two animation frames. `.load-enter` and `.visual-enter` regions participate in separate entrance timings. Without JavaScript, the shared entrance classes do not hide content; payment forms and panel navigation still require JavaScript.

Reduced-motion handling appears in styles and individual controllers. Work reel inertia stops, gallery transitions are suppressed, and several visuals render reduced/static behavior. Codec dialogue still rotates every six seconds, with the fade removed. There has been no comprehensive reduced-motion or accessibility certification. The animated About GIF is a separate asset and is not stopped by these controller branches.

## Shared audio

`src/scripts/uiSounds.ts`, imported by the layout, delegates events for links, buttons, custom button roles, and native radio/checkbox choices and labels. It maintains independent rollover, release, and deny players using assets in `public/audio/ui/`.

Rollover volume is 0.2; release/deny use 0.25. Label forwarding is deduplicated. Release eligibility is checked in capture before local handlers disable controls. Repeat activation of the same control coalesces while its cue plays; a different control may replace that cue. Touch hover, `.scout-button`, and `data-ui-sound="off"` are excluded as applicable. Scout, contact, fiat, and 404 controllers also own specific audio.

Playback can be blocked by browser policies. Shared audio preferences provide global mute and independent volume multipliers while preserving authored gains. Audio tests cover event behavior; loudness and output-device balance require listening checks.

Sources: [global CSS](https://github.com/Haru3S/phoxy-web/blob/a9822a1/src/styles/global.css), [layout](https://github.com/Haru3S/phoxy-web/blob/a9822a1/src/layouts/Layout.astro), [UI sound controller](https://github.com/Haru3S/phoxy-web/blob/a9822a1/src/scripts/uiSounds.ts), [historical audio notes](https://github.com/Haru3S/phoxy-web/blob/a9822a1/docs/ui-audio.md).

Related: [Components](Components), [Testing and validation](Testing-and-Validation).

## Interaction-gated audio

Shared UI audio waits for trusted primary pointer input, keyboard input, or native click; passive hover cannot unlock it. Preloading is permitted without playback. Authored gains remain 0.2 rollover and 0.25 release/deny. One controller per document prevents duplicate binding; synchronous/asynchronous playback failures do not block controls.

## Animation and interaction references

See [Textmode and character animations](Textmode-Animations) for renderer ownership, lifecycle differences, resource limits, and validation.

## Audio preferences and optional ambience

The audio disclosure provides independent interface and ambience volume, global mute, and reset. Native range inputs preserve keyboard and touch operation. Escape closes the panel and returns focus. Reset restores both volumes to 100% and mute off without changing physics.

Preferences persist under `phoxy.audio.v1`, synchronize across routes and tabs, tolerate unavailable or malformed storage, and update registered players through weak references. At 100%, existing authored gains remain unchanged. Playback still requires trusted interaction; browser playback failures remain nonfatal.

The owner-supplied `public/audio/ambience/wind.webm` loops on the homepage through the
existing ambience bus, with authored gain 0.15. It is a local 48 kHz stereo Opus
recording, approximately 193.294 seconds, copied unchanged. Playback starts only after
trusted interaction, fades with ambience/mute changes, pauses while hidden and releases
media resources on exit. Audio remains independent of navigation wind and reduced-motion
settings; there is no audio-envelope modulation of grass yet.

## Page transitions and asset loading

The site retains native full-document navigation. `pageTransitions.ts` fades eligible same-origin page links before navigating; it does not swap DOM trees or introduce a client router. Same-page anchors, modified clicks, downloads, external links, query-bearing/payment links and forms retain native behavior. `data-no-transition` opts a link out. Reduced motion and unsupported CSS transitions bypass departure interception. History restores reset stale state; persisted pages receive an arrival fade without replaying document initialization. Recovery timers prevent canceled or stalled navigation from permanently obscuring the document. Destination reveal starts at DOM readiness, without waiting for images, fonts, or procedural renderers. Existing page entrance classes remain separate.

`SkeletonImage.astro` and `skeletons.ts` provide loading/ready/unavailable states for gallery images. Width/height and aspect ratio reserve space immediately. Gallery metadata is read from existing local public assets at build time; asset URLs and lazy loading remain unchanged. A 150ms threshold prevents quick-request flashes, and IntersectionObserver limits placeholder animation to visible elements. Successful decode reveals the image immediately; errors expose a concise unavailable state and stop loading feedback. Cleanup cancels timers/observers and ignores stale async completion; history restoration initializes once again. JavaScript-free operation retains ordinary images and alt text. Reduced motion disables pulse/reveal animations.

Use the component for real pending image content with known dimensions, preserving responsive image attributes. Do not apply it to Textmode/WebGL backgrounds, whole pages, ordinary text, or empty decorative regions. Projects currently have no image thumbnails; server-rendered support data has no independent client loading state, so neither gets artificial skeletons. Audio settings remain index-only; saved preferences apply on every route. Inactive wind/mute controls retain their original icon geometry with muted foreground intensity, and remain interactive unless explicitly disabled by reduced motion.
