# Fox Space development boundaries

**Retired 2026-12-09.** Fox Space's Discourse development is discontinued. Its source,
skills and history are preserved on `feature/fox-space`; do not merge the implementation
into `main`, restart development or advance its milestones without a new owner request.
Foxtrot replaces it as a private community on hosted Stoat. No Stoat fork or self-hosted
infrastructure is planned; no Foxtrot implementation is part of this retirement.

The guidance below is historical. Runtime volumes, native checkout, private credentials,
backups and ignored reports remain machine-local and are not transferred by Git.

Fox Space is the native Discourse application in this repository. The Astro website is
a separate surface. Current owner instructions define the branch, milestone, permitted
changes and review boundary; this document does not grant deployment or migration rights.
Preserve existing uncommitted work before editing. Community discussion, privacy,
individual autonomy and equal social footing take priority over commercialization.

The [milestone ledger](MILESTONES.md) records accepted development scope. The
[1.4.1 qualification record](QUALIFICATION-1.4.1.md) separates completed visual
checks from outstanding release requirements; local finalization does not grant
publication or migration authority.

## Authoritative source and isolation

The repository owns `themes/`, `plugins/`, `tests/`, `dev/`, `compose.json` and
[`upstream.lock.json`](upstream.lock.json). Resolve the managed Linux/WSL checkout through
`dev/manage.py`: `FOX_SPACE_WORKSPACE` overrides the portable default
`$HOME/.local/share/phoxy-web/fox-space`; the native checkout is its `upstream` directory.
Do not create a second application or treat generated runtime files as authoritative.
Verify the checkout HEAD against the lock and inspect applicable upstream instructions.
Use the [source index](PLATFORM-REFERENCES.md) for relevant pinned guidance.

Keep the existing loopback-only ports, local database/Redis, development-only container,
disabled public registration and outbound email, captured local mail, supervised app and
single worker. Preserve content, administrator identity, fixtures, theme IDs, selections
and native volumes. Resolve identities through existing fixture tooling, never hardcoded
account values. Private credentials remain in managed runtime storage; never copy them
into instructions, logs, reports or tool output. Do not widen network/scopes or provision
host infrastructure to work around missing access.

## Tool effects

Run managed runtime commands inside the established Linux/WSL environment. Commands below
are relative to the repository root. Inspect their current source before use; this table
describes the reviewed implementation, not a promise that future versions are read-only.

| Tool | Relevant effect and boundary |
| --- | --- |
| `python fox-space/dev/manage.py validate` | Checks lock/Compose policy without starting services or writing runtime configuration. |
| `manage.py prepare` | Fetches the pinned native checkout when absent and copies the foundation plugin. Does not overwrite a differing checkout/plugin. |
| `manage.py config` | Checks Docker configuration **and writes generated Compose configuration** in the managed workspace. Most other Compose-backed helpers also generate this file. |
| `manage.py up`, `initialize`, `start` | Start services/mail capture; install dependencies and create/migrate the database; enforce restrictions and supervise app/worker, respectively. These are state-changing operations. |
| `manage.py stop` | Quiesces app/database and stops services, retaining volumes. A restart is an operational change. |
| `manage.py admin`, `qualify` | Can create an administrator or fixtures and import themes. Not routine read-only qualification. |
| `manage.py test` | Runs `dev/verify.rb` against existing runtime state; inspect prerequisites and service checks first. |
| `dev/visual.rb` | Imports the shared component and nine themes, selects their schemes and sets the Fox Space default; checks content/identity preservation. Not a component-only repair tool. |
| `dev/update_visual_component.rb` | Updates the recorded existing component, checks baking/source equality and preservation, and refreshes distributed stylesheet metadata for cross-process runner imports. Use only when a runtime import is authorized. |
| `dev/build_visual.py`, `dev/lint_visual.sh` | Rebuild generated authoritative assets; lint uses a native working copy and can copy formatted files back. Inspect options before invoking. |
| `dev/visual_browser.py` | Runs native theme QUnit boot/navigation tests using existing fixture resolution; its Compose helper writes generated configuration. Requires an available browser/runtime. |
| `dev/runtime_smoke.py` | Exercises live local HTTP/API. Default execution creates an upload and updates fixture state; `--persisted` reuses the recorded upload. Neither mode proves frontend rendering. |
| `dev/configure_community.rb` | Applies the owner-approved category input, OLED Tangerine default and native category rows. Creates native About topics; never deletes content or edits users. Requires existing isolation and Latest. See [category/appearance operations](COMMUNITY-CONFIGURATION.md). |
| `dev/verify_community.rb` | Read-only hierarchy, introduction, local-pin and category ACL checks; ordinary-member Guardian uses an unpersisted role fixture. |
| `dev/refinement_metadata.rb`, `dev/refinement_browser.cjs` | Resolve native routes and qualify the real enabled component with a fresh authenticated context. Uses the existing private login; creates a session and captures, blocks content/account writes. Does not operate the owner's browser profile. |
| `dev/refinement_browser.cjs --final-corrections` | Runs affected native header/category/density and actual default-framebuffer tests through `dev/qualify_visual_corrections.cjs`. Failure cases deliberately block the artwork asset, lose its context or simulate unavailable/unverifiable WebGL in the private browser only. Does not change server configuration. `--corrections-interactions-only` repeats only interaction/fallback checks. |

No setup, import, restart or fixture recreation is implied by a documentation or skill
validation task. Use existing targeted tests where they provide meaningful evidence.
See the [qualification matrix](../.agents/skills/fox-space-qualification/references/acceptance-matrix.md).

## Mechanism and authorization

Choose mechanisms in this order:

1. Native configuration.
2. Native functionality and supported theme customization.
3. Supported extensions and plugins.
4. Custom engineering only for a justified gap.

Fox Space is a customized Discourse community, not a replacement implementation of
Discourse. Avoid upstream core modifications, unnecessary dependencies, duplicated
systems and excessive maintenance obligations. Discussions, navigation, search,
composer, profiles and administration should retain native behavior. Structural
customization is selective, especially homepage/category presentation; the
[visual contract](VISUAL-FOUNDATION.md) preserves the accepted foundation.

The owner-approved consolidation direction targets OLED Tangerine (dark/default)
and Sandstone (light), with one shared implementation. The
[consolidation study](NATIVE-CONSOLIDATION.md) separates that direction from the
still-installed nine-theme compatibility state and pending migration decisions.
Seven other palettes have a frozen [design archive](archive/palettes-1.4.1/README.md).
Do not silently convert member choices or change category hierarchy to match a
presentational grouping. The earlier 1.4.1 finalization commits remain intact.

For MCP community setup/configuration, retrieve `discourse_get_setup_guide` first when
available. Verify administrator access, granted scopes and exposed tools separately.
An absent tool is not permission to broaden credentials. Existing local tools are an
alternative only within the owner's authorized local task.

Do authorized reversible work without redundant approval prompts. Categories, branding,
registration/legal content, recognition/social systems, palette architecture migrations,
Blocks experiments and external installations require their own applicable owner scope;
do not infer them from a visual or runtime repair. Future explicit owner instructions can
change these decisions. Passing checks does not authorize committing, publishing or
advancing a milestone reserved for owner review.
