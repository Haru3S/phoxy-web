---
name: fox-space-development
description: Develop or investigate the Fox Space Discourse runtime, native configuration, platform capabilities, backend extensions, or managed development tooling. Use for Fox Space environment and data-preservation decisions; not ordinary Astro website work or other Phoxel projects.
---

# Fox Space development

1. Establish the current owner task, branch, version and worktree. Preserve unrelated and
   existing uncommitted work. Derive milestone boundaries from the current instructions;
   do not permanently bind future work to a particular branch or version.
2. Read [development boundaries and tool effects](../../../fox-space/DEVELOPMENT.md).
   Resolve the managed native checkout through `fox-space/dev/manage.py` and verify it
   against `fox-space/upstream.lock.json` before relying on upstream behavior.
3. Inspect the relevant pinned source and guidance from the
   [platform reference index](../../../fox-space/PLATFORM-REFERENCES.md). Prefer native
   configuration/components, then supported theme extensions. Introduce a plugin only
   for a demonstrated backend requirement within the authorized scope.
4. Keep the authoritative repository separate from native runtime state. Preserve
   loopback bindings, local database/Redis, disabled registration/outbound email,
   administrator identity and fixtures. Inspect a helper's mutation effects before
   running it; initialization and qualification are not read-only commands.
5. Distinguish MCP administrator status, granted scopes and exposed tools. For community
   setup/configuration, retrieve the setup guide first when the connection provides it.
   Missing write tools do not authorize expanding scopes or creating credentials. Use
   established local tooling only when the owner's task authorizes that local change.
6. Make the authorized change concrete and reversible, then validate its affected boundary.
   Do not infer publication, dependency upgrades, data replacement or milestone progression
   from permission to develop. Do not ask again for reversible work already authorized.

Fox Space is a community forum, not a product-promotion or paid-privilege system. Preserve
privacy, autonomy and equal social footing. Respect currently deferred categories, legal,
registration, recognition and social-system decisions; future explicit owner instructions
can revise those boundaries.

For visual/frontend decisions, use [fox-space-theming](../fox-space-theming/SKILL.md).
For test scope and evidence, use [fox-space-qualification](../fox-space-qualification/SKILL.md).
Report changes, executed checks and unresolved limits; skill use grants no extra authority.
