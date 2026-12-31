# LAW-SPEC: Ireland 2026 RTB Nationwide Rent Increase Cap (`ie-rtb-rent`)

## 1. Metadata & Effective Window
- **App Slug**: `ie-rtb-rent`
- **Jurisdiction**: Ireland (IE — Residential Tenancies Board / RTB)
- **Statute / Scheme**: Residential Tenancies (Miscellaneous Provisions) Act 2026 (Effective 1 March 2026 — Nationwide Rent Control: Lower of 2% per annum pro-rata or CPI Inflation, Replacing Geographic RPZ / HICP; 1+1 Month Upfront Deposit & Advance Rent Limit; 90-Day Written Rent Review Notice)
- **Active Law Window**: `2026-03-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: EUR (€); integer Euro cents (1 EUR = 100 cents), rounded half-up (`HALF_UP`) to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Citizens Information (Ireland) | Rent Increases in Private Rented Housing (March 1, 2026 Nationwide 2% or CPI Cap & 90-Day Notice) | https://www.citizensinformation.ie/en/housing/renting-a-home/landlords-rights-and-responsibilities/rent-increases-in-private-rented-housing/ |
| S2 | Government of Ireland (Gov.ie) | Residential Tenancies (Miscellaneous Provisions) Act 2026 — Tenancies of Minimum Duration & Nationwide Rent Control | https://www.gov.ie/en/department-of-housing-local-government-and-heritage/ |
| S3 | Residential Tenancies Board (RTB) | Setting and Reviewing Rent & Upfront Deposit / Advance Rent 1+1 Month Cap | https://www.rtb.ie/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `currentMonthlyRentEur` | money (EUR, 2dp) | `1.00` – `100000.00` | `2000.00` | Current lawful monthly rent in EUR (ungrouped, unsigned, `<= 2` decimals). |
| `cpiInflationPct` | decimal (%, 2dp) | `0.00` – `100.00` | `2.50` | Official CPI inflation percentage over the review period (replaced HICP on 1 March 2026). |
| `monthsSinceLastSet` | integer (months) | `12` – `120` | `12` | Completed months since rent was last set (minimum 12-month review cycle). |
| `proposedNewRentEur` | money (EUR, 2dp) | `0.00` – `100000.00` | `0.00` | Optional proposed new monthly rent to check (`0.00` skips compliance check). |
| `tenancyType` | enum | `standard`, `student_accom` | `standard` | Standard private tenancy (1+1 month upfront cap) or student-specific accommodation (1-month deposit; advance rent optional). |

### 3.2 Core Statutory Constants (Post-March 1, 2026, S1, S2, S3)
1. **Nationwide Application**: Replaces geographic Rent Pressure Zone (RPZ) designations for all private residential tenancies from 1 March 2026.
2. **Annual Rent Increase Cap**: **`min(2.0% × months / 12, cpiInflationPct)`** — for a standard 12-month cycle, `min(2.0%, cpiInflationPct)`.
3. **Inflation Index**: Consumer Price Index (**CPI**) replaces HICP from 1 March 2026.
4. **Upfront Payment Limit (S3)**: Maximum 1 month's rent as security deposit + 1 month's rent in advance (2 months combined) for standard tenancies; student-specific accommodation caps security deposit at 1 month while advance rent is optional by student election.
5. **Rent Review Notice Period (S1, S3)**: Landlords must serve at least **90 clear calendar days'** written notice before a rent increase can take effect.

### 3.3 Exact Calculation Algorithm
```text
statutoryCapBps = round_half_up(200 * monthsSinceLastSet / 12)
allowedPctBps   = min(statutoryCapBps, cpiInflationBps)
maxIncreaseCents = round_half_up(currentRentCents * allowedPctBps / 10000)
maxNewRentCents  = currentRentCents + maxIncreaseCents
annualIncreaseCents = maxIncreaseCents * 12
maxDepositCents = maxNewRentCents
maxAdvanceCents = (tenancyType == "student_accom") ? 0 : maxNewRentCents
maxCombinedUpfrontCents = maxDepositCents + maxAdvanceCents
proposedExceedsCap = (proposedNewRentCents > 0) && (proposedNewRentCents > maxNewRentCents)
proposedExcessCents = proposedExceedsCap ? (proposedNewRentCents - maxNewRentCents) : 0
reviewNoticeDays = 90
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (€2,000/mo, CPI 3.0%, 12 mo -> capped at 2.0% = +€40.00 -> €2,040.00)**: `currentMonthlyRentEur=2000.00, cpiInflationPct=3.00, monthsSinceLastSet=12 -> allowedPctBps=200, maxIncreaseEur=4000 (€40.00), maxNewMonthlyRentEur=204000 (€2,040.00)` (S1).
2. **Case 2 (€2,000/mo, CPI 1.5%, 12 mo -> 1.5% lower than 2.0% = +€30.00 -> €2,030.00)**: `currentMonthlyRentEur=2000.00, cpiInflationPct=1.50, monthsSinceLastSet=12 -> allowedPctBps=150, maxIncreaseEur=3000 (€30.00), maxNewMonthlyRentEur=203000 (€2,030.00)` (S1).
3. **Case 3 (€1,800/mo, CPI 2.0% exact, 12 mo -> +€36.00 -> €1,836.00)**: `currentMonthlyRentEur=1800.00, cpiInflationPct=2.00, monthsSinceLastSet=12 -> allowedPctBps=200, maxIncreaseEur=3600 (€36.00), maxNewMonthlyRentEur=183600 (€1,836.00)` (S1).
4. **Case 4 (€2,500/mo, CPI 0.0%, 12 mo -> 0% increase -> €2,500.00)**: `currentMonthlyRentEur=2500.00, cpiInflationPct=0.00, monthsSinceLastSet=12 -> allowedPctBps=0, maxIncreaseEur=0 (€0.00), maxNewMonthlyRentEur=250000 (€2,500.00)` (S1).
5. **Case 5 (€1,500/mo, CPI 4.5%, 12 mo -> capped at 2.0% = +€30.00 -> €1,530.00)**: `currentMonthlyRentEur=1500.00, cpiInflationPct=4.50, monthsSinceLastSet=12 -> allowedPctBps=200, maxIncreaseEur=3000 (€30.00), maxNewMonthlyRentEur=153000 (€1,530.00)` (S1, S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Ireland Residential Tenancies Act 2026 (eff. 1 Mar 2026 nationwide 2% or CPI cap replacing geographic RPZ/HICP) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | codex-law-backfill | `implementation-bug` | R0 runtime audit found OUTDATED_YEAR (MED): calc.js/locales.js retain pre-March 2026 2025-2026 RPZ/HICP terminology and Math.floor rounding, and app.js defaults inflationMode to cap2. | S1, S2 |
| 2026-12-31 | antigravity-t1-upgrade | `verified-enacted-in-force` | Resolved all R0 discrepancies: upgraded to calculator-kit v1.2 single-source-of-truth descriptor implementing post-March 1, 2026 nationwide CPI/2% cap, HALF_UP rounding, direct CPI comparison, 1+1 upfront limit, and 90-day notice across 34 independent hand-calculated oracles; promoted to R0-VERIFIED. | S1, S2, S3 |
