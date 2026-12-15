# RoadSense V2 — Test & Verification Report

**Test Date:** 6 December 2026  
**Environment:** Windows, Node.js v24.22.1, Python 3.15.2

---

## 1. Automated Unit & Data Integrity Tests (`node tests/scoring.test.mjs`)

**Result:** **26 passed, 0 failed**

| Category | Test Case | Expected | Actual | Status |
|---|---|---|---|---|
| Extraction | 30 questions ordered 1..30, exact text, 4 options, no exposed scores | 30 valid questions | 30 valid questions | PASS |
| Extraction | 120 answer mappings cross-checked across `Assessment` & `Scoring_Key` | 120 mappings, 0 mismatches | 120 mappings, 0 mismatches | PASS |
| Extraction | Question 1 exact mapping (`A=R/2, B=D/5, C=S/4, D=T/3`) | Exact match | Exact match | PASS |
| Workbook Total | All answers A | 103 (Situational) | 103 (Situational) | PASS |
| Workbook Total | All answers B | 106 (Safety-Conscious) | 106 (Safety-Conscious) | PASS |
| Workbook Total | All answers C | 106 (Safety-Conscious) | 106 (Safety-Conscious) | PASS |
| Workbook Total | All answers D | 104 (Situational) | 104 (Situational) | PASS |
| Workbook Total | Highest-scoring available answer per question | 150 (100%, Defensive) | 150 (100%, Defensive) | PASS |
| Workbook Total | Lowest-scoring available answer per question | 59 (High-Risk) | 59 (High-Risk) | PASS |
| Boundaries | Scores 59, 60, 83, 84, 104, 105, 125, 126, 150 | Exact Excel bands | All 9 matched | PASS |
| Triggers | 10 Dashboard trigger groups computed independently of totalScore | 10 groups (max sum 120) | 10 groups matched | PASS |
| Validation | Missing answers rejected | Throws error | Throws error | PASS |
| Validation | Duplicate question IDs rejected | Throws error | Throws error | PASS |
| Validation | Invalid answer keys (`E`) & invalid question IDs (`31`) rejected | Throws error | Throws error | PASS |
| Section A | Leading zeros preserved as strings (`004821`, `012-3456789`) | Preserved strings | Preserved strings | PASS |
| Section A | Missing required fields & invalid shift (`C`) rejected | Validation errors | Validation errors | PASS |
| Security | Spreadsheet formula injection (`=`, `+`, `-`, `@`) sanitized | Single-quote prefixed | Single-quote prefixed | PASS |

---

## 2. JavaScript Static Syntax Verification (`node --check`)

**Result:** **14 / 14 files passed** (`auth.js`, `config.js`, `dashboard.js`, `database.js`, `export.js`, `icons.js`, `landing.js`, `questionnaire.js`, `result.js`, `scoring.js`, `survey.js`, `netlify/functions/admin-login.js`, `netlify/functions/submit-assessment.js`, `netlify/functions/get-submissions.js`).

---

## 3. Manual / Browser Verification Checklist (Recommended Before Friday Review)

The following interactive browser flows were not executed in a headless browser during this automated run and should be verified locally after starting the HTTP server:
- [ ] Complete a full 30-question run on mobile viewport (375×812) and desktop viewport (1440×900).
- [ ] Verify Prev/Next navigation, 30-question jump grid, and pre-submit review edit buttons.
- [ ] Verify `result.html` animated counter, 10-trigger bars, and disclaimer rendering.
- [ ] Verify `admin-dashboard.html` redirects to `admin-login.html` when logged out.
- [ ] Sign in with local demo credentials (`demo-admin` / `demo-preview`), load synthetic demo data, inspect a 30-question modal, download the 4-sheet `.xlsx` export, test Print / Save as PDF, and download/print the QR code.
