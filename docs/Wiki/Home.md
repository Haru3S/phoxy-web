# phoxy-web documentation

phoxy-web is Phoxy Fox's personal website and portfolio. The original audit baseline was reviewed on December 3, 2026, at application commit [`a9822a114e1888ab215a0fc86f8898ad3be59fe2`](https://github.com/Haru3S/phoxy-web/commit/a9822a114e1888ab215a0fc86f8898ad3be59fe2). Older source links retain that baseline revision. See [Textmode and character animations](Textmode-Animations) for current behavior and maintenance.

## Start here

[Textmode and character animations](Textmode-Animations)

[Fractal Factory generative audio](Fractal-Factory)

| Task | Read |
| --- | --- |
| Understand the website | [Overview](Overview), [Features](Features) |
| Set up a local checkout | [Getting started](Getting-Started), [Configuration](Configuration) |
| Follow an implementation | [Architecture](Architecture), [Repository structure](Repository-Structure), [Technology stack](Technology-Stack) |
| Update the frontend | [Pages and routing](Pages-and-Routing), [Components](Components), [Design system](Design-System) |
| Understand Foxtrot's generative music | [Fractal Factory](Fractal-Factory) |
| Understand payments and data | [Support payments](Support-Payments), [API reference](API-Reference), [Data management](Data-Management) |
| Assess trust boundaries | [Authentication and authorization](Authentication-and-Authorization), [Security](Security) |
| Maintain and operate | [Development workflow](Development-Workflow), [External integrations](External-Integrations), [Deployment](Deployment) |
| Validate or diagnose | [Testing and validation](Testing-and-Validation), [Troubleshooting](Troubleshooting) |
| Maintain this Wiki | [Wiki maintenance](Wiki-Maintenance), [Glossary](Glossary) |

## Reading this baseline

Statements about behavior come from source inspection and local checks. They do not confirm production secrets, payment enablement, provider settings, remote database migrations, or deployment health. The contact dialog is offline by design. Crypto code exists, but public launch readiness requires external verification and operational work documented in [Support payments](Support-Payments).

The staged source lives in `docs/Wiki/`, following the repository's existing lowercase `docs/` convention. Copy the Markdown pages together to a GitHub Wiki to retain navigation. Extensionless links target Wiki page names; repository file links target GitHub, so they survive publication. Local completion reports belong in ignored `docs/reports/` and are not Wiki pages.

Foxtrot is the replacement community on hosted Stoat. Its public `/foxtrot` entrance provides live amber mathematical ASCII artwork and an external Join link. `/fs` permanently redirects there. Fox Space's retired Discourse implementation and history remain on `feature/fox-space`, outside production; there is no Stoat fork or self-hosted community infrastructure. See [Textmode and character animations](Textmode-Animations).
