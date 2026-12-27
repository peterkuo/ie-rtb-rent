'use strict';

// (A)-class Ireland-specific app (Beta): single English UI per R127.
// Unsupported primary browser languages fall back to English per webapp-kit/languages.md.
const APP_LANGS = Object.freeze(['en']);

const messages = {
  en: {
    name: 'English (Ireland)',
    appTitle: 'IE RTB Rent & Notice Calc',
    regionBadge: 'IE · 2025–2026',
    language: 'Language',
    auto: 'Automatic',
    help: 'Help & RTB Rules',
    close: 'Close',
    reviewDueBanner: 'Based on 2025–2026 Irish RTB rules (review due after 2027-03-01). Verify the latest RTB official notice before serving.',
    modeRent: 'RPZ Rent Cap & Deposit',
    modeNotice: 'RTB Notice Period',

    // Rent Cap & 1+1 Deposit mode
    rentHeroLabel: 'Maximum Legal New Rent',
    rentHeroSub: '+{pct}% cap · +{inc}/mo (+{annual}/yr)',
    rentInputTitle: 'Rent Cap & Upfront Deposit Check',
    currentRentLabel: 'Current monthly rent (€)',
    monthsSinceLabel: 'Months since rent was last set',
    monthsUnit: 'mo',
    under12Warn: 'Rent reviews normally cannot take effect until at least 12 months have passed since the tenancy began or last review.',
    inflationToggleLabel: 'Compare against lower HICP / CPI inflation',
    inflationHint: 'Statutory cap is 2% per year pro-rata OR actual HICP/CPI inflation, whichever is lower.',
    hicpPctLabel: 'Period HICP / CPI change (%)',
    proposedRentLabel: 'Proposed new rent to check (€, optional)',
    proposedRentPlaceholder: 'Optional check',
    reviewServedLabel: 'Rent review notice served date',
    reviewDateLabel: '90-day review effective',
    reviewSafeNote: 'Day of service excluded (+2 safety days: {safe})',

    upfrontSummaryTitle: 'Upfront Cap & 90-Day Rent Review',
    upfrontMaxDeposit: 'Max deposit (1 mo)',
    upfrontMaxAdvance: 'Max advance (1 mo)',
    upfrontMaxTotal: 'Max combined upfront',
    upfrontCheckToggle: 'Check proposed deposit & advance rent',
    proposedDepositLabel: 'Requested security deposit (€)',
    proposedAdvanceLabel: 'Requested rent in advance (€)',
    holdingDepositLabel: 'Holding deposit included (€)',
    studentAccomLabel: 'Student-specific accommodation (advance rent optional)',
    upfrontCompliant: 'Compliant with RTB 1+1 cap',
    upfrontExceeds: 'Exceeds RTB cap by {excess}',
    upfrontStudentNote: 'Deposit remains capped at 1 month; student may opt to pay >1 month advance.',

    pillCap2: '2%/yr Statutory Cap',
    pillHicp: 'Lower Inflation ({pct}%)',
    pillCompliant: 'Proposed Rent Compliant',
    pillOverCap: 'Exceeds Cap by {excess}/mo',

    bdCurrentRent: 'Current rent',
    bdMaxIncrease: 'Max increase',
    bdMaxNewRent: 'Max new rent',
    bdUpfrontTotal: 'Max upfront (1+1)',

    // Termination Notice mode
    noticeHeroLabel: 'Required Statutory Notice',
    noticeHeroSub: 'Min termination: {minDate} · Safe (+2d): {safeDate}',
    noticeInputTitle: 'Tenancy Duration & Notice Inputs',
    partyLabel: 'Who is ending the tenancy?',
    partyLandlord: 'Landlord to Tenant',
    partyTenant: 'Tenant to Landlord',
    startDateLabel: 'Tenancy start date',
    servedDateLabel: 'Date notice is served / received',
    durationDisplayLabel: 'Tenancy duration on service date',
    quickTierLabel: 'Or pick duration tier',
    exceptionToggleLabel: 'Special statutory exception (default: standard)',
    exceptionStandard: 'Standard duration-based notice',
    exceptionStudent: 'Tenant: Student-specific accommodation (28 days)',
    exceptionBreach: 'Landlord: Rent arrears / breach after 28d warning (28 days)',
    exceptionAntisocial: 'Landlord: Serious anti-social behaviour (7 days)',
    noticeTableTitle: 'RTB Notice Period Tiers',
    colDuration: 'Tenancy length',
    colNoticeDays: 'Notice',
    dayOneLabel: 'Day 1 (after service)',
    minTermLabel: 'Earliest termination date',
    safeTermLabel: 'Safe date (+2 buffer days)',
    dateOrderWarn: 'Service date is earlier than tenancy start date; adjust dates to match your tenancy.',
    postalTip: 'If serving by post, allow ordinary postal delivery days before Day 1 begins.',

    // Actions & Feedback
    copySummary: 'Copy summary',
    printSheet: 'Print / PDF',
    loadSample: 'Sample',
    resetBtn: 'Reset',
    copiedToast: 'RTB summary copied to clipboard.',
    copyFailedToast: 'Copy unavailable — select and copy from the summary.',
    resetToast: 'Reset to Dublin standard sample.',
    sampleToast: 'Loaded sample scenario.',
    undo: 'Undo',

    // Disclaimer (3 required elements)
    disclaimerShort: 'Local estimation only (Ireland 2025–2026 RTB rules). Not formal legal or financial advice. Verify figures with the Residential Tenancies Board (rtb.ie).',
    rulesHeading: 'Ireland RTB Legal Basis (2025–2026)',
    rulesBody1: 'Rent Pressure Zone / National Rent Cap: Annual rent increases are capped at 2% per year pro-rata or the rate of inflation (HICP / CPI under the 2026 framework), whichever is lower. At least 90 clear days written notice is required.',
    rulesBody2: 'Upfront Cap (Residential Tenancies (No. 2) Act 2021): Landlords cannot require more than 1 month security deposit plus 1 month rent in advance (2 months total, including any holding deposit).',
    rulesBody3: 'Notice Periods: Day of service is excluded when counting calendar days. Landlords must state a valid statutory ground after 6 months of tenancy.',
    regionHeading: 'Region Scope & Official Disclaimer',
    regionNotice: 'Built exclusively for Ireland (IE) residential tenancies. All calculations run 100% locally in your browser with zero uploads. Output is for reference estimation only and is not formal legal, tax, or conveyancing advice. Confirm requirements with the Residential Tenancies Board (RTB) at https://www.rtb.ie.',

    // Standard template & PWA strings
    share: 'Share',
    shareCopied: 'App link copied.',
    shareFailed: 'Unable to share or copy link.',
    moreApps: 'More apps by TaiOne ↗',
    moreAppsAria: 'More apps by TaiOne (opens in a new tab)',
    pastTitle: 'Version history',
    pastCurrent: 'Current version',
    pastHint: 'Open a fixed version in a new tab with separate settings, or download its HTML file. Your current app stays unchanged.',
    openPast: 'Open',
    savePast: 'Download',
    pastAll: 'Show all versions',
    pastLoading: 'Loading…',
    pastEmpty: 'No earlier versions available.',
    pastUnavailable: 'Connect to the internet and reopen version history to retry.',
    installApple: 'In Safari, tap Share → Add to Home Screen → Add.',
    installAndroid: 'In Chrome, open the ⋮ menu and choose Install or Add to Home screen. Follow the prompts.',
    download: 'Download offline HTML',
    browserUpdates: 'Your browser checks for updates when you open this page.',
    updates: 'To update this installed app, select “Check for updates and install”. The new version takes effect next time you open it.',
    downloadHelp: 'Save the current version as an offline HTML file. This does not update the installed app. Download again for a newer version.',
    fixedVersion: 'This HTML file never updates itself, even online. Download again from the site for future RTB rule updates.',
    author: 'TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.',
    feedback: 'Report issue / suggestion / wish',
    checkUpdate: 'Check for updates and install',
    checking: 'Checking…',
    latest: 'Already up to date.',
    updated: 'Update saved. It will apply next time you open the app.',
    updateFailed: 'Update failed. Try again when online.'
  }
};

function matchLanguage(tag) {
  if (!tag) return;
  const base = String(tag).toLowerCase().replaceAll('_', '-').split('-')[0];
  if (base === 'en') return 'en';
}

function detectLanguage() {
  return 'en';
}

if (typeof module !== 'undefined') module.exports = { APP_LANGS, messages, matchLanguage, detectLanguage };
