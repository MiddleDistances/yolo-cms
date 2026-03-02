# CMS Builder Audit (as of March 2, 2026)

## Scope
This audit compares the current Yolo CMS builder experience against common capabilities in modern visual builders (Webflow, Framer, Builder.io) for stakeholder-friendly page assembly and content operations.

## External benchmark references
- Webflow Navigator (hierarchical tree, rename, reorder, expand/collapse): https://help.webflow.com/hc/en-us/articles/33961320786451
- Webflow Style panel (section-level controls, expand/collapse-all, class-based reuse, breakpoints): https://help.webflow.com/hc/en-us/articles/33961362040723-Style-panel-overview
- Webflow Components overview (reusable configurable blocks with definition/instance model): https://help.webflow.com/hc/en-us/articles/33961303934611-Components-overview
- Webflow Page branching (parallel safe page work): https://help.webflow.com/hc/en-us/articles/33961355506195
- Framer text style breakpoints (desktop/tablet/mobile adaptation): https://framerapp.com/help/articles/setting-text-styles-breakpoints/index.html
- Builder scheduling (calendar + entry scheduling): https://www.builder.io/c/docs/scheduler and https://www.builder.io/c/docs/scheduling
- Builder targeting and personalization: https://www.builder.io/c/docs/guides/targeting-and-scheduling/
- Builder A/B testing: https://www.builder.io/c/docs/working-with-versions
- Builder content governance workflows/rules: https://www.builder.io/c/docs/content-governance/

## Current status summary
### Builder structure and authoring
- Top-level template containers exist and are reorderable.
- Sections can be added and deleted.
- Sections support inline field editing and per-field collapse.
- Drill template now has explicit inner field groups (schema-defined).
- Group-level image components can now be added/edited/removed in CMS.

### Gaps against modern builder expectations
1. Tree navigation and structure control
- Missing a dedicated left-side Layers tree with nested drag-and-drop across containers/sections/inner groups.
- Missing fast search/filter for large page structures.

2. Reusable components and presets
- Missing reusable section presets/component library (save once, reuse many pages).
- Missing “detach from preset” and “update all instances” flows.

3. Responsive controls
- Missing breakpoint-specific field/style overrides in CMS authoring experience.
- Missing visibility toggles by breakpoint.

4. Governance and collaboration
- Missing stage-based workflow (draft/review/approved/published) and role-based transitions.
- Missing robust on-canvas comment/review loop inside this CMS.

5. Experimentation and delivery controls
- Missing per-section targeting, scheduling, and A/B test controls.
- Missing analytics tie-in for variation outcomes.

6. Operational safety and history
- Missing fine-grained content history UI (restore single section/group state).
- Missing conflict-resolution UI beyond “reload latest”.

## Use-case impact
- Marketing teams can now perform high-confidence copy and image iteration within defined template boundaries.
- Design operations still require engineer support for reusable systems, advanced responsive behavior, and campaign orchestration.
- Enterprise governance use-cases (approval chains, experimentation, audience segmentation) remain partially covered.

## Recommended implementation direction
- Prioritize structure and reuse first (layers tree + section preset system).
- Then add responsive controls and collaboration workflow.
- Then add targeting/scheduling/experimentation and reporting.

