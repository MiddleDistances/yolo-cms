# Repository Guidelines

## Project Structure & Module Organization
- `src/app/`: Next.js App Router routes (public pages, dynamic `src/app/[slug]/page.tsx`, and the CMS under `src/app/cms/`).
- `src/components/`: Shared UI components (e.g., `SiteNavbar.tsx`).
- `src/lib/`: Client utilities and CMS/template types (`cmsSession.ts`, `cmsTypes.ts`, `templates/`).
- `convex/`: Convex backend (queries/mutations, auth helpers, and `schema.ts`). `convex/_generated/` is codegen output—don’t edit by hand.
- `public/`: Static assets.
- `.specstory/`: Prompt history used to build the project.

## Build, Test, and Development Commands
- `npm install`: Install dependencies (repo uses `package-lock.json` → prefer npm).
- `npm run dev`: Run frontend + backend in parallel (Next.js + `convex dev`).
- `npm run dev:frontend`: Run Next.js only (defaults to `http://localhost:3000`).
- `npm run dev:backend`: Run Convex only (bootstrap local deployment and `NEXT_PUBLIC_CONVEX_URL`).
- `npm run lint`: Run ESLint.
- `npm run build`: Build the production bundle; `npm run start` serves it.
- `npm run convex:codegen`: Regenerate `convex/_generated/` after backend/schema edits.
- `npm run convex:deploy`: Deploy Convex functions.

## Coding Style & Naming Conventions
- TypeScript + React, with `strict` typechecking enabled (`tsconfig.json`).
- Use 2-space indentation and keep JSX readable (wrap long props/conditions).
- Components: `PascalCase.tsx`; utilities/modules: `camelCase.ts`.
- Prefer `@/*` imports (maps to `src/*`).

## Testing Guidelines
- No dedicated test suite yet. Before opening a PR, run `npm run lint` and `npm run build`, then smoke-test key flows: `/cms` auth + redirects, page rendering at `/<slug>`, and `/cms/preview`.

## Commit & Pull Request Guidelines
- Git history is currently minimal/informal; use clear, scoped commit messages going forward (e.g., `feat(cms): add publish toggle`, `fix(convex): normalize slug`).
- PRs should include: a short “what/why”, steps to test, screenshots for UI changes, and a note if `convex/schema.ts` changed (including `convex:codegen` updates).

## Security & Configuration Tips
- Keep secrets out of git: `.env*` is ignored. Convex typically writes `.env.local` with `NEXT_PUBLIC_CONVEX_URL`.
- When changing auth/session behavior, verify `middleware.ts` protections for `/cms/*` and the `cms_session` cookie name.
