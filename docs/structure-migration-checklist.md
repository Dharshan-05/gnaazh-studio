# Gnaazh Studio Website — Folder Structure Reorganization Checklist

This checklist tracks the implementation status of the project directory migration.

## Phase 0: Safety Checkpoint (Current Status: ✅ PASSED)
- [x] Run current compilation check: `npx tsc --noEmit`
- [x] Run Next.js frontend production build: `npm run build`
- [x] Run NestJS backend production build: `cd backend && npm run build`
- [x] Run complete QA automation checks: `npm run qa:full`
- [x] Confirm all pass without any failures.
- [x] Create this checklist document.

## Phase 1: Safe Structure Cleanup (Current Status: ✅ PASSED)
- [x] Create folder `supabase/` at root
- [x] Create folder `docs/` at root
- [x] Create folders `backend/test/`, `backend/test/unit/`, and `backend/test/integration/`
- [x] Relocate database scripts:
  - Move `schema.sql` → `supabase/schema.sql`
  - Move `migration.sql` → `supabase/migration.sql`
- [x] Update documentation references to SQL paths in `DEPLOYMENT.md`, `README.md`, etc.
- [x] Create documentation sheets inside `docs/`:
  - `docs/file-structure.md`
  - `docs/architecture.md`
  - `docs/api-reference.md`
  - `docs/qa-guide.md`
- [x] Add README placeholders in backend unit/integration tests folders
- [x] Update root `.gitignore` parameters
- [x] Execute validation builds & QA checks:
  - `npx tsc --noEmit`
  - `npm run build`
  - `cd backend && npm run build && cd ..`
  - `npm run qa:full`

## Phase 2: Prepare Frontend Separation Plan (Current Status: ✅ PASSED)
- [x] Create `docs/frontend-folder-migration-plan.md`
- [x] Map all folders, scripts, relative paths, environment settings, and workflows that will change
- [x] Run verification tests

## Phase 3: Frontend Folder Migration (Current Status: ⬜ PENDING)
- [ ] Create directory `frontend/`
- [ ] Move frontend folders (`app/`, `components/`, `hooks/`, `lib/`, `public/`, `styles/`, `types/`)
- [ ] Move frontend configs (`tsconfig.json`, `next.config.mjs`, `postcss.config.mjs`, `components.json`, `next-env.d.ts`, `package.json`, `package-lock.json`, `.env.example`)
- [ ] Move frontend environment `.env.local` to `frontend/.env.local`
- [ ] Do NOT delete root files until builds are verified

## Phase 4: Fix Frontend Imports (Current Status: ⬜ PENDING)
- [ ] Configure `baseUrl` and `paths` inside `frontend/tsconfig.json`
- [ ] Verify frontend path aliases (`@/components`, `@/lib`, `@/types`, `@/hooks`) resolve correctly
- [ ] Compile and build:
  - `cd frontend`
  - `npx tsc --noEmit`
  - `npm run build`

## Phase 5: Root Package.json Orchestration (Current Status: ⬜ PENDING)
- [ ] Repurpose root `package.json` with orchestration scripts only
- [ ] Create root runner script `scripts/run-full-qa.js` to run typechecks, build commands, and Playwright tests inside backend & frontend workspaces

## Phase 6: Update Backend Env Paths (Current Status: ⬜ PENDING)
- [ ] Update `envFilePath` array in backend `app.module.ts` to locate `../frontend/.env.local`
- [ ] Update path mappings in `backend/scripts/full-system-check.ts` and `backend/scripts/provision-admin.ts` from `../../.env.local` to `../../frontend/.env.local`

## Phase 7: Update Playwright (Current Status: ⬜ PENDING)
- [ ] Update `playwright.config.ts` path rules, baseURL and start server command
- [ ] Run `npm run qa:e2e` to verify Playwright E2E browser tests pass from root

## Phase 8: Update GitHub Actions (Current Status: ⬜ PENDING)
- [ ] Update `.github/workflows/ci.yml` frontend build commands to navigate to `frontend/`

## Phase 9: Update Deployment Docs (Current Status: ⬜ PENDING)
- [ ] Update Vercel, Render/Railway root directories, and SQL paths in `DEPLOYMENT.md`
- [ ] Update `docs/file-structure.md`

## Phase 10: Update .gitignore (Current Status: ⬜ PENDING)
- [ ] Add `frontend/node_modules`, `frontend/.next`, and `frontend/.env.local` to `.gitignore`

## Phase 11: Final Verification (Current Status: ⬜ PENDING)
- [ ] Execute full compilation, Next.js build, NestJS build, full QA check, and Playwright tests across workspaces
- [ ] Perform browser verification on route links without blank pages or styling glitches
