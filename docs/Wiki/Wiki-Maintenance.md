# Wiki maintenance

`docs/Wiki/` is the authoritative documentation source. Maintain pages through reviewed commits in the main repository; do not independently edit the published Wiki through GitHub's interface. `Home.md` is the entry point and `_Sidebar.md` is persistent navigation. Each subject owns its detailed explanation, with links from related subjects.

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

Run the dependency-free publication validator and isolated synchronization tests from the repository root:

```sh
python -B .github/scripts/wiki_sync.py validate
python -B -m unittest discover -s tests -p wiki_sync_test.py -v
git diff --check
```

The validator requires nonempty UTF-8 root Markdown pages, Home and sidebar, unique safe filenames, closed code fences, no merge markers, valid internal page/heading targets, full sidebar coverage, and reachability from Home. It supports ordinary inline links, defined reference links, and `[[Page]]`/`[[Label|Page]]` Wiki links. It ignores fenced examples and inline code; use ATX (`#`) headings and simple link destinations. It is a focused navigation validator, not a complete Markdown parser, secret scanner, external URL health checker, or Mermaid renderer. Technical/source-reference verification and sensitive-information review remain reviewer responsibilities. A future feature should update the existing owner page, route/API/configuration tables, and sidebar before adding another narrowly fragmented page.

## Existing documentation reconciliation

The README now links to this suite and describes support through Stripe, NOWPayments, and Steam. Its former claim of donations “without using a third party” contradicted those implementations and was replaced.

`docs/nowpayments-backend.md` remains a detailed historical integration/verification record. Its migration application dates and catalog counts were not independently checked here. Migration files retain proposal/approval comments, so operators must inspect each target before applying anything. Earlier incoming-amount test notes precede the current settlement policy. Provider quota figures and linked integration guides require fresh external verification before operational use.

`docs/ui-audio.md` retains historical measurements and browser observations. The current suite verifies controller behavior through isolated tests, not a repetition of the recorded waveform/loudness measurements. Both existing documents now identify their historical scope and link to the current reference.

`AGENTS.md` and `CLAUDE.md` agree on background server use. The editor launch configuration still starts foreground development; the workflow page calls out that mismatch for agents. The unused layout `Analytics` import does not mean analytics is disabled: adapter analytics is separately configured. The links page's “galaxy” label differs from the torus implementation. These source observations were documented without functional edits.

## Automated publication

`.github/workflows/wiki-sync.yml` runs on pushes to `main` affecting `docs/Wiki/**` or the sync workflow, script, or tests. It also supports `workflow_dispatch` from the Actions tab. Manual runs on a different branch are skipped. The workflow checks out **current main**, including full history, so delayed or manually rerun jobs do not intentionally republish an old event SHA.

One repository-wide concurrency group serializes publication. Running jobs are not cancelled; GitHub may replace older pending jobs, and a newer run checks out current main. The job runs on a GitHub-hosted Ubuntu runner with a ten-minute timeout. The official checkout action is pinned to a full revision, uses read-only repository permission, and does not persist credentials. Tests and documentation validation run before the Wiki secret is exposed to the publication step. No application install, build, deployment, or payment/database access is needed.

The Python publisher clones the separate Wiki's default branch into a temporary directory and validates ownership before staging anything. Only the exact root Markdown files from `docs/Wiki/` are copied, including Home, sidebar, and an optional `_Footer.md`. Additions/modifications propagate; renames remove the old filename and add the new one; intentional source deletions remove the old published page. Source subdirectories, symlinks, executable files, environment files, and non-Markdown content are rejected. Completion reports and other repository contents are never included. Existing non-Markdown Wiki contents cause a stop for manual reconciliation rather than removal.

An ordinary fast-forward push publishes a focused Wiki commit with subject `docs(wiki): synchronize <source-sha>` and a `Wiki-Repository` trailer. No state page or extra metadata file is published. The next run resolves that source revision in main history, requires it to be an ancestor of current main, and compares the entire remote page tree to its recorded source snapshot. A foreign/edited commit, changed page, extra page, missing page, or unsupported file stops publication. Provenance is a conflict guard for trusted maintainers, not a cryptographic defense against a malicious Wiki writer who can forge commits.

If page bytes have not changed, the job creates no commit and performs no push, even if unrelated main commits advanced. Before committing/pushing, it checks that the remote branch still has the cloned HEAD. A later racing writer causes the ordinary push to fail. It never force-pushes, rebases, resets, automatically merges Wiki conflicts, or retries a rejected publication.

## Initial setup and reviewed adoption

These are owner setup actions, not actions performed while implementing this workflow:

1. Enable Wikis in the repository settings and create the initial Home page through GitHub once. GitHub documents that the separate cloneable Wiki repository exists after the initial page is created. Restrict Wiki editing to repository collaborators where available. See [GitHub's Wiki setup and Git workflow](https://docs.github.com/en/communities/documenting-your-project-with-wikis/adding-or-editing-wiki-pages).
2. Review the existing default-branch Wiki in a separate authorized checkout of `https://github.com/Haru3S/phoxy-web.wiki.git`. Preserve useful independent edits by incorporating them into `docs/Wiki/` first. Move any non-Markdown content out through a separately reviewed operation; this workflow refuses it.
3. Record the **full 40-character HEAD SHA of the reviewed Wiki**, not main, as the Actions repository variable `WIKI_BASELINE_SHA`. That exact SHA authorizes adoption of the reviewed Markdown tree and its intentional replacement/deletions. A different remote HEAD still fails. There is no wildcard, “overwrite” input, or automatic first-run adoption.
4. Configure the dedicated secret below, review the workflow on `main`, and authorize its first manual run. Missing setup fails visibly; it does not pretend publication succeeded.
5. After the first publication changes the pages, remove `WIKI_BASELINE_SHA`; subsequent runs use source provenance. If initial pages already match exactly, no commit is made: retain that exact baseline until the first content-changing publication establishes provenance, then remove it.

Do not independently edit Wiki pages after adoption. To recover from a conflict, stop publication, inspect remote history, port desired edits to main, review the resulting documentation and deletions, and temporarily set `WIKI_BASELINE_SHA` to the exact newly reviewed Wiki HEAD. Rerun and remove the variable after successful content-changing publication. Never use baseline approval merely to hide an unexplained edit. A failure is reported in the Actions job; no issue/comment notification is sent.

## Authentication and credentials

The workflow's built-in `GITHUB_TOKEN` has only `contents: read` for checking out main and **is not used for Wiki writes**. GitHub describes that token as repository-scoped; the Wiki is accessed through a separate Git repository. Public guidance about Wiki support is inconsistent, and successful public cloning is not evidence of write permission. This repository's built-in token was not tested against Wiki writes: doing so requires an authorized Actions run, which was outside this implementation's scope. Increasing workflow permissions is not treated as proof of support. See [GitHub token authentication](https://docs.github.com/en/actions/tutorials/authenticate-with-github_token) and [checkout's permission guidance](https://github.com/actions/checkout#recommended-permissions).

Configure an expiring, dedicated Actions repository secret named `WIKI_SYNC_TOKEN`. Prefer a fine-grained PAT limited to **Haru3S/phoxy-web**, repository **Contents: read and write**, and automatically required Metadata read, held by an account with repository write access. Verify that this credential type can push the initialized Wiki in the first authorized run; Wiki Git behavior and account/organization policies must be verified for the target. If the target rejects that token type, a classic PAT with `public_repo` for a public repository is the fallback; private repositories require the broader `repo` scope. Classic tokens cannot restrict access to just this repository, so use a dedicated account with minimal repository access, a short expiration, and applicable SSO approval. Review [GitHub's PAT permissions and limitations](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens) before provisioning. No token was created, displayed, or configured by this initiative.

The token is passed only in the publication step's environment. HTTPS remote URLs contain no credentials. A temporary `GIT_ASKPASS` helper reads the secret from that environment; credential storage is disabled, terminal prompting is disabled, errors omit raw Git output, and temporary files are cleaned up. Bot identity is supplied through process environment variables; neither owner identity nor repository/global Git configuration is changed. No additional broad `GITHUB_TOKEN` permission, third-party sync action, stored Git credential, or secret fallback is used. Review changes to the workflow/script/tests as privileged automation before merging.

## Synchronization troubleshooting

| Failure | Response |
| --- | --- |
| Missing secret | Configure `WIKI_SYNC_TOKEN` through Actions settings after owner authorization; never paste it into code/logs |
| Clone/push fails | Verify Wiki initialization, token expiry/type/scopes, account write access, SSO/policies, and default-branch availability; no automatic broad permission escalation occurs |
| Independent Wiki commit or provenance mismatch | Review remote history and reconcile through main; use the exact reviewed baseline recovery procedure |
| Remote advanced during sync / push rejected | Preserve the competing commit, inspect it, and rerun after reconciliation; do not force-push |
| Broken page, heading, reference, sidebar, or Home reachability | Fix authoritative Markdown and rerun local validation |
| Unsupported source/Wiki file | Keep only flat, ordinary Markdown pages; review non-Markdown content separately |
| Recorded source unavailable or not an ancestor | Restore full source history or perform reviewed adoption; never silently roll back newer Wiki content |
| Nothing changed | Expected successful no-op; no publication commit or push |
| Dispatch on another branch | Run on `main`; the job guard deliberately skips other refs |

Local tests cover content validation and real Git add/modify/rename/delete/no-op/conflict behavior against disposable local repositories, including rejected concurrent-writer pushes. They do not establish GitHub authentication, runner policies, remote Wiki availability, or rendered output. Those remain first-run operational checks. Implementation alone does not authorize pushing main, configuring secrets, running Actions remotely, or publishing the Wiki.

Related: [Home](Home), [Development workflow](Development-Workflow), [Testing and validation](Testing-and-Validation), [Security](Security).
