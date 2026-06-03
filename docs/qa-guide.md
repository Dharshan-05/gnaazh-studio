# QA Automation & Testing Guide

This guide details the QA verification pipelines and automated check structures in the Gnaazh Studio codebase.

## Testing Layers

### 1. Root E2E Browser Testing (Playwright)
Uses Playwright to simulate actual administrative login cycles and customer page visits.
* **Test Location**: `tests/e2e/`
* **Test Command**: `npx playwright test`
* **Coverage checks**:
  * client-side page layout navigations
  * unauthenticated admin path redirections

### 2. Full-System Audits
Performs API-level validation of response formats, database queries, and CRUD functionality.
* **Runner script**: `backend/scripts/full-system-check.ts`
* **Runner execution**: `npm run qa:full`
* **Verification scopes**:
  * environment variables presence
  * backend server health metrics
  * public lists route responses
  * database select access metrics
  * auth guard validation checks
  * complete transaction lifecycle validation (packages, inquiries, reviews, videos, and portfolio media uploads) with automatic database / media cleanup.

## Running Tests Locally

### Start servers (in separate terminals)
```bash
# Backend NestJS
cd backend
npm run start:dev

# Frontend Next.js
npm run dev
```

### Run complete verification suite
```bash
# Run all frontend/backend compilation builds & system audit scripts
npm run qa:full

# Run Playwright E2E tests
npx playwright test
```
