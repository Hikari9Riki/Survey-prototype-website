# RoadSense V2 — Deployment Guide (Netlify Free Tier)

## Independent Preview Deployment
Do **not** overwrite or redeploy the Version 1 site (`Survey-prototype-website`). Deploy `RoadSense-V2` as a separate Netlify site using the free `*.netlify.app` subdomain.

### Option A — Deploy via Netlify CLI (Preview)
```bash
cd "RoadSense-V2"
npx netlify-cli login
npx netlify-cli init   # Create a NEW site (do not link to V1)
npx netlify-cli deploy --dir=. --functions=netlify/functions
```

### Option B — Deploy via Git Repository
1. Push `RoadSense-V2` as its own repository or configure Netlify **Base directory** = `RoadSense-V2`, **Publish directory** = `.`, **Functions directory** = `netlify/functions`.
2. Add the environment variables documented in `.env.example` and `docs/DATABASE_SETUP.md`.
3. Trigger deploy and verify the free Netlify subdomain URL.

### Post-Deployment Checklist
- [ ] Update `deploymentUrl` in `js/config.js` with the confirmed Netlify URL.
- [ ] Verify the **QR Code Access** panel in `admin-dashboard.html` points to `https://<your-site>.netlify.app/survey.html`.
- [ ] Scan the QR code with a smartphone camera and verify mobile layout and submission flow.
- [ ] Verify `admin-dashboard.html` redirects to `admin-login.html` when logged out.
- [ ] Confirm the small **Powered by Netlify** footer badge is visible.
- [ ] Confirm `.env`, database keys, and staff data are NOT committed to Git.
