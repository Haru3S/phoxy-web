# Components

Astro components render HTML from frontmatter and props. Browser scripts are imported from `<script>` blocks; the sunset visual uses a custom element, while framework hydration is not used. The source groups components by feature, with shared navigation, layout, and admonitions.

| Source under `src/components/` | Responsibility and collaborators |
| --- | --- |
| `hero/Hero.astro` | Layered images, Scout button, scroll affordance; `hero.ts` handles movement, scrolling, random voice lines |
| `about/About.astro` | Static introduction and animation asset |
| `navigation/MainNav.astro` | Portfolio Home, Contact, Links anchors |
| `navigation/PageNav.astro` | Two props, `first` and `second`, each with label, href, and icon |
| `projects/Projects.astro`, `ProjectCard.astro` | Map projects to numbered rows; card receives `project` and `index` |
| `work/Work.astro`, `WorkCard.astro` | Work reel; optional `entries` prop defaults to work data; card receives `entry` and `index` |
| `gallery/Gallery.astro`, `GalleryItem.astro` | Sort artwork by descending date; item prop controls image, date, alt, size; edge controller adjusts transform origin |
| `contact/Contact.astro`, `ContactMessage.astro`, `ContactVisual.astro` | Clock, offline message dialog, email copy, procedural canvases |
| `interests/Interests.astro`, `CodecVisual.astro`, `SunsetVisual.astro`, `LoveField.astro` | Data-driven lists/dialogue plus CSS reels and procedural visuals |
| `links/LinkCard.astro`, `LinkVisual.astro` | External anchor from a `link` prop; textmode renderer |
| `support/SupportHome.astro` | Method picker; controls are declared directly in the template |
| `support/FiatSupport.astro`, `CryptoSupport.astro`, `TF2Support.astro` | Stripe form, crypto instructions workflow, external trade link |
| `support/SupporterDisplay.astro` | Reads and validates ledger rows server-side, applies privacy, renders three board views |
| `support/SupportVisual.astro` | Textmode koi pond driven by `supportVisual.ts` |
| `ui/Admonition.astro` | Slotted note with optional `title` and `type`; note, tip, important, warning, caution |
| `404/404Visual.astro` | Canvas grid with `notFoundVisual.ts`; page controller handles text/audio |
| `footer/Footer.astro` | Navigation, signature, year evaluated when portfolio is built |

## Shared contracts

`src/layouts/Layout.astro` accepts optional `title` and `description`, supplies English document metadata, imports fonts/icons/global styles, and loads shared sound and entrance behavior. It imports `Analytics` but never renders it; configured adapter analytics is separate.

Controllers identify controls with hooks such as `data-fiat-step`, `data-crypto-step`, and `data-support-page`. Markup and script changes must keep those contracts aligned. The crypto controller throws on missing required elements and uses an initialization marker to avoid duplicate binding. CSS classes and `hidden`/`aria-hidden` attributes govern visibility; panels do not create new API routes.

`Admonition` uses `role="alert"` for warning/caution and `role="note"` otherwise. Its content is a slot:

```astro
<Admonition type="note" title="PUBLIC DISPLAY NAME">
  <p>This label appears on the supporter board.</p>
</Admonition>
```

## Inactive and incomplete pieces

`support/SupportCard.astro` consumes the placeholder shape in `src/data/support.ts`, but current pages do not import it. `Project` data includes description and optional image fields, while the current row template renders title, tags, number, and link. Do not assume every type field has a visible presentation.

Sources: [component tree](https://github.com/Haru3S/phoxy-web/tree/a9822a1/src/components), [layout](https://github.com/Haru3S/phoxy-web/blob/a9822a1/src/layouts/Layout.astro), [data tree](https://github.com/Haru3S/phoxy-web/tree/a9822a1/src/data).

Related: [Design system](Design-System), [Features](Features), [Data management](Data-Management).

## Animation and interaction references

See [Textmode and character animations](Textmode-Animations) for renderer ownership, lifecycle differences, resource limits, and validation. See [Design system](Design-System) for audio preferences.

`ui/SkeletonImage.astro` accepts native image attributes plus required numeric width/height, preserves the source and lazy/responsive attributes, and supplies a dimensioned wrapper and unavailable state. `GalleryItem.astro` obtains dimensions from local asset metadata; `skeletons.ts` owns the shared browser lifecycle. See [Design system](Design-System).
