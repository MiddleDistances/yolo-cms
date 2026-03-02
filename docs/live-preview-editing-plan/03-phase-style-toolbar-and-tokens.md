# Phase 3: Style Toolbar + Token-Aware Controls

## Purpose
Add typography and color controls in-context while mapping style changes back to controlled design tokens or approved inline style fields.

## Feature Inventory

| Feature | What it does | How it works | Fit in overall program |
|---|---|---|---|
| Typography controls | Adjust size/weight/line-height | Toolbar + constrained value lists | Enables stakeholder fine-tuning |
| Color picker | Adjust text/accent colors | Token picker first, custom fallback with validation | Supports branded content iteration |
| Token mapping | Writes style choices to `_theme` where possible | Field-to-token mapping matrix | Keeps style system consistent |
| Per-field style overrides | Allows opt-in local overrides | Limited schema fields for exceptions | Handles edge cases without global drift |
| Instant visual feedback | Reflects style edits in preview immediately | Existing live preview sync pipeline | Accelerates review loop |
| Reset to preset | Reverts local style tweaks fast | One-click rollback to theme defaults | Prevents style debt accumulation |

## Implementation Tasks
- [x] Define style capability map by template field.
- [x] Build compact style toolbar controls (size, weight, color).
- [x] Add token/override write path in CMS content model.
- [x] Add reset/revert actions for field and section scopes.
- [x] Validate color/font values before persistence.

## End-to-End Test Tasks
- [ ] Change text color/size and verify preview + saved state.
- [ ] Confirm token-mapped updates appear in public render.
- [ ] Verify reset actions restore defaults.
- [ ] Verify invalid values are rejected/sanitized.
- [ ] Ensure existing `_theme` controls still work.
