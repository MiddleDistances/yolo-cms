# Module 5: Import and QA

## Purpose
Ensure the new template works through bulk import paths and is validated with repeatable checks.

## Feature Inventory (>=5)

| Feature | What it does | How it works | Fit in overall program |
|---|---|---|---|
| Import compatibility | Allows YAML/JSON pages to set `drillVisualization` + content | Existing `importSite.run` accepts template/content payload | Supports rapid skeleton provisioning |
| Asset reference rewriting | Keeps imported image refs portable | `asset:` path rewriting to `/public` URLs | Enables content teams to import without manual URL edits |
| Strict validation checks | Protects navbar/page links in imports | Existing strict navbar ref behavior | Reduces broken navigation in deployments |
| Regression verification | Confirms old templates still function | Run lint/build + smoke checks across routes | Prevents breaking current CMS users |
| Documentation audit trail | Tracks done/not-done task state per module | Checklists in plan files updated during execution | Makes long-running work transparent and controllable |
| Manual smoke matrix | Defines exact route/action checks | Route-by-route validation list | Reproducible QA for stakeholders |

## Implementation Tasks
- [x] Verify importer accepts pages with new template key and sectioned content.
- [x] Add/adjust docs if import examples need new template sample.
- [x] Run lint and production build after all changes.
- [x] Run manual smoke checks for CMS create/edit/preview/public routes.
- [x] Update all module checklists to reflect actual completion.

## End-to-End Test Tasks
- [x] Import page in dry-run and apply mode with `drillVisualization` content.
- [x] Validate rendered output on public route after import.
- [x] Validate CMS editor loads imported content into section fields correctly.
- [x] Execute `npm run lint` successfully.
- [x] Execute `npm run build` successfully.
