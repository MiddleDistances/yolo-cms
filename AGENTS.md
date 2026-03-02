# Repository Guidelines

## Project Structure & Module Organization
- `src/app/`: Next.js App Router routes. Public pages are rendered from `src/app/[slug]/page.tsx`; the CMS lives under `src/app/cms/`.
- `src/components/`: Shared UI components (navbar, editors, media modal, etc.).
- `src/lib/`: Client helpers (sessions, preview reload) and the template system in `src/lib/templates/`.
- `convex/`: Convex backend (queries/mutations, auth helpers, `schema.ts`). `convex/_generated/` is codegen output—don’t edit by hand.
- `public/`: Static assets served from `/` (e.g., `public/logo.png` → `/logo.png`).
- `content/`: Optional YAML specs for bulk site import (see `docs/import-site.md`).

## Build, Test, and Development Commands
- `npm install`: Install dependencies (repo uses `package-lock.json` → prefer npm).
- `npm run dev`: Run frontend + backend in parallel (Next.js + `convex dev`).
- `npm run dev:frontend`: Run Next.js only (defaults to `http://localhost:3000`).
- `npm run dev:backend`: Run Convex only (writes `NEXT_PUBLIC_CONVEX_URL` to `.env.local`).
- `npm run lint`: Run ESLint.
- `npm run build` / `npm run start`: Production build and serve.
- `npm run convex:codegen`: Regenerate `convex/_generated/` after backend/schema edits.
- `npm run import:site`: Import a YAML site spec via Convex (requires CMS auth env vars; see `docs/import-site.md`).

## Coding Style & Naming Conventions
- TypeScript + React, strict typechecking. Use 2-space indentation.
- Components: `PascalCase.tsx`; utilities/modules: `camelCase.ts`.
- Prefer existing patterns: new page “layouts” belong in `src/lib/templates/`, not ad-hoc routes.

## Testing Guidelines
- No dedicated test suite yet. Before opening a PR, run `npm run lint` and `npm run build`, then smoke-test `/cms`, `/cms/import`, and a public `/<slug>` page.

## Commit & Pull Request Guidelines
- Git history is informal; use clear, scoped commits going forward (e.g., `feat(cms): add import flow`, `fix(convex): validate navbar slugs`).
- PRs should include: a short “what/why”, steps to test, screenshots for UI changes, and a note if `convex/schema.ts` changed (including `convex:codegen` updates).
