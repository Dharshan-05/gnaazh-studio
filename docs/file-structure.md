# File Structure Reference

This document maps the folder and file organization of the Gnaazh Studio full-stack application.

## Directory Layout

```
admin-dashboard-ui/
  .github/               # CI/CD Workflows & Dependabot configuration
  backend/               # NestJS API Backend
    src/                 # API source code (modules, controllers, guards, filters)
    test/                # Backend unit and integration tests structures
    package.json         # Backend dependencies & compilation scripts
  docs/                  # Operational, QA, and architectural documentation
  frontend/              # Next.js Frontend App Router (created in Phase 3)
  reports/               # QA Automated test reports
  supabase/              # Database creation and safe migration scripts
  tests/                 # Playwright E2E browser tests
    e2e/                 # E2E spec files
  package.json           # Root orchestration-only configuration
  playwright.config.ts   # Root E2E browser testing settings
```

## Component Roles

* **frontend/**: Handles customer pages, page layouts, client-side animations, and Next.js SSR route handling.
* **backend/**: Exposes secure REST endpoints, validates media uploads, manages data schemas, logs audit entries, and integrates Resend messaging services.
* **supabase/**: Houses the schema table constraints, RLS policies, and safe schema updates index.
* **tests/e2e/**: Orchestrates Playwright client-side user journey tests.
* **reports/**: Stores historical and current automated check results (e.g. `qa-report.md`).
