# 💎 Gnaazh Studio NestJS Backend

Welcome to the professional standalone **NestJS backend** for **Gnaazh Studio**. This service isolates business logic, databases transactions, media processing, and email notifications into a secure, type-safe backend architecture.

---

## 🛠️ Stack & Technologies
* **Framework**: NestJS (TypeScript-first architecture)
* **Database**: Supabase PostgreSQL client connection integration
* **Auth**: Supabase Client JWT verification AuthGuard
* **Media Storage**: Cloudinary secure streaming upload and purge integration
* **Notifications**: Resend official client email funnel alerts
* **Validation**: Class-Validator globally enforced pipes
* **Interactive Docs**: Swagger OpenAPI at `/api`

---

## 📁 Directory Structure
All resources are scoped inside the `backend/` folder:
* `src/config/`: Configuration mapping files and validation schemas
* `src/common/`: Shared guards (`AuthGuard`) and parameter decorators (`User`)
* `src/supabase/`: Supabase client management connection services
* `src/cloudinary/`: Cloudinary secure stream upload and purge services
* `src/resend/`: Email dispatch alert services
* `src/packages/`, `gallery/`, `videos/`, `reviews/`, `inquiries/`, `settings/`: Independent business logic modules containing dedicated controllers, services, and request DTOs.

---

## 🚀 Getting Started

### 1. Copy Environment Variables
Create a local `.env` configuration file matching the `.env.example` template:
```bash
cd backend
cp .env.example .env
```
Open `.env` and populate your Supabase, Cloudinary, and Resend keys:
```bash
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

CLOUDINARY_CLOUD_NAME=drcpdxwzd
CLOUDINARY_API_KEY=765426552337196
CLOUDINARY_API_SECRET=DjDtgcq9xAlmeuPGklkOCWVq6go

RESEND_API_KEY=re_your_api_key_here
STUDIO_NOTIFICATION_EMAIL=hello@gnaazhstudio.com

FRONTEND_URL=http://localhost:3000
PORT=8000
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Start Development Server
```bash
npm run start:dev
```
The console will boot on `http://localhost:8000`.

---

## 🔬 Testing & Endpoints

### Swagger Interactive Documentation
Open your browser and navigate to:
👉 **[http://localhost:8000/api](http://localhost:8000/api)**

This provides an interactive dashboard where you can review, validate, and execute all API requests (Packages catalog, Portfolio gallery, Videos, Reviews, Inquiries form, Branding settings).

### Admin JWT Security Verification
To test protected endpoints (prefixed with `/admin/`):
1. Authenticate through the frontend or Supabase client login to retrieve your `access_token`.
2. On the Swagger UI page, click **Authorize** (top right lock icon).
3. Paste the `access_token` JWT inside the input field and click **Authorize**.
4. You can now execute admin tasks directly through the interactive Swagger sandbox.

---

## 🎯 Production Deployment (Render / Railway)
1. Commit the `backend/` directory to your git repository (ensure `.env` is never committed).
2. Create a new Web Service on **Render** or **Railway**.
3. Set the **Root Directory** option to `backend`.
4. Configure the build command: `npm run build`.
5. Configure the start command: `npm run start:prod`.
6. Add the environment variables listed in Section 1.
