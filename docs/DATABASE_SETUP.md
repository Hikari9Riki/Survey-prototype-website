# RoadSense V2 — Centralized Database Setup Guide

## Why Centralized Persistence Is Required
Browser `localStorage` only stores data on the individual employee's smartphone. To aggregate all staff assessments into the Administrator Dashboard, RoadSense V2 includes a lightweight, free-tier-compatible backend architecture:

- **Frontend:** Static HTML/CSS/JS on Netlify Free Tier
- **Backend API:** Netlify Functions (`netlify/functions/`)
- **Database:** Supabase PostgreSQL (Free Tier)

> **Important:** Until these steps are completed, RoadSense V2 runs in **Local Demo Storage** mode and clearly displays a *Local Demo Storage* badge in the dashboard.

---

## Setup Steps

### 1. Provision Supabase Project
1. Create a free Supabase project at `https://supabase.com`.
2. Open the **SQL Editor** and execute `data/schema.sql`.
3. Verify that `public.roadsense_v2_assessments` is created with **Row Level Security (RLS)** enabled.
4. From **Project Settings → API**, copy:
   - `Project URL` (`SUPABASE_URL`)
   - `service_role` secret key (`SUPABASE_SERVICE_ROLE_KEY`) — **keep strictly server-side!**

### 2. Generate Administrator Password Hash & Token Secret
Run these Node.js commands locally (never commit the outputs):

```bash
# Generate scrypt password hash (replace YOUR_STRONG_PASSWORD)
node -e "const c=require('crypto'); const s=c.randomBytes(16).toString('hex'); const h=c.scryptSync('YOUR_STRONG_PASSWORD',s,64).toString('hex'); console.log(s+':'+h);"

# Generate 64-character HMAC token secret
node -e "console.log(require('crypto').randomBytes(32).toString('hex'));"
```

### 3. Configure Netlify Environment Variables
In Netlify Dashboard → **Site configuration → Environment variables**, add:
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `ADMIN_USERNAME`
- `ADMIN_PASSWORD_HASH`
- `ADMIN_TOKEN_SECRET`

### 4. Switch Frontend to Production Mode
Once official departments, credentials, and database are verified:
1. Update `departments` and `officialDepartmentsConfirmed: true` in `js/config.js`.
2. Set `deploymentUrl` to your confirmed Netlify URL.
3. Set `environment: 'production'` and `persistenceMode: 'api'` in `js/config.js`.
