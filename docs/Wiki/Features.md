# Features

This inventory describes source behavior, not live service availability. Payment details are centralized in [Support payments](Support-Payments).

## Portfolio and creative work

The static index provides About Me, Fox Space, and Support navigation. Fox Space is an under-development placeholder; the portfolio at `/about` composes the existing independent sections. `hero.ts` controls layered image movement, the down-scroll action, and a random Scout voice-line button. Projects render numbered rows from `src/data/projects.ts`. Work entries come from `src/data/work.ts`; five copies form a draggable, looping horizontal reel with arrow pushes and inertia, implemented inside `Work.astro`.

The gallery sorts `src/data/gallery.ts` by creation date, newest first, and maps entries to lazy-loaded images. Size values are `square`, `wide`, `tall`, and `large`; absent size defaults to `square`. Hover or keyboard focus expands a tile and reveals metadata; larger tiles also show alt text in their caption. `galleryEdges.ts` adjusts expansion origins at the gallery edges. There is no upload, lightbox route, or gallery database.

## Interests and procedural visuals

Games and hobbies use duplicated lists with CSS reel movement. Codec serializes repository dialogue into JSON, displays its first line in HTML, and advances every six seconds in the browser. Its PTT, tuner, and memory controls are intentionally unavailable.

The sunset renderer uses the existing depth-parallax artwork; LoveField renders moving text and a reactive canvas field from `loves` data. The links renderer is a rotating, pointer-distorted textmode torus, despite the page's older “ASCII galaxy” label. The support visual is a procedural koi pond. Contact and 404 visuals use native canvases. These renderers are local effects, not streams from external services.

## Contact and links

The contact clock displays both 24-hour and 12-hour `America/Chicago` time, including the time-zone abbreviation, and refreshes every 30 seconds. “Email Me” opens a native dialog whose fields are read-only. Submission is blocked; the useful action copies the configured contact address through the Clipboard API with an older `execCommand` fallback. No message is sent and no contact data is persisted by a backend.

`src/data/links.ts` sorts links by type priority, then case-insensitive name comparison. `LinkCard.astro` opens destinations in a new tab with `noopener noreferrer`. Desktop link/support panels have scroll fades and down-scroll affordances; smaller screens use their responsive layouts.

## Supporter views

Recent sorts valid ledger contributions by time and substitutes “Anonymous” when identity cannot be public. Total combines approved public names ignoring case and ranks aggregate amounts. Amount ranks individual approved named contributions. Anonymous contributions appear in Recent with amount/date/source, but do not appear in Total or Amount. These are display rules, not authentication.

The board is rendered when `/support` is requested. Browser code changes tabs and relative times, not ledger data; there is no polling refresh. An unavailable read and a successful empty read have different messages.

## Error page

The custom 404 supplies a home link, a procedural rotating grid, text corruption, and an interactive error trigger supporting pointer and keyboard activation. Activation also starts its music behavior. This does not add application logging, an error-report API, or a monitoring dashboard.

Sources: [portfolio](https://github.com/Haru3S/phoxy-web/blob/main/src/pages/about.astro), [browser controllers](https://github.com/Haru3S/phoxy-web/tree/a9822a1/src/scripts), [work reel](https://github.com/Haru3S/phoxy-web/blob/a9822a1/src/components/work/Work.astro), [supporter display](https://github.com/Haru3S/phoxy-web/blob/a9822a1/src/components/support/SupporterDisplay.astro).

Related: [Pages and routing](Pages-and-Routing), [Design system](Design-System), [Data management](Data-Management).

## Index atmosphere and shared audio preferences

Version 1.1.0 was accepted by the owner. The open 1.2.1 refinement cycle supersedes the static index presentation and deferred audio-preference descriptions above. See [Index atmosphere](Index-Atmosphere) for the current field, physics, controls, asset status, lifecycle, validation commands, and fallbacks. Existing portfolio and support behavior remain unchanged apart from authored-gain audio preference integration.
