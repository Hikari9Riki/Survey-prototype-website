# RoadSense V2 — Excel Workbook Scoring & Formula Audit

**Source Workbook:** `reference/Driver_Operator_Behaviour_Assessment.xlsx` (preserved untouched)  
**Worksheets Audited:** `Assessment`, `Scoring_Key`, `Dashboard`, `Instructions`  
**Audit Date:** 6 December 2026

---

## 1. Formula Defects Identified

### Issue A — Missing Overall Score Formula (`Dashboard!B4`)
- **Cell Reference:** `Dashboard!B4`
- **Observed State:** Cell `B4` is completely empty (`null` value, no formula), even though `Dashboard!B6` (`=IF(B4="","",B4/B5)`) and `Dashboard!B7` (`=IF(B4="","",IF(B4>=126,...))`) depend directly on `B4`.
- **Intended Calculation:** `=SUM(Assessment!R2:R31)` (sum of all 30 question scores, max 150 in `Dashboard!B5`).
- **Application Resolution:** Implemented explicitly in `js/scoring.js` (`totalScore` = sum of all 30 selected question scores; `maxScore = 150`; `rawPercentage = totalScore / 150 * 100`).

### Issue B — Incorrect & Incomplete Answer Lookup Formulas (`Assessment!R2:R31` and `Assessment!S2:S31`)
- **Cell References:** `Assessment!R2:R31`, `Assessment!S2:S31`
- **Observed Defects:**
  1. `Assessment!R2` contains:
     ```excel
     =IF(Q2="","",IF(Q2=A2,M2,IF(Q2=B2,N2,IF(Q2=C2,O2,IF(Q2=D2,P2,"")))))
     ```
     This compares `Q2` (expected to hold `"A"`, `"B"`, `"C"`, or `"D"`) against cells `A2` (`1`), `B2` (question text), `C2` (Option A text), and `D2` (Option B text) instead of the literal strings `"A"`, `"B"`, `"C"`, `"D"`. As a result, entering `"A"` in `Q2` never matches.
  2. `Assessment!R3:R31` and `Assessment!S3:S31` contain **no formulas at all** (only row 2 has formulas in columns `R` and `S`).
  3. Columns `N2:P31` contain static numeric values while `M2:M31` contain `IF(I2="","",...)` formulas.
- **Proposed Workbook Correction:**
  - `Assessment!R2:R31`: `=IF(Q2="","",IF(Q2="A",M2,IF(Q2="B",N2,IF(Q2="C",O2,IF(Q2="D",P2,"")))))`
  - `Assessment!S2:S31`: `=IF(R2="","",IF(R2=5,"D",IF(R2=4,"S",IF(R2=3,"T",IF(R2=2,"R","H")))))`
- **Application Resolution:** `js/scoring.js` performs an explicit, validated key lookup (`scoringKey.questions[qid].scores[selectedOption]` and `.codes[selectedOption]`) against `data/scoring-key.json` (which was verified with 0 mismatches against both `Assessment!I2:P31` and `Scoring_Key!B2:I31`).

### Issue B2 — Hardcoded Trigger Percentage Strings (`Dashboard!D11:D19`)
- **Cell References:** `Dashboard!D10` vs `Dashboard!D11:D19`
- **Observed State:** `Dashboard!D10` has formula `=IF(C10=0,"",B10/C10)`, whereas `Dashboard!D11:D19` contain hardcoded static string `"0.0%"` with no formula.
- **Application Resolution:** `js/scoring.js` calculates `triggerScore / triggerMaxScore * 100` dynamically for all 10 trigger groups.

---

## 2. Issue C — Suspicious Question & Scoring Key Mappings

Across all 30 questions in `Assessment!C2:F31`, the option texts are consistently written from **most defensive (Option A)** to **most risky (Option D)**. However, in `Scoring_Key!B2:I31` and `Assessment!I2:P31`, the profile codes (`D=5`, `S=4`, `T=3`, `R=2`, `H=1`) follow a repeating 4-row cyclic rotation **without rotating the option texts**:

| Question Pattern | Question IDs | Assigned Codes (A, B, C, D) | Audit Finding |
|---|---|---|---|
| Row mod 4 == 0 | Q4, Q8, Q12, Q16, Q20, Q24, Q28 | `D, S, T, R` (Q8 uses `H` for D) | Aligns with option text (Option A = Defensive/5, Option D = Risky/1–2). |
| Row mod 4 == 1 | Q1, Q5, Q9, Q13, Q17, Q21, Q25, Q29 | `R, D, S, T` | **Suspicious:** Most defensive Option A receives only `R=2`, while Option B receives `D=5`. |
| Row mod 4 == 2 | Q2, Q6, Q10, Q14, Q18, Q22, Q26, Q30 | `T, R, D, S` | **Suspicious:** Risky Option C receives `D=5` (e.g., Q6 C: *"Beri horn supaya kenderaan bergerak"* = 5 pts; Q26 C: *"Pertimbangkan jika risikonya nampak rendah"* = 5 pts). |
| Row mod 4 == 3 | Q3, Q7, Q11, Q15, Q19, Q23, Q27 | `S, T, R, D` (Q3 is `S, S, R, D`) | **Highly Suspicious:** Most risky Option D receives `D=5` (e.g., Q3 D: *"Teruskan perjalanan kerana pedestrian sepatutnya lebih berhati-hati"* = 5 pts; Q27 D: *"Gunakan kaedah paling cepat kerana tiada supervisor"* = 5 pts). |

### Provisional Handling Policy
- Per client requirements, **RoadSense V2 does NOT independently alter or reinterpret the workbook scoring key**.
- All 120 supplied mappings are preserved verbatim in `data/scoring-key.json` as `scoringVersion: "2.0.0-excel-provisional"`.
- Verified workbook totals match exactly: All A = `103`, All B = `106`, All C = `106`, All D = `104`, Max = `150`, Min = `59`.

---

## 3. Trigger Coverage Note
- The 10 trigger groups in `Dashboard!A10:C19` cover **22 of the 30 questions** (sum of trigger max scores = `120`, not `150`).
- Questions `4, 15, 17, 20, 22, 27` (plus Q12/Q23/etc. mapped into Pedestrian/Reversing) are not all summed into triggers.
- RoadSense V2 calculates the **Overall Score independently from all 30 questions** (`maxScore = 150`) and computes the **10 Trigger Groups independently** using the exact Dashboard cell groupings.

---

## 4. Items Requiring Client Confirmation
1. Confirm whether the rotated scoring key in `Scoring_Key!B2:I31` should be corrected so defensive options consistently receive `D=5` (or whether the option texts should be shuffled to match the key).
2. Confirm whether Q3 Option B (`S=4`) should be `T=3` (currently Q3 has two `S=4` options: `S, S, R, D`).
3. Confirm final classification bands (5-category Excel bands vs 3-category meeting minutes mention) and pilot validation timeline.
