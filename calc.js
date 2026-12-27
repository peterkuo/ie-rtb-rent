'use strict';

// Ireland Residential Tenancies Board (RTB) rent cap, upfront deposit/advance rule,
// and termination notice calculation engine.
// All currency math uses integer Euro cents (1 EUR = 100 cents) for zero rounding drift.
// All date math uses Date.UTC() for DST immunity.

const LAW_META = Object.freeze({
  region: 'IE',
  taxYear: '2025-2026',
  effectiveFrom: '2025-07-01',
  reviewDue: '2027-03-01',
  authority: 'Residential Tenancies Board (RTB) Ireland',
  officialUrl: 'https://www.rtb.ie'
});

const MS_PER_DAY = 86_400_000;
const MAX_RENT_CENTS = 10_000_000; // EUR 100,000.00/mo ceiling
const STATUTORY_ANNUAL_CAP = 0.02; // 2% per annum pro-rata
const RENT_REVIEW_NOTICE_DAYS = 90;

// RTB statutory notice tiers (days) by completed tenancy duration
const LANDLORD_TIERS = Object.freeze([
  Object.freeze({ id: 'lt6m', minMonths: 0, maxMonths: 6, days: 90, label: 'Less than 6 months' }),
  Object.freeze({ id: '6m_1y', minMonths: 6, maxMonths: 12, days: 152, label: '6 months to under 1 year' }),
  Object.freeze({ id: '1y_7y', minMonths: 12, maxMonths: 84, days: 180, label: '1 year to under 7 years' }),
  Object.freeze({ id: '7y_8y', minMonths: 84, maxMonths: 96, days: 196, label: '7 years to under 8 years' }),
  Object.freeze({ id: '8y_plus', minMonths: 96, maxMonths: Infinity, days: 224, label: '8 years or more' })
]);

const TENANT_TIERS = Object.freeze([
  Object.freeze({ id: 'lt6m', minMonths: 0, maxMonths: 6, days: 28, label: 'Less than 6 months' }),
  Object.freeze({ id: '6m_1y', minMonths: 6, maxMonths: 12, days: 35, label: '6 months to under 1 year' }),
  Object.freeze({ id: '1y_2y', minMonths: 12, maxMonths: 24, days: 42, label: '1 year to under 2 years' }),
  Object.freeze({ id: '2y_4y', minMonths: 24, maxMonths: 48, days: 56, label: '2 years to under 4 years' }),
  Object.freeze({ id: '4y_8y', minMonths: 48, maxMonths: 96, days: 84, label: '4 years to under 8 years' }),
  Object.freeze({ id: '8y_plus', minMonths: 96, maxMonths: Infinity, days: 112, label: '8 years or more' })
]);

const NOTICE_EXCEPTIONS = Object.freeze({
  standard: Object.freeze({ id: 'standard', days: null, party: 'both' }),
  student: Object.freeze({ id: 'student', days: 28, party: 'tenant' }),
  breach: Object.freeze({ id: 'breach', days: 28, party: 'landlord' }),
  antisocial: Object.freeze({ id: 'antisocial', days: 7, party: 'landlord' })
});

function toUtcIsoDate(dateObj = new Date()) {
  const y = dateObj.getUTCFullYear();
  const m = String(dateObj.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function isLawReviewDue(now = new Date()) {
  const iso = typeof now === 'string' ? now : toUtcIsoDate(now);
  return iso > LAW_META.reviewDue;
}

function parseIsoDateUtc(str) {
  if (typeof str !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str.trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  const ms = Date.UTC(y, mo - 1, d);
  const check = new Date(ms);
  if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== d) {
    return null;
  }
  return ms;
}

function formatIsoDateUtc(ms) {
  return toUtcIsoDate(new Date(ms));
}

function addUtcDays(ms, days) {
  return ms + Math.round(days) * MS_PER_DAY;
}

function daysInUtcMonth(year, monthIndex) {
  return new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
}

function addUtcMonthsClamped(ms, deltaMonths) {
  const d = new Date(ms);
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth() + deltaMonths;
  const targetYear = y + Math.floor(m / 12);
  const targetMonth = ((m % 12) + 12) % 12;
  const day = Math.min(d.getUTCDate(), daysInUtcMonth(targetYear, targetMonth));
  return Date.UTC(targetYear, targetMonth, day);
}

function diffUtcCalendar(startMs, endMs) {
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs < startMs) {
    return { years: 0, months: 0, days: 0, totalMonths: 0, totalDays: 0, invalidOrder: endMs < startMs };
  }
  const s = new Date(startMs);
  const e = new Date(endMs);
  let years = e.getUTCFullYear() - s.getUTCFullYear();
  let months = e.getUTCMonth() - s.getUTCMonth();
  let days = e.getUTCDate() - s.getUTCDate();
  if (days < 0) {
    months -= 1;
    const prevMonthEnd = new Date(Date.UTC(e.getUTCFullYear(), e.getUTCMonth(), 0)).getUTCDate();
    days += prevMonthEnd;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  const totalMonths = years * 12 + months;
  const totalDays = Math.round((endMs - startMs) / MS_PER_DAY);
  return { years, months, days, totalMonths, totalDays, invalidOrder: false };
}

function clampCents(val, fallback = 0) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(MAX_RENT_CENTS, Math.max(0, Math.round(n)));
}

function euroToCents(euroVal, fallback = 0) {
  const n = Number(euroVal);
  if (!Number.isFinite(n)) return fallback;
  return clampCents(Math.round(n * 100), fallback);
}

function clampMonths(val, fallback = 12) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(120, Math.max(1, Math.round(n)));
}

function clampPct(val, fallback = 0) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(100, Math.max(0, Math.round(n * 100) / 100));
}

function calculateRentCap(input = {}) {
  const currentRentCents = clampCents(input.currentRentCents, 185000);
  const months = clampMonths(input.monthsSinceLastSet, 12);
  const inflationMode = input.inflationMode === 'custom' ? 'custom' : 'cap2';
  const customHicpPct = clampPct(input.customHicpPct, 1.5);

  // Statutory 2% per year linear pro-rata: 2% * (months / 12) (e.g. 24 mo = 4.00%).
  const statutoryFactor = STATUTORY_ANNUAL_CAP * (months / 12);
  const statutoryPct = +(statutoryFactor * 100).toFixed(4);

  let effectivePct = statutoryPct;
  let limitingRule = 'cap2';
  if (inflationMode === 'custom') {
    if (customHicpPct < statutoryPct) {
      effectivePct = customHicpPct;
      limitingRule = 'hicp';
    }
  }

  const effectiveRate = Number((effectivePct / 100).toFixed(10));
  // Floor ensures legal cap is never exceeded by 1 cent due to rounding.
  const maxIncreaseCents = Math.floor(currentRentCents * effectiveRate);
  const maxNewRentCents = currentRentCents + maxIncreaseCents;
  const annualizedIncreaseCents = maxIncreaseCents * 12;

  const hasProposed = input.proposedRentCents !== null && input.proposedRentCents !== undefined && input.proposedRentCents !== '';
  const proposedRentCents = hasProposed ? clampCents(input.proposedRentCents, 0) : null;
  const excessRentCents = proposedRentCents === null ? 0 : Math.max(0, proposedRentCents - maxNewRentCents);
  const proposedCompliant = proposedRentCents === null ? null : proposedRentCents <= maxNewRentCents;

  return {
    currentRentCents,
    monthsSinceLastSet: months,
    inflationMode,
    customHicpPct,
    statutoryPct,
    effectivePct,
    limitingRule,
    maxIncreaseCents,
    maxNewRentCents,
    annualizedIncreaseCents,
    underTwelveMonths: months < 12,
    proposedRentCents,
    excessRentCents,
    proposedCompliant
  };
}

function calculateUpfrontRule(input = {}) {
  const monthlyRentCents = clampCents(input.monthlyRentCents, 185000);
  const isStudent = Boolean(input.isStudentAccommodation);
  const proposedDepositCents = clampCents(input.proposedDepositCents, monthlyRentCents);
  const proposedAdvanceCents = clampCents(input.proposedAdvanceCents, monthlyRentCents);
  const holdingDepositCents = clampCents(input.holdingDepositCents, 0);

  const maxDepositCents = monthlyRentCents;
  const maxAdvanceCents = isStudent ? null : monthlyRentCents;
  const maxTotalCents = isStudent ? null : monthlyRentCents * 2;

  const effectiveDepositCents = proposedDepositCents + holdingDepositCents;
  const totalProposedCents = effectiveDepositCents + proposedAdvanceCents;

  const excessDepositCents = Math.max(0, effectiveDepositCents - maxDepositCents);
  const excessAdvanceCents = maxAdvanceCents === null ? 0 : Math.max(0, proposedAdvanceCents - maxAdvanceCents);
  const excessTotalCents = maxTotalCents === null ? 0 : Math.max(0, totalProposedCents - maxTotalCents);
  const compliant = excessDepositCents === 0 && excessAdvanceCents === 0 && excessTotalCents === 0;

  return {
    monthlyRentCents,
    isStudentAccommodation: isStudent,
    proposedDepositCents,
    proposedAdvanceCents,
    holdingDepositCents,
    effectiveDepositCents,
    totalProposedCents,
    maxDepositCents,
    maxAdvanceCents,
    maxTotalCents,
    excessDepositCents,
    excessAdvanceCents,
    excessTotalCents,
    compliant
  };
}

function calculateRentReviewNotice(servedDateStr) {
  const servedMs = parseIsoDateUtc(servedDateStr) ?? parseIsoDateUtc(toUtcIsoDate(new Date()));
  // Day of service is excluded; 90 clear calendar days must elapse before new rent takes effect.
  const dayOneMs = addUtcDays(servedMs, 1);
  const earliestEffectiveMs = addUtcDays(servedMs, RENT_REVIEW_NOTICE_DAYS + 1);
  const safeEffectiveMs = addUtcDays(servedMs, RENT_REVIEW_NOTICE_DAYS + 3);
  return {
    servedDate: formatIsoDateUtc(servedMs),
    dayOneDate: formatIsoDateUtc(dayOneMs),
    noticeDays: RENT_REVIEW_NOTICE_DAYS,
    earliestEffectiveDate: formatIsoDateUtc(earliestEffectiveMs),
    safeEffectiveDate: formatIsoDateUtc(safeEffectiveMs)
  };
}

function findTierForMonths(party, totalMonths) {
  const tiers = party === 'tenant' ? TENANT_TIERS : LANDLORD_TIERS;
  return tiers.find(t => totalMonths >= t.minMonths && totalMonths < t.maxMonths) || tiers[tiers.length - 1];
}

function calculateTerminationNotice(input = {}) {
  const party = input.party === 'tenant' ? 'tenant' : 'landlord';
  const todayIso = toUtcIsoDate(new Date());
  const servedMs = parseIsoDateUtc(input.servedDate) ?? parseIsoDateUtc(todayIso);
  const defaultStartMs = addUtcMonthsClamped(servedMs, -18);
  const startMs = parseIsoDateUtc(input.startDate) ?? defaultStartMs;
  const duration = diffUtcCalendar(startMs, servedMs);

  let exceptionMode = Object.hasOwn(NOTICE_EXCEPTIONS, input.exceptionMode) ? input.exceptionMode : 'standard';
  if (exceptionMode !== 'standard' && NOTICE_EXCEPTIONS[exceptionMode].party !== party) {
    exceptionMode = 'standard';
  }

  const tier = findTierForMonths(party, duration.totalMonths);
  const noticeDays = exceptionMode === 'standard' ? tier.days : NOTICE_EXCEPTIONS[exceptionMode].days;

  // Day of service excluded -> Day 1 = served + 1 -> Final day of notice period = served + noticeDays.
  const dayOneMs = addUtcDays(servedMs, 1);
  const minTerminationMs = addUtcDays(servedMs, noticeDays);
  const safeTerminationMs = addUtcDays(servedMs, noticeDays + 2);

  return {
    party,
    startDate: formatIsoDateUtc(startMs),
    servedDate: formatIsoDateUtc(servedMs),
    duration,
    tier,
    exceptionMode,
    noticeDays,
    dayOneDate: formatIsoDateUtc(dayOneMs),
    minTerminationDate: formatIsoDateUtc(minTerminationMs),
    safeTerminationDate: formatIsoDateUtc(safeTerminationMs),
    tiers: party === 'tenant' ? TENANT_TIERS : LANDLORD_TIERS
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META,
    LANDLORD_TIERS,
    TENANT_TIERS,
    NOTICE_EXCEPTIONS,
    RENT_REVIEW_NOTICE_DAYS,
    toUtcIsoDate,
    isLawReviewDue,
    parseIsoDateUtc,
    formatIsoDateUtc,
    addUtcDays,
    addUtcMonthsClamped,
    diffUtcCalendar,
    clampCents,
    euroToCents,
    clampMonths,
    clampPct,
    calculateRentCap,
    calculateUpfrontRule,
    calculateRentReviewNotice,
    findTierForMonths,
    calculateTerminationNotice
  };
}
