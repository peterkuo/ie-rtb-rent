'use strict';

const el = id => document.getElementById(id);
const STATE_KEY = 'ie-rtb-rent.state.v1';
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const TODAY_ISO = toUtcIsoDate(new Date());
const DEFAULT_START_ISO = formatIsoDateUtc(addUtcMonthsClamped(parseIsoDateUtc(TODAY_ISO), -18));

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  mode: 'rent',
  currentRentCents: 185000,
  monthsSinceLastSet: 12,
  inflationMode: 'cap2',
  customHicpPct: 1.5,
  proposedRentCents: null,
  reviewServedDate: TODAY_ISO,
  proposedDepositCents: 185000,
  proposedAdvanceCents: 185000,
  holdingDepositCents: 0,
  isStudentAccommodation: false,
  party: 'landlord',
  startDate: DEFAULT_START_ISO,
  servedDate: TODAY_ISO,
  exceptionMode: 'standard'
});

let state = loadState();
let undoSnapshot = null;
let toastTimer = 0;

function normalizeState(raw = {}) {
  const mode = raw.mode === 'notice' ? 'notice' : 'rent';
  const currentRentCents = clampCents(raw.currentRentCents, DEFAULT_STATE.currentRentCents);
  const monthsSinceLastSet = clampMonths(raw.monthsSinceLastSet, 12);
  const inflationMode = raw.inflationMode === 'custom' ? 'custom' : 'cap2';
  const customHicpPct = clampPct(raw.customHicpPct, 1.5);
  const hasProposed = raw.proposedRentCents !== null && raw.proposedRentCents !== undefined && raw.proposedRentCents !== '';
  const proposedRentCents = hasProposed ? clampCents(raw.proposedRentCents, 0) : null;
  const reviewServedDate = parseIsoDateUtc(raw.reviewServedDate) ? raw.reviewServedDate : TODAY_ISO;
  const proposedDepositCents = clampCents(raw.proposedDepositCents, currentRentCents);
  const proposedAdvanceCents = clampCents(raw.proposedAdvanceCents, currentRentCents);
  const holdingDepositCents = clampCents(raw.holdingDepositCents, 0);
  const isStudentAccommodation = Boolean(raw.isStudentAccommodation);
  const party = raw.party === 'tenant' ? 'tenant' : 'landlord';
  const servedDate = parseIsoDateUtc(raw.servedDate) ? raw.servedDate : TODAY_ISO;
  const startDate = parseIsoDateUtc(raw.startDate) ? raw.startDate : DEFAULT_START_ISO;
  let exceptionMode = Object.hasOwn(NOTICE_EXCEPTIONS, raw.exceptionMode) ? raw.exceptionMode : 'standard';
  if (exceptionMode !== 'standard' && NOTICE_EXCEPTIONS[exceptionMode].party !== party) {
    exceptionMode = 'standard';
  }
  return {
    schemaVersion: 1,
    mode,
    currentRentCents,
    monthsSinceLastSet,
    inflationMode,
    customHicpPct,
    proposedRentCents,
    reviewServedDate,
    proposedDepositCents,
    proposedAdvanceCents,
    holdingDepositCents,
    isStudentAccommodation,
    party,
    startDate,
    servedDate,
    exceptionMode
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return normalizeState(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeState(DEFAULT_STATE);
    return normalizeState(parsed);
  } catch {
    return normalizeState(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage restrictions cleanly.
  }
}

function hasCustomCalculation() {
  return JSON.stringify(state) !== JSON.stringify(normalizeState(DEFAULT_STATE));
}
if (typeof window !== 'undefined') window.hasCustomCalculation = hasCustomCalculation;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 2000;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function formatEur(cents) {
  const eur = Math.round(cents) / 100;
  return '€' + eur.toLocaleString('en-IE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatSignedEur(cents) {
  const abs = Math.abs(Math.round(cents));
  return (cents >= 0 ? '+' : '−') + formatEur(abs);
}

function formatEuroInput(cents) {
  const eur = cents / 100;
  return Number.isInteger(eur) ? String(eur) : eur.toFixed(2);
}

function initStaticLabels() {
  const t = messages.en;
  document.documentElement.lang = 'en';
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('version').textContent = RELEASE;
  const reviewBanner = el('lawReviewBanner');
  if (reviewBanner) reviewBanner.hidden = !isLawReviewDue(new Date());

  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const params = new URLSearchParams({ app: 'ie-rtb-rent', v: RELEASE, lang: 'en' });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
}

function buildSummaryText() {
  const t = messages.en;
  if (state.mode === 'rent') {
    const cap = calculateRentCap(state);
    const up = calculateUpfrontRule({
      monthlyRentCents: cap.maxNewRentCents,
      proposedDepositCents: state.proposedDepositCents,
      proposedAdvanceCents: state.proposedAdvanceCents,
      holdingDepositCents: state.holdingDepositCents,
      isStudentAccommodation: state.isStudentAccommodation
    });
    const rev = calculateRentReviewNotice(state.reviewServedDate);
    const lines = [
      `IE RTB Rent Cap Summary (${LAW_META.taxYear})`,
      `Current rent: ${formatEur(cap.currentRentCents)} / mo`,
      `Months since last set: ${cap.monthsSinceLastSet} mo`,
      `Allowable cap: +${cap.effectivePct.toFixed(2)}% (${cap.limitingRule === 'hicp' ? 'HICP/CPI' : '2%/yr statutory cap'})`,
      `Max increase: +${formatEur(cap.maxIncreaseCents)} / mo (+${formatEur(cap.annualizedIncreaseCents)} / yr)`,
      `Max legal new rent: ${formatEur(cap.maxNewRentCents)} / mo`,
      `Max deposit (1 mo) + Max advance (1 mo): ${formatEur(up.maxDepositCents)} + ${up.maxAdvanceCents === null ? 'Optional (Student)' : formatEur(up.maxAdvanceCents)}`,
      `90-day Rent Review earliest effective date: ${rev.earliestEffectiveDate} (served ${rev.servedDate})`,
      t.disclaimerShort
    ];
    return lines.join('\n');
  }

  const notice = calculateTerminationNotice(state);
  const d = notice.duration;
  const lines = [
    `IE RTB Termination Notice Summary (${LAW_META.taxYear})`,
    `Party: ${notice.party === 'landlord' ? 'Landlord to Tenant' : 'Tenant to Landlord'}`,
    `Tenancy start: ${notice.startDate} | Notice served: ${notice.servedDate}`,
    `Duration on service date: ${d.years}y ${d.months}m ${d.days}d (${notice.tier.label})`,
    `Required notice: ${notice.noticeDays} days (${notice.exceptionMode === 'standard' ? 'Standard tier' : notice.exceptionMode})`,
    `Day 1 (day after service): ${notice.dayOneDate}`,
    `Earliest termination date: ${notice.minTerminationDate}`,
    `Recommended safe date (+2d): ${notice.safeTerminationDate}`,
    t.disclaimerShort
  ];
  return lines.join('\n');
}

function renderTierChips(notice) {
  const wrap = el('tierChips');
  const tiers = notice.tiers;
  wrap.replaceChildren();
  for (const tier of tiers) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chip-btn';
    btn.textContent = tier.label
      .replaceAll('Less than ', '<')
      .replaceAll(' to under ', '–')
      .replaceAll(' or more', '+')
      .replaceAll(' years', 'y')
      .replaceAll(' year', 'y')
      .replaceAll(' months', 'm');
    btn.setAttribute('aria-pressed', String(notice.exceptionMode === 'standard' && tier.id === notice.tier.id));
    btn.onclick = () => {
      const servedMs = parseIsoDateUtc(state.servedDate) ?? parseIsoDateUtc(TODAY_ISO);
      const targetMonths = tier.minMonths + (tier.maxMonths === Infinity ? 12 : Math.max(2, Math.floor((tier.maxMonths - tier.minMonths) / 2)));
      const nextStart = formatIsoDateUtc(addUtcMonthsClamped(servedMs, -targetMonths));
      state = normalizeState({ ...state, startDate: nextStart, exceptionMode: 'standard' });
      saveState();
      render();
    };
    wrap.append(btn);
  }
}

function render() {
  const t = messages.en;
  const isNotice = state.mode === 'notice';

  el('tabRent').setAttribute('aria-selected', String(!isNotice));
  el('tabRent').setAttribute('aria-pressed', String(!isNotice));
  el('tabNotice').setAttribute('aria-selected', String(isNotice));
  el('tabNotice').setAttribute('aria-pressed', String(isNotice));

  el('rentInputs').hidden = isNotice;
  el('noticeInputs').hidden = !isNotice;
  el('rentSummaryPanel').hidden = isNotice;
  el('noticeSummaryPanel').hidden = !isNotice;

  if (!isNotice) {
    const cap = calculateRentCap(state);
    const up = calculateUpfrontRule({
      monthlyRentCents: cap.maxNewRentCents,
      proposedDepositCents: state.proposedDepositCents,
      proposedAdvanceCents: state.proposedAdvanceCents,
      holdingDepositCents: state.holdingDepositCents,
      isStudentAccommodation: state.isStudentAccommodation
    });
    const rev = calculateRentReviewNotice(state.reviewServedDate);

    // Sync inputs cleanly
    if (document.activeElement !== el('currentRentInput')) {
      el('currentRentInput').value = formatEuroInput(state.currentRentCents);
    }
    if (document.activeElement !== el('monthsInput')) {
      el('monthsInput').value = String(state.monthsSinceLastSet);
    }
    el('reviewServedInput').value = state.reviewServedDate;
    for (const btn of document.querySelectorAll('[data-months]')) {
      btn.setAttribute('aria-pressed', String(Number(btn.dataset.months) === state.monthsSinceLastSet));
    }
    el('under12Warn').hidden = !cap.underTwelveMonths;

    el('infModeCap2').setAttribute('aria-pressed', String(state.inflationMode === 'cap2'));
    el('infModeCustom').setAttribute('aria-pressed', String(state.inflationMode === 'custom'));
    const isCustom = state.inflationMode === 'custom';
    el('customHicpRow').hidden = !isCustom;
    el('proposedOnlyRow').hidden = isCustom;
    if (document.activeElement !== el('hicpInput')) el('hicpInput').value = String(state.customHicpPct);
    const propStr = state.proposedRentCents === null ? '' : formatEuroInput(state.proposedRentCents);
    if (document.activeElement !== el('proposedRentInput')) el('proposedRentInput').value = propStr;
    if (document.activeElement !== el('proposedRentDirect')) el('proposedRentDirect').value = propStr;

    if (document.activeElement !== el('depositInput')) el('depositInput').value = formatEuroInput(state.proposedDepositCents);
    if (document.activeElement !== el('advanceInput')) el('advanceInput').value = formatEuroInput(state.proposedAdvanceCents);
    if (document.activeElement !== el('holdingInput')) el('holdingInput').value = formatEuroInput(state.holdingDepositCents);
    el('studentUpfrontBtn').setAttribute('aria-pressed', String(state.isStudentAccommodation));

    // Hero & Status
    el('heroLabel').textContent = t.rentHeroLabel;
    el('heroOutput').textContent = formatEur(cap.maxNewRentCents);
    el('heroSub').textContent = t.rentHeroSub
      .replace('{pct}', cap.effectivePct.toFixed(2))
      .replace('{inc}', formatEur(cap.maxIncreaseCents))
      .replace('{annual}', formatEur(cap.annualizedIncreaseCents));

    const pill = el('statusPill');
    pill.classList.remove('is-warn', 'is-danger');
    if (cap.proposedRentCents !== null) {
      if (cap.proposedCompliant) {
        pill.textContent = t.pillCompliant;
      } else {
        pill.textContent = t.pillOverCap.replace('{excess}', formatEur(cap.excessRentCents));
        pill.classList.add('is-danger');
      }
    } else if (cap.limitingRule === 'hicp') {
      pill.textContent = t.pillHicp.replace('{pct}', cap.effectivePct.toFixed(2));
      pill.classList.add('is-warn');
    } else {
      pill.textContent = t.pillCap2;
    }

    el('bdLabel1').textContent = t.bdCurrentRent;
    el('bdVal1').textContent = formatEur(cap.currentRentCents);
    el('bdLabel2').textContent = t.bdMaxIncrease;
    el('bdVal2').textContent = formatSignedEur(cap.maxIncreaseCents);
    el('bdLabel3').textContent = t.upfrontMaxDeposit;
    el('bdVal3').textContent = formatEur(up.maxDepositCents);
    el('bdLabel4').textContent = t.upfrontMaxAdvance;
    el('bdVal4').textContent = up.maxAdvanceCents === null ? 'Opt. (Student)' : formatEur(up.maxAdvanceCents);

    // Upfront & 90-day panel
    el('valMaxTotal').textContent = up.maxTotalCents === null ? '1 mo dep + opt.' : formatEur(up.maxTotalCents);
    el('valReviewDate').textContent = rev.earliestEffectiveDate;
    el('reviewSafeNote').textContent = t.reviewSafeNote.replace('{safe}', rev.safeEffectiveDate) +
      (state.isStudentAccommodation ? ' · ' + t.upfrontStudentNote : '');

    const upBadge = el('upfrontBadge');
    upBadge.classList.remove('is-danger', 'is-warn');
    if (up.compliant) {
      upBadge.textContent = t.upfrontCompliant;
    } else {
      const over = Math.max(up.excessTotalCents, up.excessDepositCents + up.excessAdvanceCents);
      upBadge.textContent = t.upfrontExceeds.replace('{excess}', formatEur(over));
      upBadge.classList.add('is-danger');
    }

    el('printMetaBar').textContent = `Inputs: Current rent ${formatEur(cap.currentRentCents)} · ${cap.monthsSinceLastSet} mo · Cap ${cap.effectivePct.toFixed(2)}% · Review served ${rev.servedDate}`;
  } else {
    const notice = calculateTerminationNotice(state);
    el('partyLandlord').setAttribute('aria-pressed', String(notice.party === 'landlord'));
    el('partyTenant').setAttribute('aria-pressed', String(notice.party === 'tenant'));
    el('tenancyStartInput').value = notice.startDate;
    el('noticeServedInput').value = notice.servedDate;
    el('dateOrderWarn').hidden = !notice.duration.invalidOrder;

    const d = notice.duration;
    el('durationReadout').textContent = `${d.years} yr ${d.months} mo ${d.days} d`;
    renderTierChips(notice);

    // Filter exceptions by party
    for (const btn of document.querySelectorAll('[data-ex]')) {
      const ex = btn.dataset.ex;
      const info = NOTICE_EXCEPTIONS[ex];
      btn.hidden = info.party !== 'both' && info.party !== notice.party;
      btn.setAttribute('aria-pressed', String(ex === notice.exceptionMode));
    }

    el('heroLabel').textContent = t.noticeHeroLabel;
    el('heroOutput').textContent = `${notice.noticeDays} days`;
    el('heroSub').textContent = t.noticeHeroSub
      .replace('{minDate}', notice.minTerminationDate)
      .replace('{safeDate}', notice.safeTerminationDate);

    const pill = el('statusPill');
    pill.classList.remove('is-warn', 'is-danger');
    pill.textContent = notice.party === 'landlord' ? t.partyLandlord : t.partyTenant;
    if (notice.exceptionMode !== 'standard') pill.classList.add('is-warn');

    el('bdLabel1').textContent = 'Tenancy length';
    el('bdVal1').textContent = `${d.years}y ${d.months}m`;
    el('bdLabel2').textContent = t.dayOneLabel;
    el('bdVal2').textContent = notice.dayOneDate;
    el('bdLabel3').textContent = 'Earliest end';
    el('bdVal3').textContent = notice.minTerminationDate;
    el('bdLabel4').textContent = 'Safe (+2 days)';
    el('bdVal4').textContent = notice.safeTerminationDate;

    el('noticeRuleBadge').textContent = notice.exceptionMode === 'standard' ? notice.tier.label : `Exception: ${notice.exceptionMode}`;

    const tbody = el('tierTableBody');
    tbody.replaceChildren();
    for (const tier of notice.tiers) {
      const tr = document.createElement('tr');
      if (notice.exceptionMode === 'standard' && tier.id === notice.tier.id) {
        tr.className = 'is-active';
      }
      const tdLabel = document.createElement('td');
      tdLabel.textContent = tier.label;
      const tdDays = document.createElement('td');
      tdDays.textContent = `${tier.days} days`;
      tr.append(tdLabel, tdDays);
      tbody.append(tr);
    }

    el('printMetaBar').textContent = `Inputs: ${notice.party === 'landlord' ? 'Landlord' : 'Tenant'} · Start ${notice.startDate} · Served ${notice.servedDate} (${d.years}y ${d.months}m ${d.days}d)`;
  }
}

// Event wiring
for (const btn of document.querySelectorAll('[data-mode]')) {
  btn.onclick = () => {
    state = normalizeState({ ...state, mode: btn.dataset.mode });
    saveState();
    render();
  };
}

function setCurrentRentCents(cents) {
  const prevRent = state.currentRentCents;
  const clamped = clampCents(cents, 0);
  const next = { ...state, currentRentCents: clamped };
  if (state.proposedDepositCents === prevRent) next.proposedDepositCents = clamped;
  if (state.proposedAdvanceCents === prevRent) next.proposedAdvanceCents = clamped;
  state = normalizeState(next);
  saveState();
  render();
}

el('rentDown').onclick = () => setCurrentRentCents(Math.max(0, state.currentRentCents - 5000));
el('rentUp').onclick = () => setCurrentRentCents(state.currentRentCents + 5000);
el('currentRentInput').oninput = () => {
  const raw = el('currentRentInput').value.trim();
  setCurrentRentCents(raw === '' ? 0 : euroToCents(raw, 0));
};
el('currentRentInput').onblur = () => { el('currentRentInput').value = formatEuroInput(state.currentRentCents); };

for (const btn of document.querySelectorAll('[data-rent-preset]')) {
  btn.onclick = () => setCurrentRentCents(euroToCents(btn.dataset.rentPreset, 185000));
}

el('monthsInput').oninput = () => {
  const raw = el('monthsInput').value.trim();
  if (raw === '') return;
  state = normalizeState({ ...state, monthsSinceLastSet: Number(raw) });
  saveState();
  render();
};
el('monthsInput').onblur = () => { el('monthsInput').value = String(state.monthsSinceLastSet); };

for (const btn of document.querySelectorAll('[data-months]')) {
  btn.onclick = () => {
    state = normalizeState({ ...state, monthsSinceLastSet: Number(btn.dataset.months) });
    saveState();
    render();
  };
}

el('reviewServedInput').onchange = () => {
  state = normalizeState({ ...state, reviewServedDate: el('reviewServedInput').value });
  saveState();
  render();
};

for (const btn of document.querySelectorAll('[data-inf]')) {
  btn.onclick = () => {
    state = normalizeState({ ...state, inflationMode: btn.dataset.inf });
    saveState();
    render();
  };
}

el('hicpInput').oninput = () => {
  const raw = el('hicpInput').value.trim();
  if (raw === '') return;
  state = normalizeState({ ...state, customHicpPct: Number(raw) });
  saveState();
  render();
};

function handleProposedRentInput(inputEl) {
  const raw = inputEl.value.trim();
  const next = raw === '' ? null : euroToCents(raw, 0);
  state = normalizeState({ ...state, proposedRentCents: next });
  saveState();
  render();
}
el('proposedRentInput').oninput = () => handleProposedRentInput(el('proposedRentInput'));
el('proposedRentDirect').oninput = () => handleProposedRentInput(el('proposedRentDirect'));

el('depositInput').oninput = () => {
  const raw = el('depositInput').value.trim();
  state = normalizeState({ ...state, proposedDepositCents: raw === '' ? 0 : euroToCents(raw, 0) });
  saveState();
  render();
};
el('advanceInput').oninput = () => {
  const raw = el('advanceInput').value.trim();
  state = normalizeState({ ...state, proposedAdvanceCents: raw === '' ? 0 : euroToCents(raw, 0) });
  saveState();
  render();
};
el('holdingInput').oninput = () => {
  const raw = el('holdingInput').value.trim();
  state = normalizeState({ ...state, holdingDepositCents: raw === '' ? 0 : euroToCents(raw, 0) });
  saveState();
  render();
};
el('studentUpfrontBtn').onclick = () => {
  state = normalizeState({ ...state, isStudentAccommodation: !state.isStudentAccommodation });
  saveState();
  render();
};

for (const btn of document.querySelectorAll('[data-party]')) {
  btn.onclick = () => {
    state = normalizeState({ ...state, party: btn.dataset.party });
    saveState();
    render();
  };
}

el('tenancyStartInput').onchange = () => {
  state = normalizeState({ ...state, startDate: el('tenancyStartInput').value });
  saveState();
  render();
};
el('noticeServedInput').onchange = () => {
  state = normalizeState({ ...state, servedDate: el('noticeServedInput').value });
  saveState();
  render();
};

for (const btn of document.querySelectorAll('[data-ex]')) {
  btn.onclick = () => {
    state = normalizeState({ ...state, exceptionMode: btn.dataset.ex });
    saveState();
    render();
  };
}

el('copySummary').onclick = async () => {
  const t = messages.en;
  const text = buildSummaryText();
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      showToast(t.copiedToast);
      return;
    }
  } catch {}
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    showToast(ok ? t.copiedToast : t.copyFailedToast);
  } catch {
    showToast(t.copyFailedToast);
  }
};

el('printBtn').onclick = () => {
  window.print();
};

el('sampleBtn').onclick = () => {
  undoSnapshot = { ...state };
  if (state.mode === 'rent') {
    state = normalizeState({
      ...state,
      currentRentCents: 220000,
      monthsSinceLastSet: 24,
      inflationMode: 'custom',
      customHicpPct: 3.1,
      proposedRentCents: 235000
    });
    el('rentAdvanced').open = true;
  } else {
    const servedMs = parseIsoDateUtc(TODAY_ISO);
    state = normalizeState({
      ...state,
      party: 'landlord',
      startDate: formatIsoDateUtc(addUtcMonthsClamped(servedMs, -30)),
      servedDate: TODAY_ISO,
      exceptionMode: 'standard'
    });
  }
  saveState();
  render();
  showToast(messages.en.sampleToast, { durationMs: 3600, canUndo: true });
};

el('resetBtn').onclick = () => {
  undoSnapshot = { ...state };
  state = normalizeState(DEFAULT_STATE);
  saveState();
  render();
  showToast(messages.en.resetToast, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!undoSnapshot) return;
  state = normalizeState(undoSnapshot);
  undoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

el('help').onclick = () => dialog.showModal();

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const t = messages.en;
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(summary);
        showToast(t.shareCopied);
        return;
      }
    } catch {}
    showToast(t.shareFailed);
  };
}

document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

initStaticLabels();
render();
