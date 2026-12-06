# Conditional Fox Space acceptance matrix

Choose rows for the changed boundary and current owner acceptance requirements. A skill
or documentation-only task needs structural/discovery/preservation checks, not application
imports or a full runtime suite. Read [tool effects](../../../../fox-space/DEVELOPMENT.md)
before running helpers. Commands and paths below are relative to the repository root.

| Changed boundary | Meaningful evidence | Limits to report |
| --- | --- | --- |
| Skills/documentation | Validate YAML/name/description, structure, local references, provenance/license, secret/path hygiene; observe Codex discovery at root and `fox-space`; check representative routing and unrelated Astro exclusion. | Structural success does not establish discovery, implicit selection or actual invocation. Label each separately. No app modification is needed. |
| Theme generation/CSS/assets | Relevant checks in `fox-space/tests/visual_test.py`, generator/lint validation when authorized; inspect generated diff. `dev/verify_visual.rb` can check imported runtime state. | Source/token assertions and baked CSS do not establish rendered contrast, accessible controls or browser startup. Lint/build may write files. |
| Preference logic | `node --test fox-space/tests/preferences.test.mjs`; affected native acceptance tests for initialization, invalid storage, updates and route transitions. | Isolated tests do not prove native module exports, DOM lifecycle or member selection persistence. |
| Component initialization/imports/outlets/icons | `python fox-space/dev/visual_browser.py` in the established Linux runtime, with component enabled outside safe mode; affected tests in `fox-space/themes/fox-space-component/test/`. Where practical reproduce the original exception in an isolated negative control, then demonstrate the fix. | Native QUnit uses acceptance fixtures. It does not prove live database mutation, complete GPU behavior or owner visual acceptance. Missing browser/runtime is blocked, not a pass. Never inject a broken component into the owner's live session just to obtain a negative control. |
| Artwork/lifecycle | Browser route entry/exit, teardown, repeated navigation, static/off, OS reduced motion, unavailable renderer/context, module-load failure, bounded resources and independent preferences. | DOM fixtures and mocked renderers do not establish real WebGL rendering. Inspect actual canvas/artwork and console when supported. |
| Native configuration/backend | Relevant pinned JS/RSpec guidance/tests, authorized local runtime checks and before/after preservation evidence. Use `manage.py test` or `dev/runtime_smoke.py --persisted` only with existing valid state and appropriate scope. | Live HTTP 200/API/assets do not establish frontend execution. Helpers may write generated configuration; default smoke execution uploads data. |
| Authorized theme/default import | Use preservation-aware helper appropriate to the scope. Compare content/identity/restrictions, existing theme IDs/attachments/default, native member selections and independent preferences. Check all affected themes. | Component-only repair does not authorize reimporting nine themes. Counts alone do not prove every content byte or every member preference is unchanged. |
| Owner browser review | Actual enabled-component homepage, category and discussion routes; normal console; desktop 1920x1080, smaller desktop and mobile. Review native composer/search/profile/admin where affected. | Safe-mode captures and synthetic mockups do not qualify enabled operation. Mark unavailable device/browser/owner review explicitly. |

## Visual and interaction review when affected

- Preserve all nine palette identities and OLED Tangerine default. Check both native
  selection persistence and fallback; do not migrate theme IDs for a palette test.
- Exercise compact/standard/cozy independently of reading text scaling, motion and artwork
  choices. Verify local fonts and Phosphor sprite/icon loading, square geometry and avatars.
- Measure actual rendered text/control contrast and required boundaries, visible/unobscured
  focus, keyboard semantics/order, target sizes, zoom/reflow and OS reduced motion. Static
  semantic token ratios alone do not establish WCAG 2.2 AA conformance.
- Keep native topic actions, search, navigation and composer functional. Test changed
  outlets through route transitions and initial load, including missing preferences.

## Evidence format

Record core/source revisions, task scope, exact commands, environment, result and important
state changes without private values. Distinguish **passed**, **failed**, **blocked** and
**skipped**, and separate automated fixtures, live local evidence and owner review. Cite
the regression being prevented, not only the number of assertions. Re-run broader checks
only for changed scope, a failure or an unresolved concern. Passing checks does not grant
publication, commit, milestone completion or access beyond current owner authorization.
