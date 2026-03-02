# Module 3: CMS Authoring

## Purpose
Enable stakeholders to create and edit drill visualization pages from forms, without touching code.

## Feature Inventory (>=5)

| Feature | What it does | How it works | Fit in overall program |
|---|---|---|---|
| Template selection in create flow | Lets editor choose drill visualization skeleton | Add option in CMS template pickers | Entry point for no-code authoring |
| Structured section editor | Field-by-field edit UI for each section | Reuses section field renderer for string/text/url/image/list | Converts static HTML into controlled content ops |
| Section ordering control | Reorders narrative blocks via drag/drop | Existing reorder logic over section IDs | Lets teams tune persuasion sequence |
| Section lifecycle controls | Add/remove section instances safely | Type-scoped section add + delete actions | Allows iterative page tuning over time |
| Inline media field support | Supports image URL/manual upload/library pick | Uses existing image upload + media modal flow | Enables visual updates without dev assistance |
| Save/publish workflow | Persists data and publish toggle | Existing `pages.update` mutation path | Keeps editorial governance aligned with current CMS |

## Implementation Tasks
- [x] Add `drillVisualization` to CMS template chooser pages.
- [x] Generalize section editor logic so non-home section templates are editable.
- [x] Ensure section add/remove/reorder works for drill visualization sections.
- [x] Ensure field controls render correctly for all field types.
- [x] Ensure save and publish flow writes valid structured content.

## End-to-End Test Tasks
- [x] Create new drill visualization page from CMS and open editor.
- [x] Edit headings/body/list/link/image fields, save, reload, and verify persistence.
- [x] Reorder sections and verify rendered order changes publicly.
- [x] Add and remove sections; verify no broken preview or save errors.
- [x] Publish/unpublish state behaves exactly like existing templates.
