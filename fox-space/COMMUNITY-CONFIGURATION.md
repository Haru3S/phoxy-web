# Fox Space development categories and appearance

This records the owner-approved visual refinement and category introduction within
1.4.1. It does not authorize public access, adult access, policy publication or future
configuration changes. Nine thin themes continue to share one Fox Space component.

## Native configuration

The development default is the recorded OLED Tangerine theme ID. Latest remains the
homepage. Desktop and mobile category presentation use native `categories_only` rows.
Explicit account theme choices, color scheme choices and existing browser choices are
not overwritten. Horizon remains installed. Existing system/development categories and
their content are retained, so the category index includes more than the approved new
hierarchy. Native ordering and each member's existing sidebar choices remain native.

Creating the thirteen native About topics takes the topic count from nine to twenty-two.
Core `lib/wizard.rb#requires_completion?` automatically persists the hidden
`bypass_wizard_check` flag once its topic threshold is exceeded. This is native onboarding
bookkeeping observed during browser qualification, not a change to registration,
authentication, access or email policy. Resetting the flag alone would be temporary:
the next applicable native request would set it again while the threshold remains exceeded.

[`dev/categories.json`](dev/categories.json) is the repeatable server-side setup input;
the theme reads native category data rather than maintaining another color/name map.
All supplied colors and introduction text are canonical. `808080` is a provisional
neutral for Official, Community and Fox Space; the owner has not finalized parent colors.

| Parent | Category | Color | Short introduction |
| --- | --- | --- | --- |
| — | Official | `808080` | *(empty)* |
| Official | Announcements | `FFB800` | Official Updates |
| Official | Rules & Guidelines | `AAAAAA` | Teh Epic Guidelines |
| — | Community | `808080` | *(empty)* |
| Community | Commons | `FF7800` | General Conversation |
| Community | Introductions | `55B99A` | Highly recommended for new users and existing members to chat. |
| Community | Transgender | `F28FB9` | Discuss anything trans. Means anything! |
| Community | Workshop | `C044FF` | Share creative works and projects! |
| Community | Fumes | `FF6252` | Pretty much a vent channel. |
| Community | YAR | `8795E8` | Anybody can Yap and Receive. |
| — | After Hours | `FF327D` | *(empty)* |
| — | Fox Space | `808080` | *(empty)* |
| Fox Space | Feedback | `72B9DC` | Straightfoward Title |

After Hours has **admins: full** as its only permission entry and is read-restricted.
It has no subcategories and contains no adult fixture content. An adult-access policy
and any broader permissions require a separate owner decision. No Assistance category
or permanent tag taxonomy is introduced. Native tagging settings are unchanged.

## Short introductions and future expectations

At the [pinned core revision](upstream.lock.json), `app/models/category.rb` creates an
About topic after category creation. Its first post is the supplied description, cooked
into the category description. Supplying an empty string creates a genuinely blank
About first post without substituting the native instructional template. These thirteen
About topics remain associated with their category and pinned locally, never globally.
They are native category definitions, not newly authored community policies.

The first post and description are linked: `lib/post_revisor.rb#update_category_description`
calls `app/models/post.rb#sync_category_description`, and
`Category.first_paragraph_description` extracts the first paragraph. Editing a category
description also revises its About first post. Do not turn that first paragraph into
lengthy guidance or use it as an independent document store.

Owner workflow for detailed expectations:

1. Open the intended category and create a **separate ordinary topic** with the native
   New Topic composer. Write the actual owner-approved title and guidance, select that
   category and publish only when its text is ready. No such placeholder topics were
   created during setup.
2. Open the topic's native administrator wrench/menu and choose **Pin Topic** (the
   **Feature Topic** dialog). Choose the category pin action, optionally with an expiry.
   Do not choose **Pin Globally** or **Make Banner**. The native local action stores
   `pinned_at` with `pinned_globally: false`.
3. Verify its category, category-list position and permissions using an appropriate
   member account. A pin does not grant access: category ACLs still govern visibility.
   After Hours guidance remains admin-only until broader access is explicitly approved.
4. Edit that ordinary topic's first post with its pencil/Edit action. Because its ID is
   not the category's `topic_id`, this does not update the short category description.
   Read back both the topic and the category introduction after editing.
5. Reopen the feature dialog to unpin/change the pin. Members can dismiss pins and native
   automatic unpinning can affect individual placement; a local pin is not a compulsory
   read or acceptance mechanism. Pinning also does not promote it globally into Latest.

This workflow is grounded in `components/modal/feature-topic.gjs`,
`controllers/topic.js#togglePinned`, `app/controllers/topics_controller.rb#status`,
`lib/topic_query.rb` and the category/post sources above. UI labels may change when the
pin changes. Qualification must distinguish source/record checks from actual publishing
and editing, which this assignment does not need to simulate with invented guidance.

## Appearance boundaries

The shared component refines native rows, tables, controls and dialogs. Its standard
`discovery-list-controls-above` outlet adds one bounded heading using native category
names and short introductions. A supported welcome-banner visibility transformer avoids
duplicating that introduction on homepage/category discovery routes; the core site
setting is unchanged. Header search, native navigation and native discussion titles remain.
The `home-logo-contents` wrapper supplies a temporary Space Grotesk text wordmark within
the native home link, not a permanent pictorial logo.

The native header-icons API adds **Fox Space appearance**, opening a native modal with
the existing density, motion and artwork selectors. Their `fox-space.visual.v1` storage,
independence, fallback behavior and OS reduced-motion handling are retained. They are
browser-local, not account-synchronized. They do not select or migrate native themes.

The existing Textmode lifecycle and renderer-owned host remain; artwork is embedded once
in its existing eligible routes. The editorial heading does not disappear when art is
off. Desktop content uses `--d-max-width: 1440px`; native discussion body width is not
expanded. Mobile introductions remain compact. Category names use normal foreground;
canonical square fills have neutral boundaries and visible text labels. No Blocks API,
new renderer or external component is introduced.

The targeted component importer checks stored SCSS against its input and rejects field
baking errors. It also clears distributed stylesheet metadata. At this pin,
`Stylesheet::Manager.clear_theme_cache!` calls `DistributedCache#clear_regex`, which
enumerates the calling process's keys; a separate Rails runner may not know keys held by
the web process. Database/source equality and successful baking alone therefore did not
prove that the browser received the latest CSS. The importer uses the native distributed
cache `clear` operation; it does not clear forum data, reset preferences or restart services.
Computed native marker geometry is part of browser regression coverage for this boundary.
The pinned QUnit view (`app/views/qunit/qunit.html.erb`) deliberately loads core common CSS
with `theme_id: nil`; its JS acceptance tests do not qualify theme CSS. Geometry, rendered
contrast and mobile spacing assertions therefore run in the genuine live-browser runner,
while QUnit covers module imports, supported outlets, modal controls and route lifecycle.

## Managed development operations

Inspect helpers and current owner authorization before running them. These commands use
the established development container; they are not production rollout instructions.

```sh
python3 fox-space/dev/backup.py
docker exec --user discourse fox-space-dev-forum-1 bin/rails runner /fs-dev/update_visual_component.rb
docker exec --user discourse fox-space-dev-forum-1 bin/rails runner /fs-dev/configure_community.rb
docker exec --user discourse fox-space-dev-forum-1 bin/rails runner /fs-dev/verify_community.rb
```

The configurator requires existing isolated restrictions and Latest, resolves the existing
administrator/default theme through private fixture IDs, refuses hierarchy ambiguities,
creates missing native records, updates only approved attributes and selects native rows.
It never deletes categories/topics/posts, reimports themes, edits users or creates tags.
Repeating it with unchanged input should create no records and change no existing records.
The verifier is read-only and checks exact introductions, native About relationships,
local pins and ACLs. Its ordinary-member Guardian check uses an unpersisted role fixture;
that is not an authenticated ordinary-member browser session.

For genuine local browser qualification, `dev/refinement_metadata.rb` resolves existing
routes/themes into private runtime storage and `dev/refinement_browser.cjs` uses a fresh
browser context with the existing private development login. It does not reset passwords
or create API keys/accounts, and blocks content/account preference writes. It creates
only private captures/results; inspect those before including them in local review reports.
Successful login necessarily creates a native authentication session and normal visit
telemetry may change. It does not operate the owner's browser profile.

Runtime rollback needs owner direction: restore the previous component source using its
targeted importer and restore only the recorded settings if desired. Retain introduced
categories/content until explicitly authorized otherwise. A private database/uploads
backup precedes the changes; full restore replaces subsequent state and is not a routine
visual rollback. Do not delete/reimport the nine themes or overwrite member choices.
