# Module 6: Style Simulation System (CaseFLEET Fidelity)

## Purpose
Replicate and simulate the design language of the CaseFLEET drill visualization page while keeping the existing no-code CMS editing workflow.

## Scope
- Add a theme layer to drill template content (`_theme`) separate from copy (`_sections`).
- Introduce a scoped CaseFLEET CSS skin using semantic classes and CSS variables.
- Add CMS design controls so non-engineers can tune styling without touching code.
- Preserve existing save/preview/publish/import flows.

## Feature Inventory (>=5)

| Feature | What it does | How it works | Fit in overall program |
|---|---|---|---|
| Theme object in content | Stores design tokens with page content | Adds `_theme` object to `drillVisualization` template content | Separates styling concerns from copy schema |
| CaseFLEET preset skin | Applies source-inspired CSS system | New scoped stylesheet with `drill-*` semantic classes + CSS vars | Enables high-fidelity style replication |
| Semantic renderer classes | Stabilizes styling hooks | Refactors renderer markup to include `drill-*` class structure | Allows reusable presets and future skins |
| CMS design controls | Lets stakeholders tune style safely | Adds form controls for key tokens (color, radius, spacing, gradients) | Delivers “Webflow-like” style iteration in CMS |
| Theme coercion | Prevents broken styles from malformed data | Coerces/sanitizes `_theme` values with defaults | Keeps renders resilient during imports/edits |
| Preview parity flow | Shows style changes live | Existing iframe preview now carries themed content | Fast visual sign-off for stakeholder reviews |

## Implementation Tasks
- [x] Extend `drillVisualization` template content shape with `_theme`.
- [x] Add default CaseFLEET-inspired theme tokens.
- [x] Add `_theme` coercion in template normalization.
- [x] Refactor drill renderer to semantic `drill-*` class names.
- [x] Add scoped CSS file for CaseFLEET-style visual system.
- [x] Wire stylesheet into global app CSS.
- [x] Add CMS design controls for drill theme tokens.
- [x] Ensure preview/save/publish include design changes.

## End-to-End Test Tasks
- [x] Create a drill page and verify baseline visual parity vs source skeleton.
- [x] Edit theme colors/radius/spacing and confirm live preview updates.
- [x] Save and reload editor; verify theme values persist.
- [x] Verify public `/<slug>` render uses saved theme values.
- [x] Confirm draft/preview gating behavior remains unchanged.
- [x] Run `npm run lint`.
- [x] Run `npm run build`.
