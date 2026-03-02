# Phase 1: Inline Text Editing Foundation

## Purpose
Enable click/focus inline text editing in the live preview and sync edits back into structured template content.

## Feature Inventory

| Feature | What it does | How it works | Fit in overall program |
|---|---|---|---|
| Editable preview wrappers | Makes specific text nodes directly editable | `contentEditable` wrappers emit structured messages | Replaces form-only editing with on-canvas editing |
| Preview-to-editor patch channel | Sends edit payloads from iframe to parent CMS editor | `postMessage` with `sectionId`, `fieldKey`, `itemIndex`, `value` | Keeps source-of-truth state in CMS editor |
| Schema-safe section patching | Updates only known section data nodes | Patch `_sections` by id/field/index, preserving shape | Prevents DOM-level corruption |
| Click-to-select synchronization | Opens matching section/field while editing | Existing `cmsSelect` path on focus/click | Keeps side panel and canvas aligned |
| Link-safe preview editing | Prevents accidental navigation while editing | Disable link behavior in preview mode | Preserves editing focus and avoids context loss |
| Template coverage baseline | Supports both `home` and `drillVisualization` text fields | Attach wrappers to major string/text/list fields | Delivers immediate value to current templates |

## Implementation Tasks
- [x] Create reusable preview editing bridge utilities/components.
- [x] Add `cmsInlineEdit` message handling in CMS editor page.
- [x] Implement structured `_sections` patching for inline edits.
- [x] Wire inline wrappers into `drillVisualization` renderer.
- [x] Wire inline wrappers into `home` renderer.
- [x] Ensure preview links are non-navigating during edit interactions.

## End-to-End Test Tasks
- [ ] Click text in preview highlights/selects matching CMS field.
- [ ] Edit hero headline/body in drill preview and observe side-state update.
- [ ] Edit list item text and verify indexed list patch behavior.
- [ ] Save, reload, and confirm inline edits persist.
- [ ] Public `/<slug>` render remains unchanged in non-preview mode.
- [x] `npm run lint` passes.
- [x] `npm run build` passes.
