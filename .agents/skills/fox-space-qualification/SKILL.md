---
name: fox-space-qualification
description: Test, diagnose regressions, review runtime or visual behavior, or prepare Fox Space Discourse changes for owner review. Use for Fox Space evidence and acceptance checks; not unrelated Astro, payment, deployment, or other-project validation.
---

# Fox Space qualification

1. Identify the changed boundary, current owner acceptance requirements and preserved
   worktree/runtime state. Choose meaningful affected checks from the
   [acceptance matrix](references/acceptance-matrix.md); do not run every suite by default.
2. Use existing helpers and the relevant pinned testing guidance from the
   [reference index](../../../fox-space/PLATFORM-REFERENCES.md). Inspect command effects
   before running them. A test request does not automatically authorize theme imports,
   fixture creation, service restarts, package installation or database changes.
3. Separate static/lint/compile, isolated logic, native browser acceptance fixtures,
   live local service/data checks and owner UI/accessibility review. Mark failed, blocked
   and skipped checks explicitly. Never claim browser health from HTTP 200 or baking.
4. For frontend startup changes, execute `fox-space/dev/visual_browser.py` in the managed
   native environment, with the component enabled and outside safe mode, plus affected
   behavior tests. Reproduce the original failure when practical and verify the fix.
   Missing browser support is a blocked check; acceptance fixtures are not live data or
   GPU qualification. Avoid modifying the owner's instance merely to produce a negative
   control when an isolated reproduction suffices.
5. Assess affected themes/defaults, preferences, native controls and route cleanup. Check
   actual rendered accessibility and responsive behavior where relevant. Static color
   pairs are not complete WCAG evidence; safe-mode or simulated images are not enabled-
   component screenshots. Preserve reading text size across densities.
6. Report exact revisions, change scope, command/results, environment, preserved state,
   missing evidence and owner decisions. Keep credentials/private account values out of
   output. Do not infer commit, release, publication or milestone acceptance from passing
   tests; follow the current owner's completion boundary.

Diagnose the actual failing layer before proposing a fix. A missing browser export does
not justify removing the visual foundation or reconstructing native interfaces. Route
environment repair to [development](../fox-space-development/SKILL.md), and visual changes
to [theming](../fox-space-theming/SKILL.md), only when the task needs those responsibilities.
