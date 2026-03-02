# Inline Editing QA Matrix

## Scope
Validate phase 1-5 behavior for on-canvas editing in CMS preview.

## Environments
- Local: `npm run dev` (frontend + Convex)
- Browser baseline: latest Chrome, Safari, Firefox

## Core Matrix

| Area | Route | Action | Expected |
|---|---|---|---|
| Selection sync | `/cms/pages/:id` | Click inline text in preview | Matching section + field opens in editor pane |
| Plain edit | `/cms/pages/:id` | Edit non-rich text field and blur | Value updates in form state and persists on save |
| Rich marks | `/cms/pages/:id` | Select rich text, apply bold/italic/link | Markup persists after blur/save/reload |
| Rich style | `/cms/pages/:id` | Apply size/color from floating toolbar | Styled span persists and renders publicly |
| Theme token style | drill template page | Use toolbar theme token controls | `_theme` updates and public page reflects token change |
| Undo/redo | `/cms/pages/:id` | `Cmd/Ctrl+Z` then redo | Previous/next inline states restored |
| Conflict guard | two editor sessions | Save in tab A then save stale tab B | Tab B gets conflict warning and blocked save |
| Role gating | editor account | Open preview toolbar | Content edit allowed, style tools restricted |
| Feature flag off | env `NEXT_PUBLIC_CMS_INLINE_EDITING=0` | Reload CMS preview | Falls back to click-to-select (no contentEditable) |
| Preview perf | `/cms/pages/:id` | Continuous typing ~30s | Preview remains responsive; latency indicator updates |

## Regression Matrix

| Area | Route | Expected |
|---|---|---|
| Public render | `/<slug>` | Renders without CMS-only overlays/toolbars |
| Non-preview draft guard | `/<slug>` for draft | Hidden unless `?preview=1` with session |
| CMS sections | `/cms/pages/:id` | Add/remove/reorder still works |
| Import flow | `/cms/import` | Imported pages still editable and renderable |

## Sign-off
- [ ] Product sign-off
- [ ] Design sign-off
- [ ] Stakeholder sign-off
- [ ] Engineering release approval
