# Deployment Guide - Gnaazh Studio Website

This guide provides step-by-step instructions to commit, deploy, and verify the Gnaazh Studio full-stack application (Next.js frontend + NestJS backend).

---

## 📋 Table of Contents
1. [Environment Variables Checklist](#-environment-variables-checklist)
2. [GitHub Push Steps](#-github-push-steps)
3. [Backend Deployment (Render / Railway)](#-backend-deployment-render--railway)
4. [Frontend Deployment (Vercel)](#-frontend-deployment-vercel)
5. [Final Live Testing Checklist](#-final-live-testing-checklist)
6. [Common Deployment Errors & Fixes](#-common-deployment-errors--fixes)

---

## 🔑 Environment Variables Checklist

### 1. Frontend Environment Variables (Vercel)
Provide these environment variables in your Vercel project configuration.

| Variable Name | Description | Example Value |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Public Supabase project URL | `https://your-proj.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase Client Anonymous API key | `eyJhbGciOiJIUzI1NiIsIn...` |
| `NEXT_PUBLIC_API_URL` | URL of the live NestJS backend server | `https://gnaazh-backend.onrender.com` |

> [!NOTE]
> Ensure there is no trailing slash (`/`) at the end of the `NEXT_PUBLIC_API_URL`.

---

### 2. Backend Environment Variables (Render / Railway)
Provide these environment variables in your Render or Railway hosting service.

| Variable Name | Description | Example Value |
| :--- | :--- | :--- |
| `PORT` | Deployment server port (automatically bound by host) | `8000` (or dynamic) |
| `FRONTEND_URL` | Live URL of the Vercel frontend for CORS validation | `https://gnaazh-studio.vercel.app` |
| `SUPABASE_URL` | URL of the Supabase database instance | `https://your-proj.supabase.co` |
| `SUPABASE_ANON_KEY` | Supabase Anonymous client API key | `eyJhbGciOiJIUzI1NiIsIn...` |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase Service Role key (for secure write bypass) | `eyJhbGciOiJIUzI1NiIsIn...` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary Account Cloud Name | `your-cloud-name` |
| `CLOUDINARY_API_KEY` | Cloudinary API access key | `123456789012345` |
| `CLOUDINARY_API_SECRET` | Cloudinary private API secret | `your-api-secret` |
| `RESEND_API_KEY` | Resend API key for automated email delivery | `re_123456789...` |
| `STUDIO_NOTIFICATION_EMAIL` | Destination inbox for new studio lead alerts | `studio-owner@gmail.com` |

> [!WARNING]
> Keep the `SUPABASE_SERVICE_ROLE_KEY` and `CLOUDINARY_API_SECRET` strictly confidential. Never commit them to version control.

---

## 📤 GitHub Push Steps

Before deploying, ensure your code is pushed to your remote Git repository.

### 1. Pre-flight Check (Verify .gitignore exclusions)
Ensure that credentials are not tracked by running:
```bash
git status
```
Confirm that `.env`, `.env.local`, `backend/.env`, `node_modules`, `.next`, and `backend/dist` are **not** listed in the untracked or staged files.

### 2. Commit and Push
Initialize Git and push your workspace changes to your remote repository:
```bash
# Initialize git if not already done
git init

# Add all files to staging (verified exclusions apply)
git add .

# Commit changes
git commit -m "chore: prepare full-stack build for production deployment"

# Link your remote repository
git remote add origin https://github.com/your-username/gnaazh-studio.git

# Push changes to the main branch
git push -u origin main
```

---

## ⚙️ Backend Deployment (Render / Railway)

We recommend hosting the NestJS backend on **Render** or **Railway** as a persistent web service.

### Option A: Hosting on Render
1. Log into your [Render Dashboard](https://dashboard.render.com).
2. Click **New +** and select **Web Service**.
3. Link your GitHub repository.
4. Configure the Web Service settings:
   * **Name**: `gnaazh-backend`
   * **Runtime**: `Node`
   * **Root Directory**: `backend` (Crucial: sets context inside backend folder)
   * **Build Command**: `npm install && npm run build`
   * **Start Command**: `npm run start:prod`
   * **Instance Type**: `Free` or higher
5. Open the **Environment** tab, click **Add Environment Variable**, and insert the values from the [Backend Environment Checklist](#2-backend-environment-variables-render--railway).
6. Click **Create Web Service**. Render will build and deploy the NestJS API.

### Option B: Hosting on Railway
1. Log into your [Railway Dashboard](https://railway.app).
2. Click **New Project** and select **Deploy from GitHub repo**.
3. Choose your repository.
4. Click **Variables** and add the keys from the [Backend Environment Checklist](#2-backend-environment-variables-render--railway).
5. Click **Settings** and verify:
   * **Root Directory**: `/backend`
   * **Build Command**: `npm install && npm run build`
   * **Start Command**: `npm run start:prod`
6. Railway will automatically build and start your NestJS service.

---

## 🎨 Frontend Deployment (Vercel)

Vercel is the recommended hosting platform for Next.js applications.

1. Log into your [Vercel Dashboard](https://vercel.com).
2. Click **Add New** and select **Project**.
3. Link your GitHub repository.
4. Configure the project settings:
   * **Framework Preset**: `Next.js` (auto-detected)
   * **Root Directory**: `frontend` (Crucial: sets context inside frontend folder)
   * **Build Command**: `next build`
   * **Output Directory**: `.next` (default)
5. Expand the **Environment Variables** section and insert the values from the [Frontend Environment Checklist](#1-frontend-environment-variables-vercel).
6. Click **Deploy**. Vercel will build and launch your Next.js frontend application.

---

## 🔍 Final Live Testing Checklist

Once both builds have successfully deployed, verify full functionality:

1. **Verify Backend Health**:
   * Visit `https://your-backend.onrender.com/health` in your browser.
   * Confirm the response JSON indicates `"status": "ok"` and `"supabase": "connected"`.
2. **Verify Swagger Docs**:
   * Visit `https://your-backend.onrender.com/api`.
   * Confirm the Swagger UI loads successfully.
3. **Verify Client-Side Navigation**:
   * Load your Vercel website.
   * Click through the navigation links (Home, Portfolio, Pricing, Reviews, Contact).
   * Confirm that pages load instantly without any blank/black screens or full-page browser reloads.
4. **Test Contact Inquiries**:
   * Visit the `/contact` page.
   * Fill out and submit the contact form.
   * Verify the inquiry appears in the Admin Console (`/admin/inquiries`) and that a Resend notification email is successfully delivered.
5. **Test Review Submission**:
   * Visit the `/reviews` page.
   * Submit a new test review.
   * Verify the submission is stored in the database and shows up as "Pending" in the admin dashboard moderation list.

---

## 🛠️ Common Deployment Errors & Fixes

### 1. CORS Block (Cross-Origin Resource Sharing)
* **Symptom**: Frontend console displays `Access-Control-Allow-Origin` errors.
* **Fix**: Ensure the `FRONTEND_URL` environment variable on your backend dashboard matches your Vercel domain exactly (e.g., `https://gnaazh-studio.vercel.app`), with **no trailing slash**.

### 2. RLS Violations (Supabase Database Writes)
* **Symptom**: Portfolio image uploads or settings updates fail with permission errors.
* **Fix**: Ensure `SUPABASE_SERVICE_ROLE_KEY` is set correctly in your backend environment settings. This bypasses RLS rules for secure administrative database writes.

### 3. NestJS Monorepo Build Failures
* **Symptom**: Render/Railway build fails complaining about packages or folders outside the root.
* **Fix**: Ensure your backend root directory configuration is set to `backend` (Render) or `/backend` (Railway) and that the Build Command is `npm install && npm run build` (which compiles files into `backend/dist`).

### 4. Hydration Mismatches
* **Symptom**: Frontend pages load with structural console layout warnings.
* **Fix**: Standardized shadcn `Button` elements nested inside Next.js `Link` structures have been refactored to use the `asChild` prop (e.g. `<Button asChild><Link href="...">...</Link></Button>`).

---

## 📈 Monitoring & Observability (Sentry Setup)

To monitor frontend and backend runtime errors in real-time, configure Sentry:

1. Create a project at [Sentry.io](https://sentry.io).
2. Set the following environment variables:
   * **Backend (Render/Railway)**: `SENTRY_DSN`
   * **Frontend (Vercel)**: `NEXT_PUBLIC_SENTRY_DSN`
3. These variables are optional. If they are omitted, the application will degrade gracefully and run without error reporting.

---

## 💾 Database & Media Backups

Ensuring data durability is critical for enterprise readiness. Follow these procedures to guarantee regular backups:

### 1. Supabase PostgreSQL Backups
* **Automatic Backups**:
  * If on a Supabase Pro tier, daily automatic backups are enabled by default. Confirm status in the **Database** -> **Backups** tab in the Supabase Dashboard.
* **Manual SQL Backups**:
  1. Go to the **SQL Editor** in your Supabase Dashboard.
  2. To download a dump of all user schema and data:
     ```sql
     -- Use standard postgres CLI utilities if self-hosting or download dump from the Backups UI panel.
     ```
  3. You can export table data (e.g., inquiries, reviews, packages) directly to CSV in the **Table Editor** using the **Export** button.

### 2. Cloudinary Media Backups
* Cloudinary assets can be backed up automatically by enabling the **Backup and Versioning** options in your Cloudinary console.
* Go to **Settings** -> **Upload** -> **Media Library** -> **Enable Backup** to secure copy uploads across geographically isolated locations.

