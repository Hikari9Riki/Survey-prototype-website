# RoadSense V3 — Driver & Operator Behaviour Assessment (RoadQuest Edition)

Internal staff Driver & Operator Behaviour Assessment System built for the department-level **Road Safety Program**, using the client-confirmed **RoadQuest** warm-editorial checkpoint journey design (`Survey-prototype-website/roadquest/`) while keeping Version 1 (`Survey-prototype-website/`) and Version 2 (`RoadSense-V2/`) preserved untouched.

---

## Running Locally

Serve `RoadSense-V3/` with any local HTTP server:

```powershell
cd "E:\Project\antigravity\Driver survey\RoadSense-V3"
python -m http.server 8080 --bind 127.0.0.1
```

Then open:
- **Landing Page:** `http://localhost:8080/index.html`
- **Staff Assessment (Sections A & B):** `http://localhost:8080/survey.html`
- **Admin Login:** `http://localhost:8080/admin-login.html`
  - Local preview credentials (demo mode only, disabled in production): `demo-admin` / `demo-preview`

### Running Automated Scoring Tests
```powershell
node tests/scoring.test.mjs
```

---

## Key Features
- **RoadQuest Visual Design Preserved:** Warm cream (`#F8F7F2`), forest green (`#183D36`), warm amber (`#FFB648`), `Plus Jakarta Sans` + `DM Sans`, animated Malaysian road landscape, moving checkpoint vehicle, animated 5-segment SVG donut chart, privacy-safe PNG result card, and clean light-mode SaaS admin dashboard with slide-out side drawer.
- **Section A:** Full Name, Employee ID (string), Phone Number (string), Shop / Department dropdown (centralized config with `[TEST DATA]` guard), Shift selection cards (`A`, `B`, `N`).
- **Section B:** All 30 verbatim Excel workplace scenarios with RoadQuest SVG illustrations, moving road vehicle progress bar, expandable 30-checkpoint navigator, pre-submission review, and zero score disclosure during the assessment.
- **Verified Scoring Engine (`js/scoring.js`):** Exact Excel lookup (`D=5, S=4, T=3, R=2, H=1`; max 150), provisional 5-band classification, Excel intervention guide, and independent 10-group Behaviour Trigger Analysis.
- **Admin Portal:** Username/password auth (Google Sign-In removed), protected dashboard, KPIs, provisional classification & 10-trigger analytics, shift donut, department summary, searchable/filterable table, 30-question side drawer inspector, 4-sheet SheetJS `.xlsx` export with formula-injection protection, privacy-safe printable report, and QR code access with PNG download & printable poster.
- **Centralized Backend Ready:** Includes `data/schema.sql`, `netlify.toml`, `.env.example`, and `netlify/functions/` (`admin-login.js`, `submit-assessment.js`, `get-submissions.js`).

---

## Documentation
- [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md)
- [docs/SCORING_AUDIT.md](docs/SCORING_AUDIT.md)
- [docs/PENDING_REQUIREMENTS.md](docs/PENDING_REQUIREMENTS.md)
- [docs/DATABASE_SETUP.md](docs/DATABASE_SETUP.md)
- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)
- [docs/TEST_REPORT.md](docs/TEST_REPORT.md)
