# Module 1: Template Data Model

## Purpose
Define the structured content model for the drill visualization page so non-technical users can edit content while layout remains stable.

## Feature Inventory (>=5)

| Feature | What it does | How it works | Fit in overall program |
|---|---|---|---|
| `drillVisualization` template key | Adds a dedicated page template for the skeleton | Registers in `src/lib/templates/index.tsx` and template map | Enables selecting this skeleton in CMS |
| Section definitions | Enumerates editable blocks and fields | Uses `TemplateSectionDefinition` for each section type | Drives form generation in CMS editor |
| Default content payload | Provides production-like starter copy | `defaultContent` contains `_sections` array with typed sections | Gives immediate preview and editable baseline |
| Content coercion/normalization | Prevents malformed content from breaking render | Coerces unknown input into safe sectioned structure | Supports legacy data and import safety |
| Link/image-safe field typing | Distinguishes string, text, url, image, stringList | Reuses field types from template types | Keeps data shape valid for renderer + CMS |

## Implementation Tasks
- [x] Add `src/lib/templates/drillVisualization.tsx` with section schema and renderer component.
- [x] Register template in `src/lib/templates/index.tsx`.
- [x] Add coercion path for `drillVisualization` content shape.
- [x] Ensure defaults cover hero, cards, feature rows, proof, resources, CTA, footer.
- [x] Export labels for CMS template pickers.

## End-to-End Test Tasks
- [x] New page can be created with `template: drillVisualization` and receives default content.
- [x] Malformed/empty content still renders safely via coercion.
- [x] URL/image fields preserve valid links and tolerate blank values.
- [x] Section order and IDs remain stable through edit-save-render cycle.
- [x] Template key round-trips through Convex page `create/get/update`.
