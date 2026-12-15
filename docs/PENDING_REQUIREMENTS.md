# RoadSense V3 — Pending Requirements & Client Confirmations

**Target First Review:** Friday, 11 December 2026  
**Target Final Delivery:** 18–19 December 2026

The following items require confirmation from the client (Kak Fauziah) before switching `RoadSenseConfig.environment` to `'production'`:

---

## 1. Official Shop / Department List
- **Status:** Pending from client.
- **Current Provisional Behaviour:** `js/config.js` provides 4 temporary options explicitly prefixed with `[TEST DATA]`. Setting `environment: 'production'` automatically blocks test departments unless `officialDepartmentsConfirmed: true`.

## 2. Additional Shift A, B, and N Descriptions
- **Status:** Shift codes `A`, `B`, `N` confirmed; optional time/label descriptions pending.
- **Current Provisional Behaviour:** Configured in `js/config.js` (`shifts`) as `Shift A`, `Shift B`, `Shift N`.

## 3. Final Behaviour Classification System (3 Categories vs 5 Categories)
- **Status:** Requirements contradiction identified.
  - **Meeting Minutes (`Minit Mesyuarat`):** Mention 3 categories (*Defensive*, *Sensitive*, *Risk Taker*).
  - **Excel Workbook (`Dashboard!B7` & `F5:G9`):** Define 5 categories (*Defensive Driver/Operator* 126–150, *Safety-Conscious* 105–125, *Situational* 84–104, *Risk-Taking* 60–83, *High-Risk Decision Pattern* <60).
- **Current Provisional Behaviour:** Implemented the 5-category Excel system in `js/config.js` as a provisional, configurable system (without inventing a mapping for *Sensitive*). All results and dashboards clearly label classifications as **Provisional** pending pilot validation (`Instructions` row 6).

## 4. Potentially Inconsistent Scoring Mappings in Excel Workbook
- **Status:** Documented in `docs/SCORING_AUDIT.md`.
- **Summary:** 23 of 30 questions appear to have cyclically rotated profile codes without rotated option text (causing some high-risk answers like Q3-D and Q27-D to receive 5 points).
- **Current Provisional Behaviour:** Exact supplied Excel mappings preserved untouched in `data/scoring-key.json`.

## 5. UI Design Confirmation (Resolved for V3)
- **Status:** Confirmed by developer/user on 6 December 2026.
- **Resolution:** `RoadSense-V3` uses the **RoadQuest** warm-editorial interactive checkpoint journey design from `Survey-prototype-website/roadquest/`. Both `Survey-prototype-website/` (V1) and `RoadSense-V2/` (DriveIQ dark theme) remain preserved untouched.

## 6. Final Administrator Credentials
- **Status:** To be supplied by developer (Ridhwan) and configured via Netlify environment variables (`ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH`, `ADMIN_TOKEN_SECRET`).
- **Current Provisional Behaviour:** Local preview uses clearly labeled demo credentials (`demo-admin` / `demo-preview`), which are disabled when `environment: 'production'`.

## 7. Centralized Database Approval & Configuration
- **Status:** Technical recommendation (Supabase PostgreSQL + Netlify Functions) prepared in `data/schema.sql` and `netlify/functions/`.
- **Note:** Browser `localStorage` cannot aggregate employee smartphone submissions into a shared admin dashboard. Client/developer approval is needed to provision the free-tier Supabase project and set Netlify environment variables.

## 8. Final Netlify Deployment URL (for QR Code)
- **Status:** Pending independent V2 preview deployment on Netlify free tier.
- **Current Provisional Behaviour:** `js/config.js` sets `deploymentUrl: null` (dynamically uses current browser origin + `/survey.html`). Once deployed, set `deploymentUrl` to the confirmed Netlify URL.

## 9. Employee Assessment Retake Policy
- **Status:** Pending confirmation on whether staff may retake the assessment multiple times.
- **Current Provisional Behaviour:** Retakes are allowed; accidental duplicate clicks/retries are prevented via `submissionToken` idempotency.

## 10. Staff-Data Access & Retention Requirements
- **Status:** Pending confirmation on data retention duration and authorized admin access list.
- **Current Provisional Behaviour:** Staff personal details are never exposed in public result URLs, aggregate printable reports exclude individual PII by default, and Supabase RLS blocks public table reads.
