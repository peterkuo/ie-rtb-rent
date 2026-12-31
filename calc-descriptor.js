'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "ie-rtb-rent",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "IE",
    "jurisdiction": "Ireland — Residential Tenancies Board (RTB)",
    "taxYear": 2026,
    "effectiveFrom": "2026-03-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "Residential Tenancies Board (RTB) & Department of Housing (Ireland)",
    "officialUrl": "https://www.citizensinformation.ie/en/housing/renting-a-home/landlords-rights-and-responsibilities/rent-increases-in-private-rented-housing/",
    "checkedAt": "2026-12-31",
    "timeZone": "Europe/Dublin",
    "sources": [
      "Citizens Information (Ireland) — Rent Increases in Private Rented Housing: Effective 1 March 2026, nationwide rent control caps annual rent increases at the lower of 2% per year pro-rata or CPI inflation (replacing geographic RPZ / HICP), with 90 days' written notice.",
      "Government of Ireland (Gov.ie) — Residential Tenancies (Miscellaneous Provisions) Act 2026: Nationwide rent control & tenancies of minimum duration.",
      "Residential Tenancies Board (RTB) — Upfront payment cap: maximum 1 month's rent as security deposit + 1 month's rent in advance (student-specific accommodation: 1-month deposit, advance rent optional)."
    ],
    "exclusions": [
      "Does not model specific statutory exemptions such as substantial change in the nature of accommodation or newly built/first-let properties exempt from the 2% cap.",
      "Does not replace formal RTB Notice of Rent Review forms or calculate postal delivery buffer days."
    ],
    "assumptions": [
      "All EUR amounts are computed in exact integer Euro cents (1 EUR = 100 cents) with HALF_UP rounding to 2 decimal places.",
      "Applies the post-March 1, 2026 nationwide cap: min(2.0% per annum pro-rata, official CPI inflation %) for review cycles of 12 to 120 months."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "ie-rtb-rent-2026",
      "from": "2026-03-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "ie2026"
    }
  ],
  "format": {
    "currency": "EUR",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "currentMonthlyRentEur",
      "type": "money",
      "min": "100",
      "max": "10000000",
      "default": "2000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "cpiInflationPct",
      "type": "decimal",
      "scale": 2,
      "min": "0",
      "max": "10000",
      "default": "2.50",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "monthsSinceLastSet",
      "type": "integer",
      "min": "12",
      "max": "120",
      "default": "12",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "proposedNewRentEur",
      "type": "money",
      "min": "0",
      "max": "10000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "tenancyType",
      "type": "enum",
      "options": [
        "standard",
        "student_accom"
      ],
      "default": "standard",
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "ie2026": {
      "zero": "0",
      "one": "1",
      "twelve": "12",
      "ninety": "90",
      "annualCapBps": "200",
      "tenThousand": "10000",
      "validTenancyTypeTable": {
        "standard": "1",
        "student_accom": "1"
      },
      "isStudentAccomTable": {
        "standard": "0",
        "student_accom": "1"
      }
    }
  },
  "nodes": [
    {
      "id": "guardRent",
      "op": "round.clamp",
      "args": [
        "$in.currentMonthlyRentEur"
      ],
      "hardMin": "100",
      "hardMax": "10000000",
      "errorField": "currentMonthlyRentEur"
    },
    {
      "id": "guardCpi",
      "op": "round.clamp",
      "args": [
        "$in.cpiInflationPct"
      ],
      "hardMin": "0",
      "hardMax": "10000",
      "errorField": "cpiInflationPct"
    },
    {
      "id": "guardMonths",
      "op": "round.clamp",
      "args": [
        "$in.monthsSinceLastSet"
      ],
      "hardMin": "12",
      "hardMax": "120",
      "errorField": "monthsSinceLastSet"
    },
    {
      "id": "guardProposed",
      "op": "round.clamp",
      "args": [
        "$in.proposedNewRentEur"
      ],
      "hardMin": "0",
      "hardMax": "10000000",
      "errorField": "proposedNewRentEur"
    },
    {
      "id": "tenancyValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validTenancyTypeTable",
        "$in.tenancyType"
      ]
    },
    {
      "id": "guardTenancyType",
      "op": "round.clamp",
      "args": [
        "$n.tenancyValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "tenancyType"
    },
    {
      "id": "zeroVal",
      "op": "math.add",
      "args": [
        "$p.zero",
        "$p.zero"
      ]
    },
    {
      "id": "isStudentNum",
      "op": "lookup.exact",
      "args": [
        "$p.isStudentAccomTable",
        "$in.tenancyType"
      ],
      "requires": [
        "$n.guardTenancyType"
      ]
    },
    {
      "id": "isStudentAccom",
      "op": "logic.eq",
      "args": [
        "$n.isStudentNum",
        "$p.one"
      ]
    },
    {
      "id": "statutoryCapBps",
      "op": "math.mulDivRound",
      "args": [
        "$p.annualCapBps",
        "$in.monthsSinceLastSet",
        "$p.twelve"
      ],
      "requires": [
        "$n.guardMonths"
      ]
    },
    {
      "id": "allowedPctBps",
      "op": "math.min",
      "args": [
        "$n.statutoryCapBps",
        "$in.cpiInflationPct"
      ],
      "requires": [
        "$n.guardCpi"
      ]
    },
    {
      "id": "isCpiLimiting",
      "op": "logic.lt",
      "args": [
        "$in.cpiInflationPct",
        "$n.statutoryCapBps"
      ],
      "requires": [
        "$n.guardCpi"
      ]
    },
    {
      "id": "maxIncreaseEur",
      "op": "math.mulDivRound",
      "args": [
        "$in.currentMonthlyRentEur",
        "$n.allowedPctBps",
        "$p.tenThousand"
      ],
      "requires": [
        "$n.guardRent"
      ]
    },
    {
      "id": "maxNewMonthlyRentEur",
      "op": "math.add",
      "args": [
        "$in.currentMonthlyRentEur",
        "$n.maxIncreaseEur"
      ],
      "requires": [
        "$n.guardRent"
      ]
    },
    {
      "id": "annualIncreaseEur",
      "op": "math.mul",
      "args": [
        "$n.maxIncreaseEur",
        "$p.twelve"
      ]
    },
    {
      "id": "maxDepositEur",
      "op": "math.add",
      "args": [
        "$n.maxNewMonthlyRentEur",
        "$p.zero"
      ]
    },
    {
      "id": "maxAdvanceRentEur",
      "op": "logic.if",
      "args": [
        "$n.isStudentAccom",
        "$n.zeroVal",
        "$n.maxNewMonthlyRentEur"
      ]
    },
    {
      "id": "maxCombinedUpfrontEur",
      "op": "math.add",
      "args": [
        "$n.maxDepositEur",
        "$n.maxAdvanceRentEur"
      ]
    },
    {
      "id": "hasProposedCheck",
      "op": "logic.gt",
      "args": [
        "$in.proposedNewRentEur",
        "$p.zero"
      ],
      "requires": [
        "$n.guardProposed"
      ]
    },
    {
      "id": "proposedAboveMax",
      "op": "logic.gt",
      "args": [
        "$in.proposedNewRentEur",
        "$n.maxNewMonthlyRentEur"
      ],
      "requires": [
        "$n.guardProposed"
      ]
    },
    {
      "id": "proposedExceedsCap",
      "op": "logic.and",
      "args": [
        "$n.hasProposedCheck",
        "$n.proposedAboveMax"
      ]
    },
    {
      "id": "proposedDiffRaw",
      "op": "math.sub",
      "args": [
        "$in.proposedNewRentEur",
        "$n.maxNewMonthlyRentEur"
      ],
      "requires": [
        "$n.guardProposed"
      ]
    },
    {
      "id": "proposedExcessEur",
      "op": "logic.if",
      "args": [
        "$n.proposedExceedsCap",
        "$n.proposedDiffRaw",
        "$n.zeroVal"
      ]
    },
    {
      "id": "reviewNoticeDays",
      "op": "math.add",
      "args": [
        "$p.ninety",
        "$p.zero"
      ],
      "requires": [
        "$n.guardRent"
      ]
    }
  ],
  "outputs": [
    {
      "id": "statutoryCapBps",
      "ref": "$n.statutoryCapBps",
      "type": "integer",
      "primary": false
    },
    {
      "id": "allowedPctBps",
      "ref": "$n.allowedPctBps",
      "type": "integer",
      "primary": false
    },
    {
      "id": "isCpiLimiting",
      "ref": "$n.isCpiLimiting",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "maxIncreaseEur",
      "ref": "$n.maxIncreaseEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "maxNewMonthlyRentEur",
      "ref": "$n.maxNewMonthlyRentEur",
      "type": "money",
      "primary": true
    },
    {
      "id": "annualIncreaseEur",
      "ref": "$n.annualIncreaseEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "maxDepositEur",
      "ref": "$n.maxDepositEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "maxAdvanceRentEur",
      "ref": "$n.maxAdvanceRentEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "maxCombinedUpfrontEur",
      "ref": "$n.maxCombinedUpfrontEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "isStudentAccom",
      "ref": "$n.isStudentAccom",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "hasProposedCheck",
      "ref": "$n.hasProposedCheck",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "proposedExceedsCap",
      "ref": "$n.proposedExceedsCap",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "proposedExcessEur",
      "ref": "$n.proposedExcessEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "reviewNoticeDays",
      "ref": "$n.reviewNoticeDays",
      "type": "integer",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
