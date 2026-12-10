# Fox Space milestone ledger

## Retirement — 2026-12-09

Discourse development is discontinued in favor of **Foxtrot**, a private community
on hosted Stoat. Preserve `feature/fox-space` and its final source/research archive;
do not merge the implementation into production or continue 1.4.2 planning.
The entries below describe historical acceptance and outstanding qualification,
not future release commitments. Local runtime data, backups and ignored reports
are retained. No Stoat fork, self-hosting or Foxtrot implementation was introduced.

## 1.4.1 — Visual Foundation

Owner-authorized local finalization: **2026-12-06**, branch `feature/fox-space`.
Version remains **1.4.1**. This closes the accepted development milestone; it is
not a production release or authorization to publish, deploy or change access.

Accepted scope:

- Nine thin native Discourse themes and one shared Fox Space component. OLED
  Tangerine is the development default; Latest is the homepage. Existing explicit
  member selections remain native. The single-theme candidate and migration
  proposal remain research only; no migration or Blocks experiment was adopted.
- Local typography and licensed icons, semantic colors, square geometry, native
  navigation and topic/discussion controls, and selective editorial discovery
  headings. Native components remain the primary interface.
- The approved native category hierarchy, exact short introductions and locally
  pinned About topics described in [COMMUNITY-CONFIGURATION.md](COMMUNITY-CONFIGURATION.md).
  Existing categories and fixtures remain. After Hours remains admin-only.
- Browser-local, independent density, motion and artwork controls. Native theme
  persistence remains separate; OS reduced motion takes precedence.
- Temporary sunset artwork using the existing Textmode renderer, theme-integrated
  backgrounds, verified-paint gating, static fallback, bounded failure timeout and
  renderer cleanup. Permanent artwork is deferred.
- Runtime module repair and final mobile divider/spacing, transparent header
  resting-state, narrow-screen target and artwork lifecycle corrections.
- Three repository-local Fox Space skills, pinned platform references and
  development/qualification guidance; original Astro instructions preserved.

The [visual contract](VISUAL-FOUNDATION.md), [development boundaries](DEVELOPMENT.md)
and [durable qualification record](QUALIFICATION-1.4.1.md) define the accepted
behavior and evidence. Local commit hashes are reported after committing; the
ledger deliberately does not embed self-referential hashes.

Local implementation boundaries: `618eda3` records repository skills and pinned
development guidance; `23d44d7` records the accepted themes, native configuration
tooling, runtime corrections, assets and tests. The following documentation
commit records this ledger and the final qualification summary.

### Outstanding work and next planning boundary

Native Chat login 403; physical-device and broader browser/GPU/zoom qualification;
broader accessibility review; authenticated ordinary-member ACL testing; and
permanent artwork remain open. Token contrast and desktop browser automation do
not satisfy all release requirements. Preserve these limitations in future plans.

Ready for owner-directed **1.4.2 planning**, with no 1.4.2 implementation started.
Registration, email delivery, policy/adult-access decisions, category permission
changes, infrastructure changes and publication require their own owner scope.
No push, merge, tag, deployment or publication is part of this finalization.
