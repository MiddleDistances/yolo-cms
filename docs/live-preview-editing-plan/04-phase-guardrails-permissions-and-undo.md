# Phase 4: Guardrails, Permissions, and Undo

## Purpose
Harden the editing experience with safer mutation controls, role boundaries, and recovery tools.

## Feature Inventory

| Feature | What it does | How it works | Fit in overall program |
|---|---|---|---|
| Dirty state indicators | Shows unsaved inline edits clearly | Track local draft vs saved snapshot | Prevents accidental data loss |
| Undo/redo stack | Reverts recent inline edits | Command stack scoped by page session | Boosts editor confidence |
| Role-based edit controls | Limits style/content tools by role | Permission checks in CMS session + UI gating | Supports governance at scale |
| Change conflict warnings | Alerts on stale editing sessions | Revision/updated-at checks before save | Reduces overwrite risk |
| Atomic save boundaries | Commits grouped edits together | Batched content patch commit | Cleaner history and safer writes |
| Validation error surfacing | Explains rejected edit immediately | Inline toasts + field markers | Faster correction loop |

## Implementation Tasks
- [x] Add client-side dirty tracking for inline edits.
- [x] Implement session-scoped undo/redo for inline commands.
- [x] Add role capability checks for text/style controls.
- [x] Add stale-write detection before save.
- [x] Improve error surfacing for failed inline patches.

## End-to-End Test Tasks
- [ ] Undo/redo works for text and list edits.
- [ ] Restricted role cannot access style tools.
- [ ] Stale session warns before overwrite.
- [ ] Save succeeds after resolving conflicts.
- [ ] Dirty indicators clear after successful save.
