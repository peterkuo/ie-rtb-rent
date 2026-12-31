# LAW-SPEC: Ireland 2026 RTB Nationwide Rent Increase Cap (`ie-rtb-rent`)

## 1. Metadata & Effective Window
- **App Slug**: `ie-rtb-rent`
- **Jurisdiction**: Ireland (IE — Residential Tenancies Board / RTB)
- **Statute / Scheme**: Residential Tenancies (Miscellaneous Provisions) Act 2026 (Effective 1 March 2026 — Nationwide Rent Control: Lower of 2% or CPI Inflation Annually, Replacing Geographic RPZ / HICP)
- **Active Law Window**: `2026-03-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: EUR (€); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `DRAFT`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Citizens Information (Ireland) | Rent Increases in Private Rented Housing (March 1, 2026 Nationwide 2% or CPI Cap) | https://www.citizensinformation.ie/en/housing/renting-a-home/landlords-rights-and-responsibilities/rent-increases-in-private-rented-housing/ |
| S2 | Government of Ireland (Gov.ie) | Residential Tenancies (Miscellaneous Provisions) Act 2026 — Tenancies of Minimum Duration & Rent Control | https://www.gov.ie/en/department-of-housing-local-government-and-heritage/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `currentMonthlyRentEur` | number | `> 0` | `2000` | Current lawful monthly rent in EUR. |
| `cpiInflationPct` | number | `>= 0` | `2.5` | Official annual CPI inflation percentage (replaced HICP on 1 March 2026). |

### 3.2 Core Statutory Constants (Post-March 1, 2026, S1, S2)
1. **Nationwide Application**: Replaces geographic Rent Pressure Zone (RPZ) designations for all private residential tenancies from 1 March 2026.
2. **Annual Rent Increase Cap**: **`min(2.0%, cpiInflationPct)`** per 12-month review cycle.
3. **Inflation Index**: Consumer Price Index (**CPI**) replaces HICP from 1 March 2026.

### 3.3 Exact Calculation Algorithm
```text
allowedPct = max(0, min(2.0, cpiInflationPct))
maxIncreaseEur = round2(currentMonthlyRentEur * (allowedPct / 100))
maxNewMonthlyRentEur = round2(currentMonthlyRentEur + maxIncreaseEur)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (€2,000/mo, CPI 3.0% -> capped at 2.0% = +€40.00 -> €2,040.00)**: `currentMonthlyRentEur=2000, cpiInflationPct=3.0, allowedPct=2.0, maxIncreaseEur=40, maxNewMonthlyRentEur=2040` (S1).
2. **Case 2 (€2,000/mo, CPI 1.5% -> 1.5% lower than 2.0% = +€30.00 -> €2,030.00)**: `currentMonthlyRentEur=2000, cpiInflationPct=1.5, allowedPct=1.5, maxIncreaseEur=30, maxNewMonthlyRentEur=2030` (S1).
3. **Case 3 (€1,800/mo, CPI 2.0% exact -> +€36.00 -> €1,836.00)**: `currentMonthlyRentEur=1800, cpiInflationPct=2.0, allowedPct=2.0, maxIncreaseEur=36, maxNewMonthlyRentEur=1836` (S1).
4. **Case 4 (€2,500/mo, CPI 0.0% -> 0% increase -> €2,500.00)**: `currentMonthlyRentEur=2500, cpiInflationPct=0.0, allowedPct=0.0, maxIncreaseEur=0, maxNewMonthlyRentEur=2500` (S1).
5. **Case 5 (€1,500/mo, CPI 4.5% -> capped at 2.0% = +€30.00 -> €1,530.00)**: `currentMonthlyRentEur=1500, cpiInflationPct=4.5, allowedPct=2.0, maxIncreaseEur=30, maxNewMonthlyRentEur=1530` (S1, S2).

## 5. Uncertainties & Open Questions
- Runtime audit (`OUTDATED_YEAR`, `MED`): `calc.js` (lines 134-176) matches all 5 spot checks when `inflationMode='custom'` and `months=12`, but `app.js` (line 18) defaults to `inflationMode='cap2'`, `calc.js` (line 153) uses `Math.floor` vs `round2`, and `calc.js` (lines 9-11) / `locales.js` retain pre-March 2026 `2025-2026` RPZ and HICP terminology instead of nationwide CPI.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Ireland Residential Tenancies Act 2026 (eff. 1 Mar 2026 nationwide 2% or CPI cap replacing geographic RPZ/HICP) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | codex-law-backfill | `implementation-bug` | R0 runtime audit found OUTDATED_YEAR (MED): calc.js/locales.js retain pre-March 2026 2025-2026 RPZ/HICP terminology and Math.floor rounding, and app.js defaults inflationMode to cap2. | S1, S2 |
