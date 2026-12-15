# RoadSense V2 — Client Requirements Traceability

**Primary Sources:**
- `reference/Minit Mesyuarat Pembangunan Sistem Kaji Selidik.md` (Meeting on 5 Dec 2026)
- `reference/Driver_Operator_Behaviour_Assessment.xlsx`

| Requirement | Implementation in `RoadSense-V2` | Status |
|---|---|---|
| Preserve Version 1 untouched | All V2 work isolated in `RoadSense-V2/`; `Survey-prototype-website/` untouched | Done |
| Modern dark theme, simple animations, mobile-friendly | Reused DriveIQ dark theme (`#080C14`, `#111827`, `#38BDF8`, Space Grotesk + Inter) | Done (ambiguity with RoadQuest documented in `PENDING_REQUIREMENTS.md`) |
| Section A: Name, Employee ID, Shop/Dept, Shift (A/B/N), Phone | `survey.html`, `js/survey.js`, `js/config.js`, string preservation for leading zeros | Done (official dept list pending) |
| Section B: 30 Excel questions, exact text, Prev/Next, review, no score leaks | `data/questionnaire.json`, `js/questionnaire.js`, `js/survey.js` | Done |
| Excel scoring engine (D=5, S=4, T=3, R=2, H=1; max 150) | `data/scoring-key.json`, `js/scoring.js`, `tests/scoring.test.mjs` | Done (26/26 automated tests passed) |
| Excel formula & mapping audit | `docs/SCORING_AUDIT.md` | Done |
| Provisional 5-category classification & intervention guide | `js/config.js`, `js/scoring.js`, `result.html`, `js/result.js` | Done (3-vs-5 confirmation pending) |
| 10-group Behaviour Trigger Analysis | `js/config.js`, `js/scoring.js`, `js/result.js`, `js/dashboard.js` | Done |
| Section C: Immediate results, no email, no PII in URL | `result.html`, `js/result.js` (`sessionStorage` only) | Done |
| Admin login: Username + Password (no Google Sign-In) | `admin-login.html`, `js/auth.js`, `netlify/functions/admin-login.js` | Done |
| Admin dashboard: KPIs, classification, triggers, dept/shift, table, 30-Q inspector | `admin-dashboard.html`, `js/dashboard.js` | Done |
| 4-Sheet Excel export + formula-injection protection | `js/export.js` (SheetJS) | Done |
| Printable report (PII excluded by default) | `admin-dashboard.html`, `css/style.css` (`@media print`), `js/dashboard.js` | Done |
| QR Code access to `survey.html` with download/print | `admin-dashboard.html`, `js/dashboard.js` (`qrcodejs`) | Done |
| Centralized DB architecture + local demo separation | `js/database.js`, `data/schema.sql`, `netlify/functions/` | Done (provisioning pending approval) |
| Free Netlify hosting + Powered by Netlify footer | `netlify.toml`, footer badge across all pages | Done |
