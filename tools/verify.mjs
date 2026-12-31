import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createCalculatorEngine } from '../../webapp-kit/tools/calculator-kit/runtime/engine.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

const calc = require(path.join(root, 'calc.js'));
const shell = require(path.join(root, 'calc-shell.js'));
const descriptor = require(path.join(root, 'calc-descriptor.js'));
const descriptorJson = JSON.parse(read('tools/calculator-kit/descriptor.json'));
const oracles = JSON.parse(read('tools/oracles/index.json'));
const { messages } = require(path.join(root, 'locales.js'));

const BASE_DEFAULTS = Object.fromEntries(descriptor.inputs.map(f => [f.id, String(f.default)]));

test('R219 test scope is versioned, linked and confirmed', () => {
  const profile = JSON.parse(read('tools/test-profile.json'));
  assert.equal(profile.status, 'confirmed');
  assert.equal(profile.checkedVersion, 'v002');
  assert.ok(Array.isArray(profile.tasks) && profile.tasks.length >= 1);
  assert.match(read('docs/HANDOFF.md'), /test-profile\.json/);
  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));
});

test('HTML invariants, zero inline styles, mobile first-screen 3 metrics, manual copy box, and SHA-256 CSP offline bundle', () => {
  const html = read('index.html');
  assert.match(html, /<html\b[^>]*\blang="en"[^>]*\bdata-region="IE"/);
  assert.doesNotMatch(html, /\sstyle="/);
  assert.match(html, /<dialog\b[^>]*\bid="aboutDialog"[^>]*\baria-labelledby="aboutTitle"/);
  assert.match(html, /id="msNewRentVal"/);
  assert.match(html, /id="msIncreaseVal"/);
  assert.match(html, /id="msUpfrontVal"/);
  assert.match(html, /id="manualCopyBox"/);
  const offline = read('offline.html');
  assert.match(offline, /Content-Security-Policy/);
  assert.match(offline, /sha256-/);
  assert.doesNotMatch(offline, /unsafe-inline/i);
  assert.deepStrictEqual(descriptor, descriptorJson);
});

test('Bilingual en + zh-TW dictionary completeness (including update & recovery keys) and post-March 2026 terminology', () => {
  const enKeys = Object.keys(messages.en).sort();
  const zhKeys = Object.keys(messages['zh-TW']).sort();
  assert.deepStrictEqual(zhKeys, enKeys);
  const html = read('index.html');
  for (const [, field] of html.matchAll(/data-text="([^"]+)"/g)) {
    assert.ok(messages.en[field], `Missing en.${field}`);
    assert.ok(messages['zh-TW'][field], `Missing zh-TW.${field}`);
  }
  for (const k of ['checking', 'latest', 'updated', 'updateFailed', 'conflictNotice', 'corruptNotice', 'clearFailedNotice', 'clearCorruptOnly', 'manualCopyLabel']) {
    assert.ok(messages.en[k] && messages['zh-TW'][k], `missing key ${k}`);
  }
  // Ensure pre-March 2026 RPZ / 2025-2026 terminology is removed from active UI copy
  assert.doesNotMatch(messages.en.lawBadge, /RPZ|2025/i);
  assert.doesNotMatch(messages.en.appSub, /RPZ|HICP/i);
});

test('T1-URGENT statutory regression guards: post-March 2026 nationwide CPI/2% cap & HALF_UP rounding', () => {
  // Lower CPI (1.50%) must directly limit the cap without needing a separate inflationMode toggle
  const lowCpi = calc.computeIeRtbRent({ ...BASE_DEFAULTS, currentMonthlyRentEur: '2000.00', cpiInflationPct: '1.50' }, { evaluationDate: '2026-06-01' });
  assert.equal(lowCpi.ok, true);
  assert.equal(lowCpi.allowedPctBps, 150);
  assert.equal(lowCpi.isCpiLimiting, true);
  assert.equal(lowCpi.maxIncreaseEur, 3000);
  assert.equal(lowCpi.maxNewMonthlyRentEur, 203000);

  // HALF_UP rounding: 1850.25 * 2% = 37.005 -> must round to 37.01 (3701 cents), NOT Math.floor 37.00
  const halfUp = calc.computeIeRtbRent({ ...BASE_DEFAULTS, currentMonthlyRentEur: '1850.25', cpiInflationPct: '2.00' }, { evaluationDate: '2026-06-01' });
  assert.equal(halfUp.ok, true);
  assert.equal(halfUp.maxIncreaseEur, 3701);
  assert.equal(halfUp.maxNewMonthlyRentEur, 188726);

  // Pre-March 1, 2026 date must be rejected by active 2026-03-01..2026-12-31 window
  const preMarch = calc.computeIeRtbRent(BASE_DEFAULTS, { evaluationDate: '2026-02-28' });
  assert.equal(preMarch.ok, false);
});

test('All 34 independent-hand-calculation Oracles match BOTH computeIeRtbRent AND native descriptor engine', () => {
  const engine = createCalculatorEngine(descriptor);
  assert.ok(oracles.cases.length >= 34);
  for (const c of oracles.cases) {
    assert.equal(c.origin, 'independent-hand-calculation');
    const opt = { evaluationDate: c.evaluationDate };
    const a = calc.computeIeRtbRent(c.input, opt);
    assert.equal(a.ok, true, `calc.js failed on ${c.id}: ${a.reason}`);
    const bRes = engine.evaluate(c.input, opt);
    assert.ok(bRes && bRes.snapshot && bRes.snapshot.outputs, `descriptor engine failed on ${c.id}`);
    const b = bRes.snapshot.outputs;
    for (const [k, exp] of Object.entries(c.expected)) {
      if (typeof exp === 'number') {
        assert.strictEqual(typeof a[k], 'number', `calc.js type mismatch ${c.id}.${k} (got ${typeof a[k]})`);
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(Number(b[k]), exp, `descriptor mismatch ${c.id}.${k}`);
      } else {
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(b[k], exp, `descriptor mismatch ${c.id}.${k}`);
      }
    }
  }
});

test('Dual-layer input validation rejects malformed dates, out-of-window dates, grouped/3-decimal EUR, under-12 months, and invalid enums', () => {
  const engine = createCalculatorEngine(descriptor);

  const badCases = [
    [{ ...BASE_DEFAULTS, currentMonthlyRentEur: '0.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, currentMonthlyRentEur: '-100.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, currentMonthlyRentEur: '100000.01' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, currentMonthlyRentEur: '2,000.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, currentMonthlyRentEur: '2000.123' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, cpiInflationPct: '-0.10' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, cpiInflationPct: '100.01' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, cpiInflationPct: '1.555' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, monthsSinceLastSet: '11' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, monthsSinceLastSet: '121' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, monthsSinceLastSet: '12.5' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, proposedNewRentEur: '-1.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, proposedNewRentEur: '100000.01' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, tenancyType: 'commercial' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS }, '2026-02-28'],
    [{ ...BASE_DEFAULTS }, '2026-02-30'],
    [{ ...BASE_DEFAULTS }, '2027-01-01']
  ];

  for (const [inp, dt] of badCases) {
    assert.equal(calc.computeIeRtbRent(inp, { evaluationDate: dt }).ok, false, `calc.js should reject ${JSON.stringify(inp)} @ ${dt}`);
    assert.equal(engine.evaluate(inp, { evaluationDate: dt }).actionsAllowed, false, `native engine should reject ${JSON.stringify(inp)} @ ${dt}`);
  }
});

test('Shell CSV formula-injection guard, clean share URL, and V2 storage opt-in/clear invariants', () => {
  assert.equal(shell.escapeCsvCell('=1+1'), `"'=1+1"`);
  assert.equal(shell.escapeCsvCell('+SUM(A1)'), `"'+SUM(A1)"`);
  assert.equal(shell.getCleanShareUrl('ie-rtb-rent', { protocol: 'file:', origin: 'null', pathname: '/x' }), 'https://peterkuo.github.io/ie-rtb-rent/');
  assert.equal(shell.getCleanShareUrl('ie-rtb-rent', { protocol: 'https:', origin: 'https://example.test', pathname: '/ie-rtb-rent/' }), 'https://example.test/ie-rtb-rent/');
  assert.equal(calc.isValidStateV2(null), false);
  assert.equal(calc.isValidStateV2({ ...BASE_DEFAULTS, tenancyType: 'invalid' }), false);
  assert.equal(calc.isValidStateV2(BASE_DEFAULTS), true);
  assert.equal(Object.keys(calc.PRESETS).length, 4);
  for (const [k, p] of Object.entries(calc.PRESETS)) {
    assert.equal(calc.computeIeRtbRent(p).ok, true, `Preset ${k} must evaluate cleanly`);
  }
});
