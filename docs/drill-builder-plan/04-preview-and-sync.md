# Module 4: Preview and Sync

## Purpose
Guarantee immediate, trustworthy preview behavior while editing drill visualization content.

## Feature Inventory (>=5)

| Feature | What it does | How it works | Fit in overall program |
|---|---|---|---|
| Live iframe preview | Shows current draft while typing | `postMessage` from editor to `/cms/preview` | Increases stakeholder confidence during edits |
| Preview template rendering | Renders drill template in preview route | Extend preview route renderer for new template | Keeps authoring and live page render aligned |
| Ready/handshake protocol | Avoids lost initial preview message | `cmsPreviewReady` then `cmsPreviewUpdate` | Ensures consistent first paint of draft state |
| Cross-view reload signals | Refreshes preview panes after global changes | `bumpCmsPreviewReload` + localStorage event | Keeps dashboard preview in sync with edits |
| Draft visibility rules | Preview drafts only for authenticated editors | Existing `preview=1` + session-token gate | Prevents draft leakage to public visitors |

## Implementation Tasks
- [x] Extend `/cms/preview` to render `drillVisualization` payload.
- [x] Ensure editor sends payload compatible with template renderer.
- [x] Verify handshake works when iframe loads before/after parent events.
- [x] Verify cross-tab/cross-page preview reload still works.
- [x] Confirm draft preview banners/behavior remain correct.

## End-to-End Test Tasks
- [x] Typing in CMS updates preview pane for drill visualization without full save.
- [x] Refreshing preview iframe maintains current content state.
- [x] Preview route handles malformed payload safely (no crash).
- [x] Draft page with `?preview=1` is visible only with CMS session.
- [x] Non-preview public route still hides draft pages.
