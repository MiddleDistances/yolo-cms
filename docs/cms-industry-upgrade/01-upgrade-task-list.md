# CMS Industry-Standard Upgrade Tasks

Date: March 2, 2026

## Phase 1: Structure and Editing Ergonomics
- [x] Containerized page structure in template editor.
- [x] Explicit inner field groups (schema-driven, not just heuristics).
- [x] Collapsible major sections and inner groups.
- [x] Rename major containers in-editor.
- [x] Add/delete sections.
- [x] Duplicate sections.
- [x] Rename section instances.
- [x] Group-level image component insertion (add/remove/edit/upload).
- [x] Expand all / collapse all controls.
- [ ] Add a dedicated Layers panel (containers > sections > field groups).
- [ ] Support drag-and-drop reordering in Layers across containers and groups.
- [ ] Add search/filter over layers.

## Phase 2: Reuse and Modularity
- [ ] Save section as reusable preset.
- [ ] Insert preset into page.
- [ ] Convert section to shared component (definition/instance model).
- [ ] Update definition and propagate to instances.
- [ ] Detach instance from definition for one-off customization.

## Phase 3: Responsive and Presentation Controls
- [ ] Breakpoint-specific field overrides (desktop/tablet/mobile).
- [ ] Breakpoint visibility toggles per section/group/component.
- [ ] Breakpoint-specific spacing/layout controls for containers/sections.
- [ ] Preview device switcher in CMS preview pane.
- [ ] Validation for missing breakpoint fallbacks.

## Phase 4: Collaboration and Governance
- [ ] Stage workflow: Draft -> Review -> Approved -> Published.
- [ ] Role-based transitions and publish permissions.
- [ ] Inline comments and threaded discussions on sections/groups.
- [ ] Assignment and due-date metadata on content changes.
- [ ] Change request/approval trail per publish.

## Phase 5: Delivery Intelligence
- [ ] Scheduling UI for sections and variants.
- [ ] Audience targeting rules (URL/device/custom attributes).
- [ ] Section-level A/B testing with weighted split.
- [ ] Conversion/engagement metric integration for variants.
- [ ] Rollout safety controls (kill switch, fallback variant).

## Phase 6: Reliability and Recovery
- [ ] Section-level history snapshots and restore.
- [ ] Visual diff before publish.
- [ ] Better merge/conflict workflow (choose local/server per block).
- [ ] Audit log surface in CMS UI.
- [ ] Safe rollback to prior published snapshot.

## In-progress now
- [~] Phase 1 hardening and UX polish after initial rollout.

