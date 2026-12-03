# Data management

Portfolio content is maintained as typed repository data; payment recognition is stored in PostgreSQL through Neon. There is no CMS, content-collection configuration, ORM, upload API, or automatic migration runner.

## Repository content

| File under `src/data/` | Consumed behavior |
| --- | --- |
| `projects.ts` | `Project[]`; numbered project rows render title, joined tags, link |
| `work.ts` | `WorkEntry[]`; title/type and optional issuer/date/description/link in the reel |
| `gallery.ts` | `GalleryEntry[]`; title, asset URL, alt, creation date, optional type/size |
| `links.ts` | `LinkEntry[]`; type-priority and case-insensitive name sorting |
| `interests.ts` | Games, hobbies, and loves used in lists and canvas text |
| `codec.ts` | Ordered speaker/text dialogue embedded as JSON and rotated in-browser |
| `support/supporterTypes.ts` | Contribution source, asset, record, and display types |
| `support.ts` | Placeholder support-method data for the inactive SupportCard path |

For a gallery addition, place the image under `public/assets/artwork/` and add an entry such as:

```ts
{
  title: 'Example artwork',
  src: '/assets/artwork/example.webp',
  alt: 'A descriptive account of the artwork',
  date: '2026-12-03',
  type: 'artwork',
  size: 'wide',
}
```

That filename is illustrative; create it before referencing it. Root-relative public asset URLs omit `public/`. Gallery order is computed from dates, not array position. The schema's `type` field does not currently create separate gallery routes.

## Shared contribution ledger

`support_contributions` is the board's source. Repositories read/write public name and normalized name, anonymous choice, integer USD cents, source (`stripe`, `crypto`, `manual`), asset/native amount, support timestamp, moderation fields, and Stripe event/session IDs. The Stripe insert relies on database defaults for the primary key and uniqueness constraints for duplicate suppression.

The repository does not include the original ledger's creation migration. The embedded test schema models the constraints needed for tests but is not a complete approved production bootstrap or backup. A new database cannot be reconstructed solely by applying the two tracked migrations. Obtain and review the real ledger DDL before provisioning; database roles, backups, retention, and recovery procedures are not established here.

`supporterRepository.ts` selects all contributions ordered by time, with a three-second fetch timeout. It filters malformed amounts/dates/enums, maps cents to display dollars, and sets valid database rows as verified. There is no independent provider verification on board reads, pagination, or public supporter JSON API. Publication rules are applied server-side in `SupporterDisplay.astro` through `supporterPrivacy.ts`; the browser receives rendered views rather than the full raw database result.

## Crypto pending orders

`migrations/001_support_crypto_payments.sql` creates `public.support_crypto_payments`, referencing the existing ledger. It records order/binding state, public identity/privacy, pledge, asset/network mapping, provider ID/status/time, expected deposit amount/address, actual incoming amount, IPN/confirmation times, and eventual contribution link. It enforces allowed mappings, identity consistency, unique provider/payment linkage, and an index for unconfirmed orders.

`migrations/002_support_crypto_settlement.sql` adds nullable `expected_outcome_currency`, `outcome_currency`, and nonnegative non-NaN `outcome_amount`. Together the files define 26 pending-table columns. Existing orders receive no guessed backfill; missing expected settlement prevents new finished promotion. Native decimal amounts use `numeric(78,30)` or bounded decimal strings rather than floating-point currency comparisons.

Both migrations use transactions and are not idempotent. They run neither during checks/build nor requests. Existing notes record application on October 5, 2026, while file comments retain approval/proposal language. Neither proves the state of a particular target database today. Inspect its catalog before any explicitly authorized application, in numeric order. This initiative did not query or modify an external database.

The pending table does not persist API/IPN secrets, private keys, sender wallets, full provider responses, or raw IPNs. It does retain public deposit instructions and payment identifiers. Browser storage is limited to the same-tab recovery record described in [Support payments](Support-Payments). No retention/deletion job or automatic refund reversal exists.

Sources: [data modules](https://github.com/Haru3S/phoxy-web/tree/a9822a1/src/data), [supporter repository](https://github.com/Haru3S/phoxy-web/blob/a9822a1/src/lib/support/supporterRepository.ts), [contribution repository](https://github.com/Haru3S/phoxy-web/blob/a9822a1/src/lib/support/contributionRepository.ts), [migrations](https://github.com/Haru3S/phoxy-web/tree/a9822a1/migrations).

Related: [Architecture](Architecture), [Configuration](Configuration), [Security](Security).
