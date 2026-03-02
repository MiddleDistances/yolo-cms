# Live Preview Editing Upgrade Plan

Goal: Add true on-canvas editing in CMS live preview so stakeholders can click text, type directly, and see edits persisted into the template content model.

Execution policy:
- Define work by phase with explicit sub-jobs.
- Implement incrementally (foundation first, then richer tools).
- Keep schema-safe updates (no arbitrary DOM persistence).
- Validate each phase end-to-end before marking complete.

Phase map:
- `01-phase-inline-text-editing.md`
- `02-phase-floating-toolbar-richtext.md`
- `03-phase-style-toolbar-and-tokens.md`
- `04-phase-guardrails-permissions-and-undo.md`
- `05-phase-qa-rollout-and-observability.md`
- `06-qa-matrix.md`
- `07-rollout-runbook.md`

Status:
- [ ] Phase 1 complete (manual QA pending)
- [ ] Phase 2 complete (manual QA pending)
- [ ] Phase 3 complete (manual QA pending)
- [ ] Phase 4 complete (manual QA pending)
- [ ] Phase 5 complete (UAT pending)

Completion rule:
- A phase is complete only when implementation tasks and E2E validation tasks are both checked.
