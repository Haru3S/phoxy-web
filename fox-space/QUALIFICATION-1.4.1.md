# Fox Space 1.4.1 qualification record

This durable summary records the accepted final corrective pass and local milestone
finalization on 2026-12-06. It distinguishes completed development checks from
remaining release work. Platform pin:
`b69b9c02e63f78d44c1598919081d0e6406abf4f`, with the development image digest in
[upstream.lock.json](upstream.lock.json). No core revision or dependency upgrade
was needed for finalization.

## Repairs and accepted behavior

The original component boot failure imported the unavailable package root
`@ember/render-modifiers`. At this pin, the runtime module broker exposes the
individual default modifier modules instead. Imports now use
`@ember/render-modifiers/modifiers/did-insert` and
`@ember/render-modifiers/modifiers/will-destroy`. The error was corrected, not
hidden; native boot/navigation regression coverage exercises the eager imports.

The final corrective pass retains native category components while removing
duplicated mobile rules/margins and nested table spacing. One category boundary
remains, with Compact/Standard/Cozy spacing. Inactive header icons use transparent
surfaces; hover, pressed and keyboard-focus states remain visible, with 44px
targets and a wordmark that fits at 320 CSS pixels.

The sunset is explicitly temporary. Textmode 0.18.0 `setup()` registers a callback;
its returned promise does not prove initialization or painting. Readiness waits
for that callback, and the static fallback stays until the actual default
framebuffer contains foreground pixels. Sampling restores GL state. Unpainted
setup/resize expires after eight seconds; failures retain static art. A dedicated
owned canvas prevents failed construction from leaving an orphan canvas. Hidden
hosts pause without invalid tiny-grid resizing. Component teardown releases
timers, animation frames, observers, listeners and renderer resources. Effective
motion preferences are checked at frame boundaries as well as on events.

The targeted importer also clears native distributed stylesheet metadata:
runner-local `clear_regex` key enumeration did not reliably invalidate the web
process cache. Stored/baked source equality alone did not prove served CSS.
Browser computed-style assertions cover the resulting native geometry.

## Completed evidence

| Evidence class | Observed result and scope |
| --- | --- |
| Native theme QUnit | 2 tests passed, zero failures or deprecations. Real module broker, supported outlets, controls and route lifecycle; browser-local mocked content. The QUnit view loads core CSS with `theme_id: nil`, so this does not qualify theme geometry. |
| Actual native browser | Chromium 156, normal mode, fresh authenticated context using the existing private administrator. 102 native checks, 30 captures, 23 focused checks; no unexpected component errors. No safe-mode or mocked forum data. |
| Palettes and density | All nine palettes at 1920 desktop and 390 mobile; additional OLED Tangerine and Sandstone Compact/Standard/Cozy comparisons. At 320 CSS pixels, scroll width remained 320, with five 44px header targets and no wordmark overlap. |
| Painted artwork | 18 of 18 normal desktop/mobile scenes had actual non-background framebuffer pixels, with zero paint timeouts. Initialization alone was not counted as paint. Backgrounds matched the theme. |
| Failure behavior | Real context loss plus deliberately injected asset failure, solid/unpainted readback and unavailable WebGL2 exercised static fallback/timeout cleanup. These fault simulations are separate from normal painted-scene evidence. No orphan canvas remained in the unavailable-WebGL case. |
| Motion and persistence | Actual GPU drawing stopped under OS reduced motion and explicit reduced motion, then resumed when appropriate. Density/artwork independence, storage restoration, keyboard focus and fallback controls were exercised. Preferences remain browser-local. |
| Unit/static checks | Four artwork pixel tests, three preference tests and nine foundation tests passed. Visual contrast test passed 333 semantic pairs; native ESLint, Prettier, Stylelint and affected Node syntax checks passed. Header glyph contrast measured at least 10.895:1 across the palettes. These are not full accessibility certification. |
| Native data checks | Exact category hierarchy, colors, introductions, About relationships/local pins and admin-only After Hours passed read-only verification. Ordinary-member Guardian used an unpersisted role fixture, not an ordinary-member browser login. |
| Preservation | Accounts, content, preferences, theme records and settings preserved in the corrective pass. Category configuration and all compared category-group ACL rows unchanged. Native daily statistics changed only `topics_day`, `posts_day`, `updated_at` on three existing categories; no claim of byte-identical category rows. |

The approved earlier category introduction created thirteen native About topics:
the resulting development snapshot held 17 categories, 22 topics, 25 posts and
three users. The corrective pass preserved those records, 13 theme records and
41 color schemes. The earlier native wizard topic threshold automatically set
`bypass_wizard_check`; see the configuration record rather than interpreting it
as a registration-policy change.

Local detailed evidence is under the ignored
`docs/reports/fox-space/visual-refinement/` report, including the `corrections/`
gallery, results, validation summary and raw native QUnit output. Those generated
captures/logs are owner-review artifacts, not required runtime files or committed
release evidence. This summary remains available in a clean checkout.

## Remaining release requirements

- **Native Chat 403:** the existing login request returned 403 with an untyped
  error object; investigation remains deferred. It is excluded from the claim
  of no unexpected Fox Space component errors.
- **Physical devices and browser coverage:** desktop Chromium mobile emulation
  does not establish physical mobile GPU, Safari/Firefox, touch, zoom/reflow or
  every menu/profile/composer/moderation surface on every palette.
- **Broader accessibility:** full WCAG 2.2 AA, assistive technology, forced colors
  and comprehensive keyboard/screen-reader flows remain to be reviewed.
- **Ordinary-member ACLs:** administrator/anonymous and native role-fixture
  evidence does not replace authenticated ordinary-member browser qualification.
  After Hours remains admin-only; no access expansion is authorized.
- **Permanent artwork:** the sunset and static text fallback are placeholders.
  Any dedicated 3D renderer/shader direction is a separate experiment requiring
  its own lifecycle, accessibility, preference and bounded-layout qualification.

Finalization changes documentation and local Git history only. It does not rerun
or broaden the recorded native-browser claims, modify the runtime, or certify
production readiness. See [MILESTONES.md](MILESTONES.md) for the completion boundary.

## Finalization checks

The finalization pass reran `foundation_test.py` (nine tests), `visual_test.py`
(333 contrast pairs in one test) and both Node test files (seven tests); all passed.
The native/browser results above are the reviewed corrective-pass results, not
new browser runs during documentation finalization.

Version checks matched 1.4.1 across `package.json`, both root lockfile version
fields and all ten theme/component manifests. Dependency versions, platform pin,
existing foundation plugin and infrastructure configuration remain unchanged.
All three Fox Space skills were explicitly routed/read for this task; no fresh
automatic-selection or discovery probe is claimed (see [SKILLS.md](SKILLS.md)).

Candidate-file review covered the tracked diff and new files, local Markdown
references, credential/private-key patterns, machine-specific paths, artifact
extensions and required asset licenses. Generated reports/captures, private
runtime state, backups, dependencies and caches remain excluded. No scanner
proves absence of every possible secret; the source review and explicit staging
boundaries supplement these checks. The guidance and implementation staged diffs
passed `git diff --cached --check` before their local commits. The final
documentation staged diff is checked separately before its commit.
