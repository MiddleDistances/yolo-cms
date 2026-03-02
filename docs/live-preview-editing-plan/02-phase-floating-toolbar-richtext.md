# Phase 2: Floating Toolbar + Rich Text

## Purpose
Add contextual text formatting controls via a floating toolbar on selected text, without breaking structured content storage.

## Feature Inventory

| Feature | What it does | How it works | Fit in overall program |
|---|---|---|---|
| Text selection detection | Detects selection inside editable nodes | Selection API + active editable anchor tracking | Enables contextual tool UI |
| Floating bubble toolbar | Shows formatting tools near selection | Absolute/fixed bubble positioned from selection rect | Familiar Webflow-like editing UX |
| Minimal rich text marks | Supports bold/italic/link for text fields | Apply marks through editor abstraction, not raw HTML paste | Adds expressive copy control safely |
| Field-type aware tools | Hides tools for non-rich fields | String vs text/richtext capability map | Prevents unsupported formatting actions |
| Toolbar keyboard shortcuts | Improves speed for editors | Cmd/Ctrl+B, Cmd/Ctrl+I, escape to close | Practical editing ergonomics |
| Sanitized mark persistence | Stores clean markup in allowed fields only | Normalize outbound value before patch/save | Reduces invalid HTML risks |

## Implementation Tasks
- [x] Introduce rich text-capable field config for eligible template fields.
- [x] Add selection tracking and floating toolbar container in preview.
- [x] Implement bold/italic/link actions for rich text fields.
- [x] Add keyboard shortcuts and focus handling.
- [x] Add sanitization pass before commit.

## End-to-End Test Tasks
- [ ] Select text and open toolbar consistently across sections.
- [ ] Apply/remove bold and italic; verify persistence.
- [ ] Add/edit/remove link formatting safely.
- [ ] Ensure non-rich fields do not expose rich toolbar.
- [ ] Verify no regressions in plain inline editing workflow.
