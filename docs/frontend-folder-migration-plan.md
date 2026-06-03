# Frontend Folder Migration Plan — Gnaazh Studio Website

This document maps out the blueprint for safely separating the Next.js frontend into a dedicated `frontend/` subdirectory, converting the repository into a clean, orchestrated monorepo.

---

## 📂 1. Current Structure
The project is currently configured with the Next.js frontend residing directly in the root directory, with the NestJS backend structured inside `backend/`:

```
admin-dashboard-ui/
  app/                 # Next.js App Router
  components/          # Next.js components
  hooks/               # Next.js custom hooks
  lib/                 # Next.js library functions
  public/              # Next.js public assets
  styles/              # Tailwind/Global CSS
  types/               # Next.js TypeScript types
  backend/             # NestJS backend directory
  docs/                # Documentation sheets (Phase 1)
  supabase/            # Supabase database scripts (Phase 1)
  tests/               # Playwright QA tests
  reports/             # QA test report sheets
  .github/             # GitHub workflow configs
  package.json         # Mixed root Next.js configuration
  ...
```

---

## 🎯 2. Target Structure
After migration, the frontend and backend will be fully isolated in their respective folders, with the root package serving strictly as a workspace orchestrator:

```
admin-dashboard-ui/
  frontend/            # Next.js frontend folder (NEW)
  backend/             # NestJS backend folder
  docs/                # Shared project docs
  supabase/            # Supabase database scripts
  tests/               # Playwright E2E tests (stays at root)
  reports/             # Shared automated test reports
  .github/             # GitHub CI/CD workflows
  package.json         # Workspace orchestration scripts
  ...
```

---

## 🚚 3. Files/Folders to Move Later
During the execution phase, the following Next.js frontend files and directories will be moved into `frontend/`:
* `app/`
* `components/`
* `hooks/`
* `lib/`
* `public/`
* `styles/`
* `types/`
* `next-env.d.ts`
* `next.config.mjs`
* `postcss.config.mjs`
* `tsconfig.json`
* `components.json`
* `package.json`
* `package-lock.json`
* `middleware.ts` (Next.js proxy middleware if applicable)
* `.env.example` (frontend specific environment variables)
* `.env.local` ➔ Moved to `frontend/.env.local`

---

## 🚫 4. Files/Folders NOT to Move
The following elements must remain in their current location to maintain root-level orchestration and shared functionality:
* `backend/`
* `docs/`
* `supabase/`
* `tests/`
* `reports/`
* `.github/`
* `DEPLOYMENT.md`

---

## ⚙️ 5. Scripts to Update Later
The root `package.json` will be updated to orchestrate actions in both workspaces:

```json
{
  "scripts": {
    "dev:frontend": "cd frontend && npm run dev",
    "dev:backend": "cd backend && npm run start:dev",
    "build:frontend": "cd frontend && npm run build",
    "build:backend": "cd backend && npm run build",
    "typecheck:frontend": "cd frontend && npx tsc --noEmit",
    "qa:frontend": "cd frontend && npx tsc --noEmit && npm run build",
    "qa:backend": "cd backend && npm run build",
    "qa:e2e": "npx playwright test",
    "qa:full": "node scripts/run-full-qa.js"
  }
}
```

---

## 🔑 6. Env Path Changes Needed Later
* **Frontend Env**: Will reside inside `frontend/.env.local` and load automatically in `frontend/` context.
* **Backend Env**: The NestJS `ConfigModule` inside `backend/src/app.module.ts` will load from the following array (supporting relative path lookups):
  ```typescript
  envFilePath: [
    '.env',
    '.env.local',
    '../frontend/.env.local',
    '../.env.local'
  ]
  ```
* **Backend Scripts**: Scripts like `full-system-check.ts` and `provision-admin.ts` pointing to `../../.env.local` must be updated to `../../frontend/.env.local`.

---

## 🎭 7. Playwright Changes Needed Later
* Playwright test files will remain at the root folder `tests/e2e` under `playwright.config.ts`.
* The `webServer` instruction inside `playwright.config.ts` will be updated to start the frontend dev server from the `frontend/` folder:
  ```typescript
  command: 'cd frontend && npm run dev'
  ```

---

## 🔄 8. GitHub Actions Changes Needed Later
The CI/CD pipeline inside `.github/workflows/ci.yml` will be updated to navigate into directories before running commands:
```yaml
# Frontend Jobs
- name: Install Frontend Dependencies
  run: cd frontend && npm ci
- name: Run Frontend Build
  run: cd frontend && npm run build

# Backend Jobs
- name: Install Backend Dependencies
  run: cd backend && npm ci
- name: Run Backend Build
  run: cd backend && npm run build
```

---

## 🚀 9. Deployment Changes Needed Later
* **Vercel Frontend**:
  * **Root Directory**: `frontend`
* **Render/Railway Backend**:
  * **Root Directory**: `backend` (already configured, no changes needed)

---

## ⚠️ 10. Risk Checklist
1. **Broken `@` Imports**: Paths starting with `@/*` inside frontend could break if `baseUrl` in `tsconfig.json` is not updated or matched properly inside `frontend/`.
2. **Env Path Break**: NestJS backend and scripts failing to load database and media credentials if they rely on the old root `.env.local`.
3. **CSS/Tailwind Loading Issues**: Next.js compilation issues if PostCSS or Tailwind configurations do not properly resolve relative paths to `frontend/` subfolders.
4. **Public Assets Missing**: Static image resources or logos failing to render if references to `/public/...` are broken or misinterpreted.
5. **QA Script Path Break**: Root QA runner failing because it cannot locate `package.json` build scripts or files.
6. **Playwright Config Break**: Playwright failing to spin up the webserver if the command is not run within the `frontend/` context.
7. **Vercel Root Directory Misconfiguration**: Deployments failing on Vercel if the Root Directory is not set to `frontend`.

---

## 🛡️ 11. Rollback Plan
If any critical compilation or QA check fails during migration:
1. **Discard Uncommitted Changes**: Run `git checkout -- .` and `git clean -fd` to discard any local modifications. (Since it's not a git repository, keep backups of all moved files at root).
2. **Manual Folder Restoration**: 
   * Since this project is currently not initialized as a Git repository, we will create a temporary local directory copy named `migration_backup/` before moving any files in Phase 3.
   * In the event of a migration failure, copy the files back from `migration_backup/` directly to the root, restoring the exact state prior to file movement.
