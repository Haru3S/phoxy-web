# Development workflow

Start with `git status --short --branch` and inspect existing changes before editing. Preserve unrelated owner and contributor work. Read `AGENTS.md` and any applicable guidance in the directory being changed. `CLAUDE.md` currently repeats the root development instructions.

## Work from the implementation

1. Trace the route through its component, data, script, style, and server imports.
2. Read the relevant Astro guide before changing routing, components, styles, content, frameworks, or languages.
3. Make a focused change and update the affected Wiki pages when behavior changes.
4. Run checks appropriate to that change, inspect the diff, and stage only the intended files.

Current code uses `.astro` templates, typed data objects, native browser controllers, and custom CSS. Reuse existing `data-*` hooks and shared name validation when maintaining current features. Keep `astro:env/server` and database dependencies out of browser imports. Work reel behavior is embedded in its component; most other controllers live in `src/scripts/`.

Consult the official [routing](https://docs.astro.build/en/guides/routing/), [Astro components](https://docs.astro.build/en/basics/astro-components/), [styling](https://docs.astro.build/en/guides/styling/), and [content collections](https://docs.astro.build/en/guides/content-collections/) guides as applicable. Those guides explain framework capabilities; the repository source determines which capabilities this site uses.

## Validation and commits

Run `npm run check`, the relevant isolated tests, and `npm run build` as described in [Testing and validation](Testing-and-Validation). Before committing:

```sh
git diff --check
git diff
git status --short
```

Review new files as well as tracked diffs. Check navigation, source paths, and sensitive information for documentation changes. Stage explicit paths, review `git diff --cached`, and create cohesive commits representing complete work. Verify `git log` and the working tree afterward.

Use Conventional Commits, `<type>(<scope>): <description>`, with optional scope for broad changes. Supported types are `feat`, `fix`, `docs`, `refactor`, `style`, `perf`, `test`, `build`, `ci`, `chore`, `ops`, and `revert`. Use concise American English, imperative mood, a lowercase initial letter, and no trailing punctuation. Add a body when rationale or consequences need explanation.

For this documentation initiative, local commits are authorized and the preferred completion message is `docs(wiki): establish comprehensive website documentation`. Group related pages together. Do not push, publish the remote Wiki, deploy, tag, release, change contributor identity, increment the application version solely for documentation, or rewrite existing history. These are the initiative's authorization boundaries, not evidence of a repository-wide automation policy.

Store completion reports in ignored `docs/reports/`. They are local handoff records; Wiki maintenance guidance belongs in the published page set.

Sources: [AGENTS.md](https://github.com/Haru3S/phoxy-web/blob/a9822a1/AGENTS.md), [CLAUDE.md](https://github.com/Haru3S/phoxy-web/blob/a9822a1/CLAUDE.md), [scripts and dependencies](https://github.com/Haru3S/phoxy-web/blob/a9822a1/package.json). Commit standards and report placement also reflect the owner's documentation-initiative instructions.

## Index and Fox Space development cycle

The owner accepted 1.1.0 and approved development target 1.2.1 after reviewing the 1.2.0 implementation for [Index atmosphere](Index-Atmosphere). Use loose, owner-directed major.minor.patch versioning: major for significant architecture/redesign/product milestones, minor for feature additions and meaningful expansions, and patch for fixes or smaller refinements. These are general guidelines rather than strict Semantic Versioning. Only the owner authorizes increments; do not automatically add prerelease suffixes. The established website is a completed product; this cycle adds to it. Target-version assignment does not finalize the cycle. Keep package.json and the root entries of package-lock.json aligned. Run the route regressions after building, plus all existing application suites and the Wiki validator. Owner review and manual acceptance remain open; do not create a release or push this cycle without authorization. See [Index and Fox Space](Index-and-Fox-Space).

The owner accepted 1.2.1 at checkpoint `e72e81a21f25237d2928e71720300718ec9b3cc2` and authorized target 1.2.2 for landscape depth, viewport coverage, and navigation proportions. This records acceptance without a separate finalization cycle; 1.2.2 remains open for review.
