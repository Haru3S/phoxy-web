# Fox Space repository-local skills

Implemented within the owner-approved 1.4.1 scope on `feature/fox-space`. These are
repository instructions, not application functionality. Future tasks follow their own
owner-directed branch, version and authorization boundaries.

| Skill | Responsibility and entrypoint |
| --- | --- |
| Development | [Runtime, platform and state-preservation decisions](../.agents/skills/fox-space-development/SKILL.md) |
| Theming | [Native frontend design and supported extensions](../.agents/skills/fox-space-theming/SKILL.md), with [pinned compatibility notes](../.agents/skills/fox-space-theming/references/pinned-platform.md) |
| Qualification | [Regression checks and evidence](../.agents/skills/fox-space-qualification/SKILL.md), with a [conditional acceptance matrix](../.agents/skills/fox-space-qualification/references/acceptance-matrix.md) |

Actual folders live at repository-root `.agents/skills/` so both root and Fox Space work
can discover them. Each entrypoint has only `name` and `description` YAML metadata;
automatic selection retains Codex's default policy. No global configuration, optional
explicit-only policy, copied upstream skill or additional skill scripts were introduced.
`AGENTS.md` retains its original Astro instructions and adds a short Fox Space routing and
preservation section. Ordinary Astro work follows the existing Astro guidance.

Approved reusable findings live in [DEVELOPMENT.md](DEVELOPMENT.md),
[PLATFORM-REFERENCES.md](PLATFORM-REFERENCES.md) and the two focused references above.
The skills also use the existing [visual contract](VISUAL-FOUNDATION.md). Their functioning
does not depend on ignored research reports. Official Discourse guidance is referenced at
recorded revisions, with attribution, license context and known compatibility differences;
no external discoverable skills, components or demonstration themes were installed.

## Qualification evidence

- The bundled `skill-creator/scripts/quick_validate.py` passed for all three skill
  directories using the already available native PyYAML dependency. No package installed.
- Additional structural review checks YAML parsing, names/folders, exact local reference
  targets, unfinished placeholders and text hygiene. New instructions contain no
  credentials, private account values or machine-specific absolute paths.
- Pinned source verification checked 24 core paths against the lock revision, the core
  GPL version 2 license, and six official external source/license paths against the
  existing revision-qualified MIT source snapshot. No upstream text bodies were vendored.
- **Observed discovery:** local Codex CLI `0.174.0`, app-server `initialize` followed by
  `skills/list`, `forceReload: true`, with working directories repository root and
  `fox-space`. Each returned exactly these three Fox Space skills, enabled with `repo`
  scope, their intended metadata, and zero skill-loading errors. No agent thread/turn
  was started by this probe. The initial sandboxed probe exited before responding;
  retrying with local Codex-home access succeeded.
- Preservation checks compare SHA-256 for the 51 pre-existing modified/untracked files
  captured before implementation, excluding the intentionally appended `AGENTS.md`.
  All remain byte-identical; original Astro instruction text, version, branch and HEAD
  remain unchanged. No application import, database/API mutation, service restart or
  infrastructure operation was performed for this assignment.

## Representative routing review

These are **manual dry runs of the published descriptions and procedures**, not measured
automatic selection by an independent Codex turn. They require no application changes.

| Representative request | Selected responsibility and first action |
| --- | --- |
| Investigate a native Fox Space setting without changing it | Development: resolve the lock and inspect the setting/model and applicable pinned guidance. No configuration write. |
| Refine a Fox Space category heading | Theming: inspect the native category surface and visual contract; choose focused styling before structural replacement. Qualification only for affected behavior. |
| Diagnose the missing browser module in the shared component | Qualification for exact exception/reproduction evidence; theming for runtime export/outlet compatibility. Development only if runtime preparation/import is actually needed and authorized. |
| Qualify a palette/default change | Qualification: check affected themes, native persistence/default and preservation evidence; consult theming for the approved architecture. No implied one-theme migration or reimport. |
| Add a page or style the ordinary Astro website | None of the Fox Space skills: the descriptions exclude Astro, and `AGENTS.md` routes to existing Astro instructions. |
| Plan another Phoxel project | None: these descriptions and references are Fox Space-specific. |

**Outstanding limitation:** discovery proves availability and successful metadata loading;
it does not prove model-selected activation or invocation. No independent model-based
automatic-selection/explicit-invocation run, IDE palette observation or session-refresh
behavior was measured. Astro nonactivation is a manual routing result, not an observed
independent model trace. Validate those in an owner-directed fresh Codex session when
required; do not label them passed from `skills/list` alone.

Runtime/browser suites were not rerun for this instruction-only change. This record does
not expand earlier frontend/browser qualification claims. Existing visual foundation and
runtime repair work is preserved. Palette migration, Blocks trials, homepage/category
configuration, redesign and external installation remain separate assignments. Nothing
was committed, pushed, merged, tagged, published or accepted as milestone completion.

That boundary describes the skills implementation assignment at the time. Later
owner-authorized 1.4.1 local finalization is recorded in [MILESTONES.md](MILESTONES.md);
it does not alter skill discovery evidence or grant future publication authority.
