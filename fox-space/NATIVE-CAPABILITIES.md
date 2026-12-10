# Fox Space native capability study — 1.4.1

Planning evidence at Discourse `b69b9c02e63f78d44c1598919081d0e6406abf4f`, not an
authorization to enable future features. Configuration and plugin presence do not
prove a production-ready workflow. The existing instance remains private, with
registration and outbound email disabled.

Classification: **N** native configuration/functionality; **T** native functionality
with supported theme customization; **E** supported extension/plugin; **C** significant
custom engineering; **D** unnecessary duplication. More than one class can apply to
different parts of a proposed feature.

## Capability matrix

| Capability | Class and verified pinned mechanism | Recommended Fox Space requirement / remaining gap |
| --- | --- | --- |
| Public reading, signed-in participation | N: `login_required`, category group permissions, native authenticated topic/reply creation and Guardian checks | Use the native access model after owner approval. Public reading would require a separate access change; it was not enabled. Private categories remain governed by ACLs. |
| Registration and approval | N: `allow_new_registrations`, `invite_only`, `must_approve_users`, email/domain restrictions, invites and required user fields | Adopt the native signup/approval lifecycle. D: a parallel registration database, invite system or approval queue. |
| Adult eligibility | N for an owner-approved required signup field/attestation and manual approval; C/E for stronger independently enforced verification | Required fields collect declarations; they do not establish age or identity. Define the actual policy and minimum necessary data before choosing any extension. No policy, field or integration was implemented. |
| Password/email login and recovery | N: native sessions, password reset, activation and email-change flows | Use native identity and recovery. Email-dependent workflows still need a separately authorized delivery/recovery qualification; captured development mail is not real delivery. D: bespoke recovery tokens/accounts. |
| MFA and recovery codes | N: TOTP, backup codes, WebAuthn security keys; enforcement settings and `SecondFactorManager` | Keep native enrollment/recovery and reauthentication. Physical authenticator, lost-device and email recovery testing remain outstanding. |
| Passkeys | N at this pin: first-factor passkeys and `allow_passkeys_for_2fa`; hidden `enable_passkeys` defaults true; user controller and security-key factor types exist | This is present at the pinned revision, not a promise from a newer release. Browser/OS/authenticator compatibility and owner recovery policy still require qualification. Do not replace WebAuthn. |
| External authentication | N for configured built-in authenticators/DiscourseConnect; E for bundled OAuth2 Basic/OpenID Connect adapters | Adopt a supported provider only when needed and separately authorized. No central Phoxel identity broker or external integration is established by this study. |
| Usernames and display names | N/T: unique native username, separate display name, Unicode/change-period/reserved-name settings, name display preferences | Keep one canonical account identity. Use display names for expression; do not assume they are unique or invent a second handle system. Keep existing accounts unchanged. |
| Profile fields and presentation | N/T: bio, location, website, backgrounds, featured topic, custom fields and native cards/profile pages | Style the native profile. E/C only for a demonstrated module or data-model gap. D: rebuilding cards, profile editor and preferences wholesale. |
| Profile visibility | N: `allow_users_to_hide_profile`, `hide_user_profiles_from_public`, `hide_new_user_profiles`, default hide-profile/presence settings and existing user preferences | Review exact field/content exposure. Hiding a profile is not a promise that authored public posts disappear or that every field gains a per-audience ACL. A granular friends-only profile model would be C. |
| Appearance | N/T: native themes, light/dark palettes, mode selection, text sizing and Interface preferences; existing FS geometry/fonts/icons | Target two appearances over one design. Preserve native account/cookie persistence; see [consolidation](NATIVE-CONSOLIDATION.md). D: another color preference store or custom theme switcher. |
| Accessibility preferences | N/T: native preference surfaces, browser semantics, keyboard controls and platform motion hooks; FS independent density/motion/art controls | Keep reading size independent of density, OS reduced motion and static/off fallback. Existing FS controls are browser-local, not native account-synced. Full accessibility qualification remains separate. |
| Categories and tags | N/T: real category hierarchy, group ACLs, notification settings, tag groups/restrictions, native category index styles | Use categories for discussion/access and tags for cross-cutting labels. Sidebar headings are presentation, not category/security records. D: a second taxonomy/search index solely for design. |
| Search | N/T: native full-text search, category/tag/user/date/status filters and Guardian-scoped results | Refine the native search surface. Do not build a parallel search engine or algorithmic social feed to replace organized forum discovery. Semantic/AI search would require its own plugin/scope assessment. |
| Composer, Markdown and rich text | N/T: native composer, Markdown cooking, media uploads and the pinned composition-mode controls | Use the native editor and cooked post pipeline. Preserve sanitization, drafts and preview. D: a bespoke forum editor or independent post format. No composer setting changed. |
| Media and avatars | N/T for native uploads, extension/size/group rules and square presentation; E/C for deliberate pixel resampling or additional media processing | Square CSS does not produce low-resolution avatar assets. Define a genuine processing need before adding backend image transforms. No new processor/engine was added. |
| Private messaging | N: native personal/group message topics, participant permissions and notifications | Use native messaging with owner-defined eligibility. These are server-managed messages, not a claim of end-to-end encryption. D: a second inbox. |
| Chat | E: official bundled Chat plugin, enabled in the current development snapshot | Keep its native UI and permissions if wanted. The existing `/chat/api/me/channels` 403 remains open; source availability is not runtime health. Do not reimplement chat to bypass that failure. |
| Notifications and subscriptions | N/T: mentions, watched/tracked/muted topics/categories/tags, notification UI and delivery preferences | Preserve the native notification model. Browser push and real email delivery need environment-specific qualification. D: a second notification center or independent unread counters. |
| Likes, reactions and status | N for likes, bookmarks, badges/groups, mentions and optional user status; E for the bundled Reactions plugin | Reactions are already enabled in the observed instance; that was read, not changed. Adopt supported behavior selectively. Do not add rankings merely because Gamification exists. |
| Muting/ignoring | N with native user/group eligibility and separate mute/ignore semantics | Use the actual scoped native behavior; do not call it a universal mutual block. A stronger social blocking requirement needs a separately specified server/UX gap analysis. |
| Following/friend relationships | E for a separately evaluated following plugin; C for a mutual friend graph or audience-specific relationships | `discourse-follow` is not bundled in this checkout. Core notification constants referencing it do not make it a native feature. No compatible external revision or installation was qualified. Prefer watches/mentions before adding social graph machinery. |
| Moderation | N/T: flags, review queue, trust/group permissions, watched words, silencing/suspension, category security and staff tooling; E for bundled User Notes | Preserve native moderation and auditability. No parallel staff console or hidden permission layer. User Notes source presence does not prove it is enabled or qualified. |
| Administration | N/T: native settings, themes/components, groups, users, backups and logs | Keep native administrator access and existing isolation. Core modifications and replacement administration are D for the described roadmap. |
| Supporter payments | E: bundled `discourse-subscriptions` uses Stripe; bundled Patreon integration is another distinct adapter | Subscriptions is disabled in the observed instance. No payment credential, provider or external integration was configured. These plugins are options, not proof of compatibility with every PSS provider. |
| Phoxel/PSS recognition | N/T for native groups, badges/flair and their restrained presentation; E/C for a narrowly scoped entitlement adapter | Cross-provider identity linking, entitlement reconciliation, webhook verification/retries and revocation are custom integration work unless an adopted plugin covers them. Preserve equal social footing and ordinary-member neutral identity. Do not couple permissions to unreviewed supporter tiers or reuse the interface accent as recognition semantics. |

## Evidence and version boundaries

The following are exact source paths in the pinned checkout, relative to its root.
Inspect source through [the platform index](PLATFORM-REFERENCES.md); these pointers
are evidence, not dependencies to import from private internals.

| Area | Authoritative pinned source |
| --- | --- |
| Access/signup/names/preferences | `config/site_settings.yml`; `app/controllers/users_controller.rb`; `app/models/user_option.rb`; `app/models/user_field.rb`; `app/services/user_updater.rb` |
| Auth/MFA/passkeys/recovery | `config/routes.rb`; `app/controllers/session_controller.rb`; `app/controllers/users_controller.rb`; `app/controllers/concerns/login_second_factor.rb`; `app/models/concerns/second_factor_manager.rb`; `app/models/user_security_key.rb`; `app/models/user_second_factor.rb` |
| Profiles and social primitives | `app/models/user_profile.rb`; `app/models/user.rb`; `app/models/user_status.rb`; `app/models/notification.rb`; relevant profile settings |
| Categories/tags/search/messages | `app/models/category.rb`; `app/models/tag.rb`; `lib/search.rb`; `lib/guardian/topic_guardian.rb`; native topic/post controllers |
| Composer/media | `frontend/discourse/app/controllers/composer.js`; `app/controllers/uploads_controller.rb`; native composer components and upload/composition settings |
| Moderation | `app/models/reviewable.rb`; `app/models/user.rb`; `lib/guardian.rb`; native staff/settings controllers |
| Bundled extensions | `plugins/chat/plugin.rb`; `plugins/discourse-reactions/plugin.rb`; `plugins/discourse-subscriptions/plugin.rb` and `plugins/discourse-subscriptions/config/settings.yml`; `plugins/discourse-patreon/plugin.rb`; `plugins/discourse-user-notes/plugin.rb`; `plugins/discourse-gamification/plugin.rb`; OAuth2/OpenID Connect plugin declarations |

This table is a source-backed capability study, not a live end-to-end certification
of each feature. MCP read-only settings confirmed private/invite/approval isolation,
registration off, email disabled, Chat/Reactions enabled, Subscriptions/Gamification/
DiscourseConnect disabled and the interface color selector disabled. Hidden passkey
defaults came from source, not an absent MCP row. All future-feature implementations
and external plugin compatibility remain outside this assignment. No newer-upstream
feature is required for the recommendations; unpinned external features are unqualified.

## Recommended roadmap revisions

1. Keep the native account, posting, search, composer, messaging, notification,
   profile and moderation models as the product baseline. Remove replacement
   implementations of these systems from proposed work unless a concrete gap survives
   native configuration and supported-extension review.
2. Preserve the now-confirmed OLED first-visit policy; review the explicit-selection/
   guest tradeoff and closest native category/sidebar option, then qualify a reversible
   canary migration. Do not tie this to public access,
   registration, email, category permissions or unrelated redesign.
3. Define account eligibility, profile visibility and recovery expectations against
   existing settings before designing identity/profile/social extensions. Plan ordinary
   member and restricted-category browser tests with real eligible accounts.
4. Resolve native Chat 403 and complete physical-device, broader accessibility and
   authentication/recovery qualification as explicit future requirements, rather than
   expanding visual scope to compensate for missing tests.
5. Treat PSS as a later narrow integration study: compare bundled provider adapters with
   actual entitlement needs, keep secrets external and recognition separate from access.
   Do not create a forum-specific payment/identity platform by implication.
6. Keep permanent artwork, a 3D renderer and shaders independent of navigation/platform
   consolidation. The corrected temporary Textmode integration remains unchanged.

These are ordered planning recommendations, not a newly assigned 1.4.2 implementation
or an approved production rollout. The prior [milestone ledger](MILESTONES.md) remains
historical and its three local finalization commits are preserved.
