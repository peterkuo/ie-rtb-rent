/* Auto-generated single-engine calc.js by webapp-kit/tools/compile-calc.mjs (v1.2).
 * Source of truth: tools/calculator-kit/descriptor.json -> calc-descriptor.js + calc-kit.js.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.ieRtbRentCalc = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, (root) => {
  'use strict';

  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('ie-rtb-rent: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);

  const LAW_META = Object.freeze({
    ruleSetId: "ie-rtb-rent-2026",
    region: "IE",
    taxYear: 2026,
    effectiveFrom: "2026-03-01",
    effectiveTo: "2026-12-31",
    reviewDue: "2027-01-15",
    authority: "Residential Tenancies Board (RTB) & Department of Housing (Ireland)",
    officialUrl: "https://www.citizensinformation.ie/en/housing/renting-a-home/landlords-rights-and-responsibilities/rent-increases-in-private-rented-housing/",
    currency: "EUR",
    timeZone: "Europe/Dublin"
  });

  const STORAGE_KEYS = Object.freeze({
    stateV2: 'ie-rtb-rent-state-v2',
    mirrorV2: 'ie-rtb-rent-mirror-v2',
    optIn: 'ie-rtb-rent-optin-v2',
    optInGen: 'ie-rtb-rent-optingen-v2',
    lang: 'ie-rtb-rent-lang-v1'
  });

  const DEFAULTS = Object.freeze({
  "currentMonthlyRentEur": "2000.00",
  "cpiInflationPct": "2.50",
  "monthsSinceLastSet": "12",
  "proposedNewRentEur": "0.00",
  "tenancyType": "standard"
});

  const PRESETS = Object.freeze({
  "dublin2000": {
    "currentMonthlyRentEur": "2000.00",
    "cpiInflationPct": "2.50",
    "monthsSinceLastSet": "12",
    "proposedNewRentEur": "0.00",
    "tenancyType": "standard"
  },
  "lowCpi": {
    "currentMonthlyRentEur": "2000.00",
    "cpiInflationPct": "1.50",
    "monthsSinceLastSet": "12",
    "proposedNewRentEur": "0.00",
    "tenancyType": "standard"
  },
  "twoYear": {
    "currentMonthlyRentEur": "2200.00",
    "cpiInflationPct": "3.10",
    "monthsSinceLastSet": "24",
    "proposedNewRentEur": "2350.00",
    "tenancyType": "standard"
  },
  "student1200": {
    "currentMonthlyRentEur": "1200.00",
    "cpiInflationPct": "2.50",
    "monthsSinceLastSet": "12",
    "proposedNewRentEur": "0.00",
    "tenancyType": "student_accom"
  }
});

  const DEFAULT_EVAL_DATE = '2026-06-01';

  function createDefaultRuntimeState() {
    return { ...DEFAULTS };
  }

  function normalizeOutputVal(v) {
    if (typeof v === 'bigint') {
      const n = Number(v);
      return Number.isSafeInteger(n) ? n : v.toString();
    }
    return v;
  }

  function evaluate(input, options) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return { ok: false, reason: 'invalid-input', errorField: null, errors: [] };
    }
    const evalDate = (options && Object.prototype.hasOwnProperty.call(options, 'evaluationDate') && options.evaluationDate !== undefined)
      ? options.evaluationDate
      : DEFAULT_EVAL_DATE;

    const res = engine.evaluate(input, { evaluationDate: evalDate });
    if (!res || !res.actionsAllowed) {
      const firstErr = Array.isArray(res?.errors) && res.errors.length ? res.errors[0] : null;
      return {
        ok: false,
        reason: res?.reason || firstErr?.code || 'validation-error',
        errorField: res?.errorField || firstErr?.field || (res?.reason === 'invalid-evaluation-date' ? 'evaluationDate' : null),
        errors: res?.errors || []
      };
    }

    const out = {
      ok: true,
      ruleSetId: res.snapshot.ruleSetId,
      evaluationDate: res.snapshot.evaluationDate
    };
    for (const [k, v] of Object.entries(res.snapshot.outputs || {})) {
      out[k] = normalizeOutputVal(v);
    }
    return out;
  }

  function evaluateRuntimeWithDrafts(state, drafts, options) {
    const merged = { ...(state || DEFAULTS), ...(drafts || {}) };
    return evaluate(merged, options);
  }

  function isValidStateV2(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
    for (const k of Object.keys(DEFAULTS)) {
      if (!Object.prototype.hasOwnProperty.call(raw, k)) return false;
      if (typeof raw[k] !== 'string' && typeof raw[k] !== 'number') return false;
    }
    return evaluate(raw).ok === true;
  }

  return Object.freeze({
    LAW_META,
    STORAGE_KEYS,
    DEFAULTS,
    PRESETS,
    DEFAULT_EVAL_DATE,
    createDefaultRuntimeState,
    isValidStateV2,
    compute: evaluate,
    computeIeRtbRent: evaluate,
    evaluateRuntimeWithDrafts
  });
});
