import { test } from 'node:test';
import assert from 'node:assert/strict';
import fixtures from '../src/lib/benchmark-data.json';
import {
  celsiusToFahrenheit,
  computeRt,
  computeStepMetrics,
  fahrenheitToCelsius,
  feetToMeters,
  getCumulativeVolumeForStep,
  inchesToMm,
  INITIAL_SEED_RECORDS,
  metersToFeet,
  mmToInches,
  recalculateAndFlagMinimum,
} from '../src/lib/geotech';
import { resolveFirmBranding } from '../src/lib/branding';
import { validationBenchmarks } from '../src/lib/benchmarks';
import { signLicense, verifyLicense, licenseStatus, type LicensePayload } from '../src/lib/licensing';
import { DICTIONARY } from '../src/lib/i18n';

for (const fixture of fixtures) {
  test(`Workbook parity: ${fixture.provenance.workbook} / ${fixture.testCode}`, () => {
    const rt = computeRt(fixture.waterTempC);
    assert.ok(Math.abs(rt - fixture.expectedRt) < 1e-12);
    for (const [rows, expected] of [[fixture.unsaturated, fixture.expectedMinUnsaturatedMmh], [fixture.saturated, fixture.expectedMinSaturatedMmh]] as const) {
      const steps = rows.map((r, i) => computeStepMetrics(i+1, r.volumeLiters, r.cumulativeTimeSec, i ? rows[i-1].cumulativeTimeSec : 0, fixture.tubeRadiusM, rt));
      steps.forEach((s, i) => assert.ok(Math.abs(s.percolationMs - rows[i].expectedPercolationMs) < 1e-12));
      const result = recalculateAndFlagMinimum(steps, fixture.tubeRadiusM, rt);
      assert.ok(Math.abs(result.minMmh! - expected) < 1e-6);
      assert.ok(result.updatedSteps.some(s => s.isMinimum));
    }
  });
}
test('Fixtures preserve nine unique tests and absent metadata', () => {
  const records = validationBenchmarks();
  assert.equal(records.length, 9); assert.equal(new Set(records.map(r=>r.id)).size, 9);
  for (const r of records) { assert.equal(r.soilBottomDepthM, null); assert.equal(r.gpsLat, ''); }
});
test('Recalculation changes both geometry and temperature, empty run has no minimum', () => {
  const r = validationBenchmarks()[0];
  const changed = recalculateAndFlagMinimum(r.unsaturatedSteps, .2, computeRt(24));
  assert.notEqual(changed.minMmh, r.minUnsaturatedMmh);
  assert.deepEqual(recalculateAndFlagMinimum([], .2, 1), {updatedSteps: [], minMmh: null});
});
test('Signature rejects altered payload, wrong key, suffix-only device, and invalid dates', async () => {
  const pair = await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);
  const privateKey = await crypto.subtle.exportKey('jwk',pair.privateKey);
  const publicKey = await crypto.subtle.exportKey('jwk',pair.publicKey);
  const p: LicensePayload = {version:1,deviceId:'AND-7491-BC20',firmName:'La Boscarina',licenseType:'ANNUAL',expiryDate:'2026-11-30'};
  const token = await signLicense(p,privateKey);
  assert.deepEqual(await verifyLicense(token,p.deviceId,publicKey),p);
  await assert.rejects(verifyLicense(token,'AND-0000-BC20',publicKey));
  await assert.rejects(verifyLicense(token.replace('BMC-SHUIDI-', 'BMC-SHUIDI-A'),p.deviceId,publicKey));
  await assert.rejects(verifyLicense('BMC-SHUIDI-fake',p.deviceId,publicKey));
  const other = await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);
  await assert.rejects(verifyLicense(token,p.deviceId,await crypto.subtle.exportKey('jwk',other.publicKey)));
  await assert.rejects(signLicense({...p,expiryDate:'2026-02-30'},privateKey));
  assert.equal(licenseStatus(p,Date.parse('2026-11-30T23:59:59Z')),'ACTIVE');
  assert.equal(licenseStatus(p,Date.parse('2026-12-01T00:00:00Z')),'EXPIRED');
  assert.equal(licenseStatus({...p,licenseType:'PERPETUAL',expiryDate:null},Date.parse('2100-01-01')),'ACTIVE');
});
test('Language dictionaries have identical non-empty keys', () => {
  assert.deepEqual(Object.keys(DICTIONARY.EN).sort(), Object.keys(DICTIONARY.IT).sort());
  assert.ok(Object.values(DICTIONARY.IT).every(Boolean));
  assert.ok(!DICTIONARY.EN['Standard BHC tube is 295 mm (radius 0.1475 m).'].includes('BHC'));
});

test('Cumulative volume supports 0.05 L increments, custom step volumes, and firm branding', () => {
  assert.equal(getCumulativeVolumeForStep({ volumePerStepL: 0.05 }, 3), 0.15);
  assert.equal(getCumulativeVolumeForStep({ volumePerStepL: 1, stepIncrementsL: [0.5, 0.75, 1.25] }, 3), 2.5);
  const custom = resolveFirmBranding({ firmName: 'Studio Geologico Subalpino', customLogoDataUrl: 'data:image/png;base64,AAA' });
  assert.equal(custom.isBmc, false);
  assert.equal(custom.badgeText, 'SGS');
  assert.equal(custom.logoSrc, 'data:image/png;base64,AAA');
});

test('Temperature and length unit conversions and anonymized seed archive', () => {
  assert.equal(celsiusToFahrenheit(20), 68);
  assert.equal(fahrenheitToCelsius(68), 20);
  assert.equal(mmToInches(254), 10);
  assert.equal(inchesToMm(10), 254);
  assert.equal(metersToFeet(3.048), 10);
  assert.equal(feetToMeters(10), 3.048);
  assert.equal(INITIAL_SEED_RECORDS.length, 2);
  assert.equal(INITIAL_SEED_RECORDS[0].status, 'COMPLETED');
  assert.equal(INITIAL_SEED_RECORDS[1].status, 'DRAFT');
  assert.ok(!INITIAL_SEED_RECORDS.some((r) => /MIPA|DEVERO|SPALLETTI/i.test(r.clientName)));
  assert.equal(DICTIONARY.IT.woahButton, 'REGISTRA DATO');
});
