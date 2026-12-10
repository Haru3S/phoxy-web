## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

## Fox Space (retired)

Fox Space Discourse development was discontinued on 2026-12-09 in favor of Foxtrot,
a private community on hosted Stoat. Preserve this branch as history; do not resume
implementation or merge it into production. No Stoat fork or self-hosting is planned.
The following routing applies only to explicitly requested archive/runtime maintenance.

Fox Space is the native Discourse application under `fox-space/`, separate from Astro.
For Fox Space work, use the applicable repository-local skills in `.agents/skills/`:
`fox-space-development` for runtime/platform work, `fox-space-theming` for frontend design,
and `fox-space-qualification` for validation and review evidence. Ordinary Astro tasks do
not require these skills. Start with `fox-space/DEVELOPMENT.md` and the current owner scope.
Preserve existing work, content, administrator identity, themes and development isolation.
Do not infer configuration changes, external installation, publication or milestone
progression from a research, documentation or validation task.
