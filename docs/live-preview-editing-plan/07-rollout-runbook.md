# Inline Editing Rollout Runbook

## Feature Flags
- `NEXT_PUBLIC_CMS_INLINE_EDITING`
  - `1` (default): on-canvas inline editing enabled.
  - `0`: disables contentEditable mode and preserves click-to-select behavior.
- `NEXT_PUBLIC_CMS_INLINE_STYLE_EDITING`
  - `1` (default): style controls available (role-gated).
  - `0`: disables inline style tools while leaving text editing available.

## Phased Rollout
1. Enable in local/dev only.
2. Internal admin cohort validation.
3. Editor cohort validation.
4. Full CMS rollout.

## Observability
- Telemetry event stream: `window` event name `cms:telemetry`.
- Key events:
  - `preview_update_sent`
  - `preview_update_applied`
  - `inline_edit_committed`
  - `inline_style_applied`
  - `inline_theme_token_changed`
  - `save_success`, `save_error`, `save_conflict`
- Optional debug logging:
  - `localStorage.setItem('cmsTelemetryDebug', '1')`

## Health Checks
- Preview latency indicator updates and remains stable under active typing.
- Save succeeds with no conflict in single-session edit.
- Conflict protection triggers in multi-session stale save scenario.
- Public route renders expected styled/rich content.

## Rollback Procedure
1. Set `NEXT_PUBLIC_CMS_INLINE_EDITING=0`.
2. Redeploy frontend.
3. Verify CMS preview uses click-to-select and saves still function.
4. Keep style flag off (`NEXT_PUBLIC_CMS_INLINE_STYLE_EDITING=0`) if style regressions are suspected.

## Incident Notes
- If rich formatting appears broken, inspect sanitized output first (allowed tags/attrs).
- If preview stalls, inspect `postMessage` traffic and telemetry events.
- If role restrictions fail, validate `auth.me` response and session role.
