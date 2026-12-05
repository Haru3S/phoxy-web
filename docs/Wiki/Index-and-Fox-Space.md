# Index and Fox Space foundation

The owner accepted version `1.1.0`. This page retains the structural-cycle record. The index presentation is superseded by [Index atmosphere](Index-Atmosphere), the open `1.2.2` refinement cycle; the accepted routes and navigation remain unchanged.

| Route | Purpose |
| --- | --- |
| `/` | Static index, centered personal heading, About Me / Fox Space / Support links |
| `/about` | Relocated personal portfolio, retaining hero, artwork, interests, interactions, and audio |
| `/fs` | Fox Space (FS), future community forum; under-development placeholder only |
| `/links` | Existing links and visual with revised shared navigation |
| `/support` | Existing support methods, payment behavior, and supporter board |

The index and FS use ordinary anchors and remain useful without JavaScript, animation, or audio. Existing layout typography and shared GUI audio are reused. `entrance.css` defines a black, monochrome presentation, horizontal desktop navigation, a stacked layout at 600px, and visible keyboard focus. Portfolio components/styles are retained. Contact anchors now point to `/about#contact`, and the portfolio has unique section IDs and a `top` target. The primary sequence is Home -> About -> Links -> Support -> Home. About navigation rows are Home (`/`), Contact (`/about#contact`), Links (`/links`); Links rows are Support (`/support`), About (`/about`); Support rows are Links (`/links`), Home (`/`). Matching icons use house, envelope-simple, link, tip-jar, and user from the existing Phosphor system. Support is the terminal primary destination with a direct return to the index. Dedicated support actions and API return URLs are unchanged. No canonical URL was previously configured, so none is invented. Old external root-hash bookmarks need updating.

## Audio boundaries

The document-delegated controller initializes once per document and does not attempt playback on load or passive rollover. Trusted primary pointer interaction, keyboard input, or native click unlocks playback. Browser autoplay policies still apply, and navigation never waits for shared audio. Assets and tuned volumes remain unchanged. Page-specific audio handlers are preserved.

Deferred requirements: index-only looping wind, independent interface/ambience gains, global mute, persisted settings, reset defaults, and ambience lifecycle/transitions. Future 100% gain must mean the authored mix, not raw maximum amplitude. No ambient asset, preference UI, or persistence is added in this cycle.

## Development checks and next cycle

Run `npm run check`, the isolated application suites (including `tests/uiSounds.test.mjs`), and a production build with service credentials suppressed as described in [Testing and validation](Testing-and-Validation). Then run `node --test tests/siteStructure.test.mjs` against generated static HTML and `python -B .github/scripts/wiki_sync.py validate`. The Wiki synchronization workflow is unchanged.

The structure suite's HTTP check additionally requires `SITE_TEST_URL` pointing to a local background Astro server; without it that test is skipped. Suppress service credentials when starting that server, use `astro dev --background`, and stop it with `astro dev stop` afterward. Static HTML tests verify ordinary anchors and focus/responsive CSS contracts; they do not simulate browser painting, keyboard interaction, or disabled JavaScript.

Manual owner acceptance remains necessary for desktop/mobile composition, keyboard traversal/focus, audible levels through actual output devices, browser input policies, and portfolio interactions. Automated tests do not constitute owner design approval or live payment verification. A local completion report is retained under ignored `docs/reports/`.

The next intended cycle refines the index composition, Textmode presentation, subtle independent movement, and wind ambience once the owner supplies its asset and accepts this foundation. No forum services, Discourse, accounts, databases, moderation tools, PSS, Patreon linking, or payment changes are part of this cycle.

Sources: [index](https://github.com/Haru3S/phoxy-web/blob/main/src/pages/index.astro), [portfolio](https://github.com/Haru3S/phoxy-web/blob/main/src/pages/about.astro), [Fox Space](https://github.com/Haru3S/phoxy-web/blob/main/src/pages/fs.astro), [shared audio](https://github.com/Haru3S/phoxy-web/blob/main/src/scripts/uiSounds.ts).

Related: [Pages and routing](Pages-and-Routing), [Architecture](Architecture), [Design system](Design-System), [Development workflow](Development-Workflow).
