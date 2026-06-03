# Architecture Overview

Gnaazh Studio Website is structured as a decoupled full-stack application built using:
1. **Frontend (Presentation & Layout)**: Next.js + React (App Router) + Tailwind CSS + Framer Motion.
2. **Backend (API Services & Business Logic)**: NestJS (TypeScript).
3. **Database (Data Storage & Policies)**: Supabase PostgreSQL.
4. **Media (Cloud Storage)**: Cloudinary.
5. **Messaging**: Resend.

## Core Decoupled Flow

```mermaid
graph TD
    Client[Browser Frontend] -->|HTTP REST| API[NestJS Backend API]
    Client -->|Static Media Asset Fetch| Cloudinary((Cloudinary Media Store))
    API -->|Secure Transaction Update| Supabase[(Supabase Database)]
    API -->|Email Alerts| Resend((Resend Gateway))
    API -->|Secure Upload Stream| Cloudinary
```

## Security Model

### 1. Route Shielding & RLS Policies
* **Next.js Middleware**: Serves as a gateway, intercepting requests to `/admin/*` paths and checking for the presence of session cookies (`sb-access-token`) to redirect unauthenticated users to `/admin`.
* **NestJS AuthGuard**: Resolves the bearer token in headers directly against Supabase's authentication service. Requests are denied if the token is invalid or expired.
* **Row-Level Security (RLS)**: PostgreSQL tables enforce database-level policies. Public readers can select packages and approved reviews, but write access requires authentication.

### 2. Audit Trail System
Any administrative changes (package additions, settings updates, gallery additions, reviews moderation) trigger an automatic log entry stored in the `admin_audit_logs` database table containing metadata (admin email, action timestamp, entity id, transaction payload).
