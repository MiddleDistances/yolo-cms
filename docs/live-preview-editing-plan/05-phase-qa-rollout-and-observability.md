# Phase 5: QA, Rollout, and Observability

## Purpose
Ship the new editing mode safely with explicit QA gates, rollout controls, and production visibility.

Supporting artifacts:
- `docs/live-preview-editing-plan/06-qa-matrix.md`
- `docs/live-preview-editing-plan/07-rollout-runbook.md`

## Feature Inventory

| Feature | What it does | How it works | Fit in overall program |
|---|---|---|---|
| Test matrix automation | Validates core inline flows repeatedly | Route/template/browser matrix checklist and scripts | Reduces manual misses |
| Feature flags | Enables gradual rollout | Gate by template/site/user cohort | Low-risk launch control |
| Interaction telemetry | Measures adoption and friction | Log select/edit/commit/error events | Data-driven iteration |
| Performance budgets | Keeps typing/editing responsive | Track postMessage frequency + render cost | Protects UX under load |
| Operational runbook | Documents failure and rollback paths | On-call notes + troubleshooting docs | Faster incident handling |
| Acceptance sign-off | Aligns product/design/stakeholders | Structured UAT checklist | Clear readiness criteria |

## Implementation Tasks
- [x] Define inline-editing QA matrix.
- [ ] Execute inline-editing QA matrix.
- [x] Add feature flag around inline edit mode.
- [x] Add telemetry hooks for edit lifecycle events.
- [x] Add simple perf instrumentation around preview sync.
- [x] Publish rollout and rollback playbook.

## End-to-End Test Tasks
- [ ] QA matrix passes on home + drill templates.
- [ ] Flag off restores legacy click-to-select behavior.
- [ ] Telemetry events are emitted with expected payloads.
- [ ] Typing remains responsive under sustained edits.
- [ ] UAT sign-off completed.
