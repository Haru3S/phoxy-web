# phoxy-web documentation

phoxy-web is Phoxy Fox's personal website and portfolio. The original audit baseline was reviewed on December 3, 2026, at application commit [`a9822a114e1888ab215a0fc86f8898ad3be59fe2`](https://github.com/Haru3S/phoxy-web/commit/a9822a114e1888ab215a0fc86f8898ad3be59fe2). Older source links retain that baseline revision. The December 5 structural cycle is documented in [Index and Fox Space](Index-and-Fox-Space), using current source references; 1.1.0 is owner-accepted. Development target `1.2.1` refines the reviewed 1.2.0 implementation and remains open for owner review; see [Index atmosphere](Index-Atmosphere).

## Start here

[Current index atmosphere development cycle](Index-Atmosphere)

[Current index and Fox Space development cycle](Index-and-Fox-Space)

| Task | Read |
| --- | --- |
| Understand the website | [Overview](Overview), [Features](Features) |
| Set up a local checkout | [Getting started](Getting-Started), [Configuration](Configuration) |
| Follow an implementation | [Architecture](Architecture), [Repository structure](Repository-Structure), [Technology stack](Technology-Stack) |
| Update the frontend | [Pages and routing](Pages-and-Routing), [Components](Components), [Design system](Design-System) |
| Understand payments and data | [Support payments](Support-Payments), [API reference](API-Reference), [Data management](Data-Management) |
| Assess trust boundaries | [Authentication and authorization](Authentication-and-Authorization), [Security](Security) |
| Maintain and operate | [Development workflow](Development-Workflow), [External integrations](External-Integrations), [Deployment](Deployment) |
| Validate or diagnose | [Testing and validation](Testing-and-Validation), [Troubleshooting](Troubleshooting) |
| Maintain this Wiki | [Wiki maintenance](Wiki-Maintenance), [Glossary](Glossary) |

## Reading this baseline

Statements about behavior come from source inspection and local checks. They do not confirm production secrets, payment enablement, provider settings, remote database migrations, or deployment health. The contact dialog is offline by design. Crypto code exists, but public launch readiness requires external verification and operational work documented in [Support payments](Support-Payments).

The staged source lives in `docs/Wiki/`, following the repository's existing lowercase `docs/` convention. Copy the Markdown pages together to a GitHub Wiki to retain navigation. Extensionless links target Wiki page names; repository file links target GitHub, so they survive publication. Local completion reports belong in ignored `docs/reports/` and are not Wiki pages.

Fox Space is a planned community forum represented only by a static `/fs` placeholder; no forum backend or account system is implemented.

The owner accepted 1.2.1 at checkpoint `e72e81a21f25237d2928e71720300718ec9b3cc2` and authorized target 1.2.2 for landscape depth, viewport coverage, and navigation proportions. This records acceptance without a separate finalization cycle; 1.2.2 remains open for review.
