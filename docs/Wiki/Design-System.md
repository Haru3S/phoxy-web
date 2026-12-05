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

Version 1.2.1 establishes this convention for new and directly related work:

| Typeface | Use |
| --- | --- |
| Space Grotesk Variable | Structure and interface: headings, navigation, buttons, menus, tabs, labels, settings, interactive controls |
| Inter Variable | Reading content: body text, paragraphs, articles, descriptions, documentation, explanations |
| Adwaita Mono | Code, technical content, numerical readouts, and deliberate identity or artistic typography |

The index heading `Phoxy / Fox` intentionally remains Adwaita Mono. Its navigation and audio labels use Space Grotesk; percentages use Adwaita Mono. Global interface defaults reuse existing font imports without adding assets or duplicate font declarations. Explicit artistic/technical treatments can override these defaults; this patch does not redesign unrelated pages. Inter remains the content default rather than the interface default.

CSS is split between imported global/page/feature styles and scoped `<style>` blocks. Large headings use `clamp()`, tight tracking, and `.lens-text` treatments. Components may define local colors; procedural renderers have their own palettes. Responsive rules are feature-specific, commonly using a 700px breakpoint. Avoid treating that value as a universal layout abstraction.

## Motion and progressive behavior

The layout adds `.js` before paint, then `.page-ready` after load and two animation frames. `.load-enter` and `.visual-enter` regions participate in separate entrance timings. Without JavaScript, the shared entrance classes do not hide content; payment forms and panel navigation still require JavaScript.

Reduced-motion handling appears in styles and individual controllers. Work reel inertia stops, gallery transitions are suppressed, and several visuals render reduced/static behavior. Codec dialogue still rotates every six seconds, with the fade removed. There has been no comprehensive reduced-motion or accessibility certification. The animated About GIF is a separate asset and is not stopped by these controller branches.

## Shared audio

`src/scripts/uiSounds.ts`, imported by the layout, delegates events for links, buttons, custom button roles, and native radio/checkbox choices and labels. It maintains independent rollover, release, and deny players using assets in `public/audio/ui/`.

Rollover volume is 0.2; release/deny use 0.25. Label forwarding is deduplicated. Release eligibility is checked in capture before local handlers disable controls. Repeat activation of the same control coalesces while its cue plays; a different control may replace that cue. Touch hover, `.scout-button`, and `data-ui-sound="off"` are excluded as applicable. Scout, contact, fiat, and 404 controllers also own specific audio.

Playback can be blocked by browser policies. There is no global mute preference in the baseline. Audio tests cover event behavior; historical loudness measurements are retained separately and were not repeated during documentation work.

Sources: [global CSS](https://github.com/Haru3S/phoxy-web/blob/a9822a1/src/styles/global.css), [layout](https://github.com/Haru3S/phoxy-web/blob/a9822a1/src/layouts/Layout.astro), [UI sound controller](https://github.com/Haru3S/phoxy-web/blob/a9822a1/src/scripts/uiSounds.ts), [historical audio notes](https://github.com/Haru3S/phoxy-web/blob/a9822a1/docs/ui-audio.md).

Related: [Components](Components), [Testing and validation](Testing-and-Validation).

## Static entrance and interaction-gated audio

The index and Fox Space placeholder use entrance.css: OLED black, centered Space Grotesk heading, Inter body text, Adwaita Mono labels, and ordinary links. Desktop uses three columns; screens at 600px or below stack links. Focus outlines remain visible. These pages use no entrance-animation classes, procedural background, floating motion, or ambience.

Shared UI audio waits for trusted primary pointer input, keyboard input, or native click; passive hover cannot unlock it. Preloading is permitted without playback. Authored gains remain 0.2 rollover and 0.25 release/deny. One controller per document prevents duplicate binding; synchronous/asynchronous playback failures do not block controls. See [Index and Fox Space](Index-and-Fox-Space) for deferred audio work.

## Index atmosphere and shared audio preferences

Version 1.1.0 was accepted by the owner. The open 1.2.2 refinement cycle supersedes the static index presentation and deferred audio-preference descriptions above. See [Index atmosphere](Index-Atmosphere) for the current field, physics, controls, asset status, lifecycle, validation commands, and fallbacks. Existing portfolio and support behavior remain unchanged apart from authored-gain audio preference integration.
