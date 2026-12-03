# Wiki maintenance

This page set is staged in `docs/Wiki/` for GitHub Wiki publication. The lowercase parent follows the existing `docs/` directory. `Home.md` is the entry point; `_Sidebar.md` is persistent navigation. Each subject owns its detailed explanation, with links from related subjects.

## Organization decisions

The suite retains the proposed subject pages and adds `Support-Payments.md` for the two substantial payment lifecycles and `Wiki-Maintenance.md` for publication/upkeep. Authentication has a dedicated page because the absence of accounts and the presence of signed provider callbacks are distinct trust boundaries. No page designs an unimplemented forum.

Use GitHub Flavored Markdown and extensionless Wiki page links, for example `[Architecture](Architecture)`. Use stable descriptive hyphenated filenames and keep case consistent. Use absolute GitHub repository URLs for source references so they do not depend on the separate Wiki repository's filesystem. Baseline source links resolve to application revision `a9822a1`; update the baseline and affected references deliberately when documenting later code.

The architecture diagram uses Mermaid, while its surrounding prose explains the same flow for readers without diagram rendering. There are no image or tooling dependencies needed to read these pages.

## Validation checklist

1. Trace claims from routes through components, browser scripts, shared validation, repositories, and SQL.
2. Resolve every internal Wiki target to an existing page. Verify sidebar coverage of all content pages and Home reachability; do not list `_Sidebar` as a user-facing content page.
3. Verify source URLs and inline repository paths against the documented revision. Mark illustrative filenames/placeholders as examples.
4. Check commands against `package.json`, the installed CLI, and the intended environment. Distinguish isolated tests from remote provider runners.
5. Review amounts, status transitions, privacy, fail-open/fail-closed behavior, configuration defaults, and missing operations. Do not convert a historical verification note into a current observation.
6. Search for credentials, actual database URLs, private infrastructure identifiers, raw provider payloads, absolute workstation paths, and accidental environment-file content.
7. Run `git diff --check` and review the complete tracked/new-file diff. Commit only the intended documentation and authorized support files.

There is no configured Markdown linter/link checker in the repository. The initiative used local validation without introducing dependencies. A future feature should update the existing owner page, route/API/configuration tables, and sidebar before adding another narrowly fragmented page.

## Existing documentation reconciliation

The README now links to this suite and describes support through Stripe, NOWPayments, and Steam. Its former claim of donations “without using a third party” contradicted those implementations and was replaced.

`docs/nowpayments-backend.md` remains a detailed historical integration/verification record. Its migration application dates and catalog counts were not independently checked here. Migration files retain proposal/approval comments, so operators must inspect each target before applying anything. Earlier incoming-amount test notes precede the current settlement policy. Provider quota figures and linked integration guides require fresh external verification before operational use.

`docs/ui-audio.md` retains historical measurements and browser observations. The current suite verifies controller behavior through isolated tests, not a repetition of the recorded waveform/loudness measurements. Both existing documents now identify their historical scope and link to the current reference.

`AGENTS.md` and `CLAUDE.md` agree on background server use. The editor launch configuration still starts foreground development; the workflow page calls out that mismatch for agents. The unused layout `Analytics` import does not mean analytics is disabled: adapter analytics is separately configured. The links page's “galaxy” label differs from the torus implementation. These source observations were documented without functional edits.

## Transfer to GitHub Wiki

No remote Wiki operation is authorized for this initiative. When the owner separately authorizes publication:

1. Check the existing Wiki state and preserve any independent pages or edits. A GitHub Wiki is a separate Git repository; the main repository commit does not publish these pages.
2. In a separate authorized checkout of `https://github.com/Haru3S/phoxy-web.wiki.git`, copy the contents of `docs/Wiki/` to the Wiki repository root. Copy the Markdown files themselves, including `_Sidebar.md`, rather than creating a nested `docs/Wiki/` folder.
3. Review overlaps with existing pages before replacing files. Exclude local reports, environment files, generated artifacts, and the separate historical notes unless intentionally publishing them later.
4. Verify Home, sidebar, page targets, source links, tables, code blocks, and Mermaid rendering in the publication context.
5. Review the Wiki diff and use a focused local documentation commit. Publishing that separate commit requires explicit remote-operation authorization. Do not infer it from the local completion commit.

The main repository changes remain local until separately authorized for remote transfer. This initiative did not clone, push, or modify the remote Wiki.

Related: [Home](Home), [Development workflow](Development-Workflow), [Testing and validation](Testing-and-Validation), [Security](Security).
