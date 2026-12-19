# RoadSense V4 — Driver Behaviour & Risk Profiling

Version 4 standalone staff assessment system (**Driver Behaviour & Risk Profiling**) cloned from `RoadSense-V3` (which remains preserved untouched).

---

## Running Locally

Serve `RoadSense-V4/` with any local HTTP server:

```powershell
cd "E:\project\antigravity\Driver survey\RoadSense-V4"
python -m http.server 8080 --bind 127.0.0.1
```

Open:
- **Landing Page:** `http://localhost:8080/index.html`
- **Staff Survey (Bahagian A & B):** `http://localhost:8080/survey.html`
- **Admin Login:** `http://localhost:8080/admin-login.html`
  - Local preview credentials (demo mode only, disabled in production): `demo-admin` / `demo-preview`

### Running Automated Tests
```powershell
node tests/scoring.test.mjs
```

---

## Uploading Brand Logos (`icon/`)

Place your logo image files inside [icon/](icon/) using these filenames:
- `logo1.png` *(or `.svg` / `.webp` / `.jpg` / `.jpeg`)* — **Main logo** (primary header brand, PNG result card, QR poster)
- `logo2.*` & `logo3.*` — **Sub-logos** (smaller secondary logos beside `logo1` and on the QR poster)

`js/logos.js` automatically detects uploaded files on page reload and falls back gracefully to the built-in vector mark if not yet uploaded.

---

## Key Updates in Version 4
- **Survey Title & Intro:** `Driver Behaviour & Risk Profiling` featuring the Bahasa Melayu intro (*KENALI KARAKTER ANDA SEBAGAI PEMANDU / PENUNGGANG MOTOSIKAL*) on `index.html` and `survey.html`.
- **Language Auto-Detection & Toggle (`BM | EN`):** Automatically defaults to the questionnaire's language (`ms` when questions are in Bahasa Melayu, `en` otherwise) while allowing instant `BM` / `EN` switching across all pages.
- **Bahagian A (`Maklumat Pekerja`):**
  - `Nama`, `No. ID` (leading zeros preserved)
  - `Jawatan` (10 options + `Others` free-text input)
  - `Syif` (7 options: `Syif A`, `Syif B`, `Syif N`, `G1`, `G2`, `G3`, `Others` + free-text input)
  - `Shop / Jabatan` (31 official options + `Others` free-text input)
  - Phone Number removed
- **Bahagian B & C:**
  - All 30 scenarios in BM and EN
  - 4 Driver Profiles (`126–150` **DEFENSIVE DRIVER**, `105–125` **RULE-COMPLIANT DRIVER**, `84–104` **DISTRACTED / REACTIVE DRIVER**, `0–83` **RISK-TAKER DRIVER**) with full 1–4 Legend displayed on `result.html`, `index.html`, and `admin-dashboard.html`.
