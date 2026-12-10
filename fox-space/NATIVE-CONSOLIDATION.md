# Fox Space native architecture consolidation — 1.4.1

Owner review study on `feature/fox-space`, after local finalization commit `8f8ba23`.
The owner-approved direction is two supported appearances, OLED Tangerine
(dark/default) and Sandstone (light), over one native Discourse implementation.
This study does **not** migrate the installed themes, rewrite member preferences,
flatten categories or finalize that consolidation. All three finalization commits
remain intact. Core authority is the unchanged [lock](upstream.lock.json):
`b69b9c02e63f78d44c1598919081d0e6406abf4f`.

## Scope and prior evidence

The earlier nine-palette architecture qualification already demonstrated exact
native palette-specific semantic SCSS, native mode/cookie behavior and the main
migration risks. Its prior recommendation to retain nine themes applied to that
milestone decision, not a prohibition on this newly approved direction. The prior
candidate and migration research remain unchanged in the local ignored reports.
This pass reuses its compiler/probe approach with only the two target schemes.

All three Fox Space skills are visible in this session's catalog and were explicitly
read/applied at the owner's request. This is observed explicit routing, not evidence
of independent automatic selection or a fresh discovery test. No skill was modified.
The MCP guide was retrieved first; current-user verification confirmed administrator
access with profile/site-settings/users **read-only** scopes. No scope expansion,
external skill, theme component or integration was installed.

Durable changes in this assignment are this study, the
[native capability/roadmap matrix](NATIVE-CAPABILITIES.md), the explicit priority
order in [DEVELOPMENT.md](DEVELOPMENT.md) and a frozen
[seven-palette source archive](archive/palettes-1.4.1/README.md). Runtime application
files, renderer and existing skills remain unchanged. Supporting experiments,
captures and logs are isolated under ignored
`docs/reports/fox-space/native-consolidation/`.

## Appearance findings

Inventory: 13 installed theme/component records, 41 color schemes, nine selectable
Fox Space parents and one common component. Three bundled native themes remain
installed. The recorded canonical Fox Space parent is ID 1, the shared component
ID 2, normal/dark scheme 32; Sandstone's parent is ID 8 with scheme 38 in both
slots. The default parent retains the legacy runtime name `fox-space development`;
stable fixture identity, not a name match, remains authoritative.

| Appearance | Existing parent ID | Existing normal/dark scheme ID | Supported target |
| --- | --- | --- | --- |
| OLED Tangerine | 1 | 32 / 32 | Dark/default |
| Sandstone | 8 | 38 / 38 | Light |
| Limestone | 3 | 33 / 33 | Frozen archive, legacy compatibility |
| Neon Dusk | 4 | 34 / 34 | Frozen archive, legacy compatibility |
| Obsidian | 5 | 35 / 35 | Frozen archive, legacy compatibility |
| OLED | 6 | 36 / 36 | Frozen archive, legacy compatibility |
| Peridotite | 7 | 37 / 37 | Frozen archive, legacy compatibility |
| Terracotta | 9 | 39 / 39 | Frozen archive, legacy compatibility |
| Volcanic | 10 | 40 / 40 | Frozen archive, legacy compatibility |

All nine schemes are owned by their current parent with null `base_scheme_id` and
not independently user-selectable; the current choice is a native theme choice.
The complete read-only inventory also retains the other installed native schemes
and their base/owner/selectability fields in the local report. These numeric IDs
describe this development snapshot, not portable IDs to hardcode into a migration.

All three account-option rows have empty `theme_ids`, null regular/dark palette
overrides and native Auto mode (`1`). This is an aggregate, not an account-identity
export. Native Auto can be an intentional choice; its stored default value does
not tell us intent. Unknown owner/member browser cookies cannot be inventoried by
reading account rows. No browser profile or saved preference was overwritten.

| Mechanism | Pinned finding / consequence |
| --- | --- |
| One theme, two schemes | Native importer and palette-specific `common/color_definitions.scss` support exact FS roles. No custom palette-ID/name JavaScript switch is needed. Keep the current shared component for typography/icons/geometry/native styling and independent appearance controls. |
| Semantic fidelity | Unsaved ThemeField/native compiler and read-only existing schemes passed for both appearances: all 12 base colors per scheme exact. Chromium compared 26 semantic roles over 8 palette/OS/viewport cases: 208 exact comparisons. |
| Import defaults | A new restricted candidate automatically chooses Sandstone as normal and OLED Tangerine as dark. On an existing parent, importer default-slot assignment is guarded by `theme.new_record?`; an update must explicitly review/set the slots rather than assuming the new-theme result. |
| Allowed palette choices | `only_theme_color_schemes` restricts explicit selections to schemes belonging to that theme. Existing scheme IDs owned by other parents do not become valid merely because their names/colors match. The native regular picker includes both appearances; the dark picker includes only OLED Tangerine. |
| Native mode control | Sandstone normal + OLED dark enables native Auto/Light/Dark control. A dark normal scheme suppresses the global control. `interface_color_selector` currently remains disabled. If a later approved workflow enables it, qualify `sidebar_footer` rather than adding another 44px mobile header target. |
| Default behavior | With Sandstone normal/OLED dark and no saved mode, native Auto follows the device. On a light device the first view is Sandstone. There is no inspected native global setting that forces Dark as the no-preference default. Changing existing accounts' Auto to Dark would be a preference change. |
| Strict OLED alternative | OLED in both default slots preserves the current first view on either device mode. Native Interface preferences can select Sandstone as regular and force Light, but the global mode switch is initially unavailable and there is no stock anonymous palette-picker workflow qualified here. This preserves a strict default at the cost of the simple native Light/Dark experience. |
| Independent choices | Keep `fox-space.visual.v1`, its origin and density/motion/art semantics unchanged. Native account theme/palette/mode state remains separate. No new local preference store or account synchronization is proposed. |
| Temporary artwork | Existing corrected renderer and static/off paths remain. It captures its background at mount; an in-place native palette/OS switch must be qualified for background repaint and reduced/static states before migration. The fixed-theme preview captures do not prove this candidate transition. No new engine or artwork was developed. |

Defining values remain OLED `000000 / 141414 / 242424 / FFFFFF / FF7800` and
Sandstone `EDE6D7 / E0D5C1 / D2C3A8 / 302C24 / 80502F` (background, surface,
raised, foreground, accent). Supporting contrast corrections remain exact,
including Sandstone link `684025` and white accent ink. Archived palettes retain
all original native colors and FS tokens, not just their defining five colors.

### Recommendation and confirmed default decision

The owner explicitly chose **OLED as the first-visit default** after reviewing the
native device-following behavior. Recommend **one canonical Fox Space parent, two
native palette definitions and the existing shared component**, with OLED Tangerine
in **both theme default slots**. This preserves the first view on either device
mode without writing a new default-mode extension or changing existing Auto values.

Members can explicitly select the canonical theme's Sandstone palette as their regular
scheme and select native Light mode in Interface preferences; their dark slot can
remain OLED. These are native account/cookie operations, not an FS palette switcher.
The canonical theme's native scheme restriction keeps the supported choice to these
two appearances after migration. Sandstone's scheme must belong to that canonical
theme; the old scheme 38 is not assumed eligible under the restriction.

Tradeoff: the global Light/Dark/Auto control is unavailable while the effective normal
scheme is OLED. A light-regular member can use native modes, but stock anonymous
first visits remain OLED and an anonymous Sandstone picker is not qualified. This
preserves current default behavior and native authenticated appearance selection,
not a universal one-click guest/member light switch. If that additional UX becomes
required, review a narrow native-control/default extension separately. Do not add
custom switching logic or silently adopt device-following defaults in this assignment.

Sandstone-normal/OLED-dark remains a qualified stock alternative in the research,
but is **not** the chosen no-preference default policy. No live default, account mode
or native selector setting was changed. The owner still needs to review the concrete
migration and the explicit-selection/guest tradeoff before an installed cutover.

### Reversible appearance migration proposal — not executed

1. Retain the confirmed OLED-first policy; review the native explicit-member-selection/
   guest limitation and compatibility policy for old themes. Inventory actual theme
   fields/IDs, attachments, scheme ownership/base
   copies/overrides, site defaults and account theme IDs/sequences/palette/mode fields
   privately. Preserve independent browser preferences. Back up and rehearse restore
   in a separately approved isolated canary; this study created no database/service.
2. Prefer retaining canonical parent ID 1 and component ID 2. Add Sandstone to the
   canonical theme using the existing native importer, preserving its OLED scheme and
   old wrapper records. Resolve any new Sandstone scheme ID at execution time; do not
   move/delete scheme 38 to preserve a number. Verify remote-copy and owner-edit behavior.
3. Use native scheme-specific definitions rather than fixed OLED tokens in common
   CSS; explicitly retain OLED in both default slots and set the scheme restriction. Keep
   fonts, sprite, geometry, native outlets and density/motion/art code shared.
   Prepare a targeted importer: the existing `visual.rb` assumes nine fixed wrappers
   and is **not** a consolidation migration command.
4. Test an installed canary, native saving/reload, theme previews, anonymous modes,
   cookie precedence, storage unavailable, OS switching, artwork repaint/fallback,
   mobile footer control, 320px header, focus/contrast and all affected native routes.
   Today's unsaved compiler and fixed-wrapper browser previews do not replace this.
5. Preserve old themes/schemes installed and selectable initially. A compatibility
   window can retain legacy choices outside the two newly supported appearances.
   Marking old themes nonselectable is itself a migration decision: resolver/account/
   cookie behavior must be qualified first, not used as a cosmetic way to hide choices.
6. Offer explicit native reselection or an owner-reviewed, opt-in per-record mapping.
   OLED and Sandstone can map to canonical parent plus the approved native mode and
   scheme slots. Do not guess a replacement for the other seven identities; offer
   an explicit choice or keep legacy appearance until resolved. Use the native updater's
   theme sequence semantics and journal exact before/after state with conflict checks.
   Account rows alone cannot restore unknown browser cookies or infer Auto intent.
7. Change the development default only after the canary and plan are accepted. Leave
   Latest, category records/ACLs, registration/email settings and private runtime data
   untouched. Retire legacy selectability only under explicit acceptance criteria.

Rollback restores the canonical parent's previous fields, scheme/default assignments,
attachments and selectability. Restore only journaled account rows still matching
their migration after-state; preserve newer member edits. Keep new scheme records
while referenced. Restore native sequences/cookies through an approved native process
or explicit reselection; server restoration cannot recover unobserved browser state.
Do not use a full database restore to erase legitimate later activity. No rollback or
migration was executed here.

## Native category/sidebar feasibility

There are ten intended discussion destinations. Official, Community and Fox Space
are currently real parent categories with native About topics. They are not a
non-discussion “heading” record type. Current index rows can present their children,
but those parents remain accessible category destinations.

| Option | What it preserves | Limitation / recommendation |
| --- | --- | --- |
| Stock Categories section + current native hierarchy | Permission-filtered categories, unread/new indicators, member category selections, responsive drawer, native ordering and index/subcategory links | Closest safe stock option now. Organizational parents remain real discussion destinations. Accept that distinction instead of reconstructing navigation. |
| Native public custom sections | Official/Community/Fox Space headings with administrator-maintained URL links; guests receive public sections, members retain personal sections; native desktop/mobile rendering and collapse | Generic links always display and have no category unread counter or ACL-aware category resolution. Keep After Hours out of public links. Leave the real Categories section for permission-aware discovery; duplication is a deliberate tradeoff, not a replacement. |
| Member-owned custom sections | Native personal link organization without changing category records | Each member owns their sections; an administrator's public section is shared configuration, not an automatic per-member editable copy. It does not replace native category preferences/counters. |
| Supported `api.addSidebarSection` | Native section/link components, visibility getters, routes, prefix/suffix and action contracts | An extension must supply permission-aware data, category tracking, cleanup and preference behavior. No inspected public API splits the built-in category section into arbitrary named groups while preserving all its behavior. Importing its private implementation is not a low-maintenance substitute. Not recommended merely for headings. |
| Flat categories + native Categories section | Ten stable discussion-category identities, native permission/unread behavior | The stock section has one Categories heading, not three arbitrary groups. Flat index rows lose the existing parent composition. Reparenting affects URLs, inherited notification/muting behavior and ACL compatibility; review first. |
| Flat categories + presentational grouped index | A selective theme extension could render groups from native authorized category data, keeping category records independent of grouping | This is structural theme work, not a native category setting. Official Category Groups is a possible externally reviewed component, not installed/qualified here; it targets boxes and does not solve sidebar counters. Defer until the owner chooses this tradeoff. |

**Recommendation:** retain the native Categories section and current hierarchy for
now. If non-discussion headings are essential, first review optional native public
shortcut sections for the nine unrestricted destinations; keep After Hours solely
in the permission-aware native category navigation. Do not flatten categories just
to make sidebar headings. Do not hide stock navigation or build a parallel sidebar.

Public custom links do not grant access to destination topics, but can expose their
labels/URLs and fail on click; visibility must not be mistaken for authorization.
Server ACLs remain authoritative. Existing login restrictions mean live guest forum
navigation was not exposed; guest behavior is source/acceptance-fixture evidence.

### Category migration proposal and preservation boundary

The closest stock option needs **no category migration**. Any later flat/grouped
option needs approval of these concrete implications before a write:

- Preserve the ten category IDs, canonical colors and exact descriptions in
  [categories.json](dev/categories.json). Keep native About topics, local pins,
  contents, uploads, tags, topics/posts and group ACLs. After Hours stays standalone
  with admins-only full permission. Do not repurpose categories as security groups.
- Inventory parent/child relationships, topic associations, notification/watch/mute
  settings (including indirect parent effects), sidebar IDs, positions and native
  URL/canonical redirect behavior. Stable category IDs alone do not prove old links
  or inherited notification behavior survive reparenting.
- Rehearse only in an approved canary. Record exact before/after parent fields and
  any separately approved settings. Test old and new URLs, admin/ordinary member/
  guest visibility, native mobile navigation, unread tracking and custom member lists.
- Retain Official/Community/Fox Space parent records and their About posts for rollback;
  no deletion, flattening, reparenting, closing or ACL change occurs in this assignment.
  Handling those legacy destinations is an owner decision, not hidden CSS deletion.
- Roll back journaled relationships/presentation without deleting newer posts or
  overwriting member preference changes. A future setup manifest/importer must reflect
  the approved hierarchy; the current configurator intentionally guards parent conflicts.

## Qualification and limitations

Fresh Chromium 156 native previews: **15 checks, four captures**, OLED Tangerine and
Sandstone at 1920 desktop and 390 mobile, component enabled outside safe mode. All four
canvases contained foreground and theme-background pixels; successful initialization
alone was not counted. All four had no horizontal page overflow. Captures retain real
native administrator/setup/email/preview notices and redact private avatar labels;
they are not ordinary-member or installed-candidate screenshots.

The candidate remained unsaved/uninstalled. Native compilation ran in a read-only
transaction and was rolled back; the filesystem fixture only supplied exporter paths.
The browser fixture passed 208 exact-token comparisons and 24 native-helper media cases.
The unsaved candidate also verified explicit OLED assignment in both default slots;
the browser fixture retained OLED under both device preferences.
Synthetic native module probes confirmed picker filtering, mode control and generic
URL-link limitations; they did not save real member preferences.

Focused pinned QUnit runs passed **6 palette tests** and **43 category-sidebar tests**,
including guest/member defaults, unread/new counts, ordering, cleanup and mobile
slide-out behavior. A combined regex probe selected only one custom-countable API
test, which passed; it is not counted as the full API suite. Separate exact filters
established the palette/category coverage above. No failures, skips or deprecations
were logged; native sidebar tests emitted non-failing auto-scroll warnings.
These tests use browser-local fixtures and core CSS, not live ordinary-member ACLs
or an installed consolidation candidate.

The native login run recorded the existing Chat channels 403, a message-bus poll 403
and an untyped `Object` error. These remain limitations, not theme errors or resolved
authentication issues. No unexpected attributed Fox Space component error appeared.
Physical devices, real ordinary-member ACL sessions, full accessibility, actual external
auth/payment recovery, installed candidate migration/rollback and in-place artwork
palette transitions remain unqualified. Permanent artwork and 3D/shaders remain deferred.

Final read-only comparison matched all **20 captured runtime datasets**, including
theme fields/attachments, schemes/colors, account options/email/password records,
identity/roles, content, categories/ACLs, sidebar records and site settings. Authentication
sessions and incidental visit statistics are outside those digest claims. No existing
category/statistics drift appeared in the compared rows during this study.

Repository preservation checked 489 pre-existing tracked/research files: only the
intentional `DEVELOPMENT.md` guidance changed. Application code, all three skills,
prior qualification/research artifacts, website work, pin/infrastructure and finalization
history remain unchanged. Fourteen archived source files match their canonical Git
content and 20 relevant live/archive metadata version fields remain 1.4.1. Local
references, source paths, secret/path hygiene and diff whitespace checks passed.

See the local ignored gallery/results/logs for detailed fresh evidence and
[the capability matrix](NATIVE-CAPABILITIES.md) for source-versus-runtime boundaries.
The owned disposable container directory was removed after retaining evidence. Changes
remain uncommitted for owner review; no push, merge, tag, version increment, production
access or consolidation finalization occurred.

## Authoritative pinned source

Paths are relative to the locked core checkout; original upstream guidance is reused
by reference under its GPL-2.0/per-file notices, not copied into discoverable skills.

- Appearance: `app/models/remote_theme.rb:611`, `app/models/theme_field.rb`,
  `lib/stylesheet/importer.rb`, `app/helpers/application_helper.rb:832` and `:1143`,
  `lib/theme_resolver.rb`, `app/services/user_updater.rb`,
  `frontend/discourse/app/lib/color-scheme-picker.js`,
  `frontend/discourse/app/services/interface-color.js`,
  `frontend/discourse/app/templates/preferences/interface.gjs` and `app/models/user_option.rb`.
- Sidebar: `config/site_settings.yml:3684`, `app/models/sidebar_section.rb`,
  `app/controllers/sidebar_sections_controller.rb`, `lib/guardian/sidebar_guardian.rb`,
  `app/serializers/sidebar_section_serializer.rb`, `app/serializers/sidebar_url_serializer.rb`,
  `frontend/discourse/app/lib/sidebar/section-link.js`, `lib/sidebar/section.js`,
  `components/sidebar/user/categories-section.gjs`, `components/sidebar/anonymous/sections.gjs`
  and `frontend/discourse/app/lib/plugin-api.gjs:3023`. Unprefixed frontend paths in
  this bullet are relative to `frontend/discourse/app/`.
- Category index: `app/models/category_page_style.rb`, `app/models/mobile_category_page_style.rb`,
  `app/models/category.rb`, native discovery/category components; prior native-layout
  research remains available and no new index renderer was implemented.
- External reference only: official `discourse/discourse-category-groups-component`
  at `1b0a526f569efd4ad71bb4c7750a0238c04e9b68`, MIT, previously reviewed connector
  `javascripts/discourse/connectors/above-discovery-categories/custom-categories-boxes.gjs`.
  No install, latest-release claim or pinned-runtime compatibility pass is inferred.
