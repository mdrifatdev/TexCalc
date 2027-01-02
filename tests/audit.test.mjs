// Regression suite for TexCalc's formula library, calculator registry,
// validation and offline/PWA metadata. Run with `npm test` (node --test).
//
// Expected values in the first two sections are pinned from the Flutter
// v1.0.33 formulas_test.dart / costing_test.dart and the bug_hunt probes,
// so a change that drifts from the original app fails here.

import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import * as F from '../src/core/formulas.js';
import * as C from '../src/core/calculators.js';
import * as A from '../src/core/aql.js';
import * as CO from '../src/core/costing.js';
import * as V from '../src/core/validation.js';
import * as FB from '../src/utils/feedback.js';
import * as KB from '../src/core/kbTerms.js';
import sitemap, { SITE_URL } from '../app/sitemap.js';
import robots from '../app/robots.js';
import { socialMetadata } from '../src/utils/seo.js';

const {
  SpinningFormulas: S, WeavingFormulas: W, KnittingFormulas: K, DyeingFormulas: D,
  GarmentsFormulas: G, TtqcFormulas: T, IeFormulas: IE, UnitConverters: U,
} = F;

function ok(cond, msg = '') {
  assert.ok(cond, msg);
}
function close(actual, expected, eps = 0.01, msg = '') {
  assert.ok(
    typeof actual === 'number' && Number.isFinite(actual) && Math.abs(actual - expected) <= eps,
    `${msg} got ${actual}, want ${expected}±${eps}`,
  );
}
function eq(actual, expected, msg = '') {
  assert.deepStrictEqual(actual, expected, msg);
}

function compute(id, raw) {
  const def = C.findCalculator(id);
  assert.ok(def, `unknown calculator ${id}`);
  return C.tryCompute(def, { ...C.defaultRawInputs(def), ...raw });
}

test('Flutter-pinned formula values', () => {
  close(S.neToTex(30), 19.6833, 0.001, 'neToTex');
  close(S.neToDenier(30), 177.1667, 0.001, 'neToDenier');
  close(S.neToNm(30), 50.79, 0.001, 'neToNm');
  close(S.texToNe(S.neToTex(30)), 30, 0.001, 'texToNe roundtrip');
  eq(Object.keys(S.convertCount(30, 'Ne')).sort().join(','), 'Denier,Ne,Nm,Tex');
  close(S.tpi(4.5, 30), 24.65, 0.01, 'tpi');
  close(S.twistFactor(24.65, 30), 4.5, 0.01, 'twistFactor');
  close(S.yarnRkm(120, 30), 23.05, 0.01, 'yarnRkm');
  eq(S.csp(30, 120), 3600);
  close(W.gsm(100, 30, 80, 30, 1.05), 146.48, 0.01, 'gsm woven');
  close(W.coverFactor(100, 30, 80, 30), 32.86, 0.01, 'coverFactor');
  close(K.gsm(22, 28, 0.28, 20), 53.47, 0.01, 'kn gsm');
  const sj = K.singleJerseyProduction(30, 24, 25, 2.8, 30, 85, 90, 12);
  eq(sj.needles, 2262);
  ok(sj.kgShift > 0);
  close(sj.kgHr, sj.kgShift / 12, 0.001, 'sj kgHr');
  eq(D.liquorRatio(1000, 100), 10);
  eq(D.saltDosage(1000, 1.5), 80000);
  eq(D.dyeQuantityKg(2, 100), 2);
  close(G.fabricConsumption(70, 55, 5, 5, 180), 0.081, 0.0001, 'fabricConsumption');
  close(G.dailyTarget(30, 8, 12, 70), 840, 0.01, 'dailyTarget');
  const aql = A.getAqlResult(1000, '2.5', 'G2');
  eq(aql?.sample, 80);
  eq(aql?.accept, 5);
  eq(aql?.reject, 6);
  eq(aql?.range, '501 – 1200');
  eq(A.getAqlResult(1, '2.5', 'G2'), null);
  eq(T.gradeFromPoints(14), 'A (Pass)');
  eq(T.gradeFromPoints(30), 'B (Accept)');
  eq(T.gradeFromPoints(50), 'C (Reject)');
  close(S.hankToKg(10, 30), 0.1512, 0.0001, 'hankToKg');
  close(S.rovingHank(500, 1000), 1.08, 0.01, 'rovingHank');
  const rf = S.ringFrameProduction(18000, 4.5, 30, 95, 8);
  close(rf.kgShift, 0.166, 0.001, 'rf kgShift');
  close(rf.hanksShift, 11.01, 0.01, 'rf hanksShift');
  close(S.yarnDiameterMm(30), 0.166, 0.001, 'yarnDiameterMm');
  close(S.neFromDiameterMm(0.166), 29.85, 0.01, 'neFromDiameterMm');
  close(S.bobbinWeightG(1000, 30), 18.0, 0.01, 'bobbinWeightG');
  close(W.warpWeightKg(100, 60, 100, 30), 10.8, 0.01, 'warpWeightKg');
  close(W.weftWeightKg(80, 60, 100, 30), 8.64, 0.01, 'weftWeightKg');
  close(W.productionMeterDay(200, 24, 90, 80), 82.30, 0.01, 'productionMeterDay');
  eq(W.epiFromReed(50, 2), 100);
  eq(W.reedWidth(60, 5), 63);
  close(W.rollLengthM(100, 180, 1.5), 370.37, 0.01, 'rollLengthM');
  close(W.ozPerSqYard(180), 5.31, 0.01, 'ozPerSqYard');
  close(K.loopDensity(22, 28), 95.48, 0.01, 'loopDensity');
  close(K.tightnessFactor(20, 0.28), 1.6, 0.01, 'tightnessFactor');
  close(K.yarnPerSqM(22, 28, 0.28), 2673, 1, 'yarnPerSqM');
  close(K.productionKgShift(25, 72, 2262, 0.28, 20, 12, 85), 139.54, 0.01, 'productionKgShift');
  close(K.yarnTexFromGsm(180, 22, 28, 0.28), 67.33, 0.01, 'yarnTexFromGsm');
  close(K.yarnNeFromGsm(180, 22, 28, 0.28), 8.77, 0.01, 'yarnNeFromGsm');
  close(K.yardsPerHour(25, 72, 28), 107.14, 0.01, 'yardsPerHour');
  close(K.poundsPerHour(25, 72, 2262, 0.11, 30), 29.62, 0.01, 'poundsPerHour');
  close(K.fabricWidthInch(2262, 22), 102.82, 0.01, 'fabricWidthInch');
  close(K.stitchLengthMmFromCourse(6.33, 2262), 2.8, 0.01, 'stitchLengthMmFromCourse');
  close(K.courseLengthM(2.8, 2262), 6.33, 0.01, 'courseLengthM');
  eq(D.chemDosing(2, 100), 2000);
  close(D.winchVolume(2, 1), 1570.8, 0.1, 'winchVolume');
  eq(D.dilution(10, 5, 1), 50);
  eq(D.owfPercent(2000, 100), 2);
  close(D.fixationPct(95, 5), 94.74, 0.01, 'fixationPct');
  close(G.lineEfficiency(12, 30, 480, 900), 75, 0.01, 'lineEfficiency');
  eq(G.targetOutput(30, 480, 70, 12), 840);
  eq(G.cmCalculation(12, 0.5), 6);
  close(G.cm(100, 30, 20, 10), 165, 0.01, 'cm');
  eq(G.netProfit(200, 150), 25);
  eq(G.labourCostPerPiece(500, 100), 5);
  eq(G.lineCapacity(70, 30, 8, 12), 840);
  eq(G.wip(1000, 900), 100);
  close(G.attendancePct(28, 30), 93.33, 0.01, 'attendancePct');
  close(T.fabric4pointPer100m(28, 200, 60), 10.05, 0.01, 'fabric4pointPer100m');
  close(T.defectRate(15, 1000), 1.5, 0.001, 'defectRate');
  close(T.dhu(15, 1000), 1.5, 0.001, 'dhu');
  close(T.weightedDhu(2, 8, 20, 1000), 3.8, 0.01, 'weightedDhu');
  close(T.passRate(985, 1000), 98.5, 0.001, 'passRate');
  eq(T.dpmo(25, 10000), 2500);
  close(T.firstPassYield(T.dpmo(25, 10000)), 99.75, 0.01, 'firstPassYield');
  close(T.cpk(4), 1.333, 0.01, 'cpk');
  eq(T.auditScore(3, 50), 94);
  eq(S.draft(1, 8), 8);
  eq(S.blendRatioPct(60, 100), 60);
  eq(S.wastePct(100, 92), 8);
  eq(S.yarnRealisationPct(92, 100), 92);
  eq(D.recipeScaling(500, 100, 250), 1250);
  eq(D.sodaAshG(2, 100), 2000);
  close(U.metersToYards(100), 109.361, 0.001, 'metersToYards');
  close(U.yardsToMeters(100), 91.44, 0.001, 'yardsToMeters');
  close(U.cmToInch(2.54), 1, 0.001, 'cmToInch');
  close(U.inchToCm(1), 2.54, 0.001, 'inchToCm');
  close(U.kgToLb(1), 2.20462, 0.00001, 'kgToLb');
  close(U.lbToKg(1), 0.4536, 0.0001, 'lbToKg');
  eq(U.celsiusToFahrenheit(100), 212);
  close(U.fahrenheitToCelsius(212), 100, 0.001, 'fahrenheitToCelsius');
});

test('added and extended formula helpers', () => {
  close(S.travelerSpeedMs(18000, 42), 39.58, 0.01, 'travelerSpeedMs');
  close(S.travelerSpeedMMin(18000, 42), 2375.04, 0.01, 'travelerSpeedMMin');
  close(S.maxSpindleRpm(42, 40), 18189, 1, 'maxSpindleRpm 40');
  close(S.travelerSpeedMs(18000, 34), 32.04, 0.01, 'travelerSpeedMs 34');
  close(S.cottonCostInYarn(200, 8), 217.39, 0.01, 'cottonCostInYarn');
  close(S.yarnCostPerKg(200, 8, 40, 10), 267.39, 0.01, 'yarnCostPerKg');
  eq(S.yarnCostPerKg(200, 0, 40, 10), 250);
  eq(G.threadNetPerGarmentM(5, 2.5, 12), 12.5);
  close(G.threadPerGarmentM(5, 2.5, 12, 15), 14.375, 0.001, 'threadPerGarmentM');
  close(G.threadWeightG(14375, 30), 431.25, 0.01, 'threadWeightG');
  eq(G.conesRequired(14375, 5000), 3);
  eq(G.threadNetPerGarmentM(2.5, 2.5, 12), 6.25);
  close(G.threadPerGarmentM(2.5, 2.5, 12, 15), 7.1875, 0.0001, 'threadPer 2.5');
  close(G.threadWeightG(7187.5, 30), 215.63, 0.01, 'threadWeightG 7187.5');
  eq(G.conesRequired(7187.5, 5000), 2);
  close(G.threadPerGarmentM(5, 14, 12, 15), 80.5, 0.01, 'overlock');
  eq(G.fabricCostBasePerKg(250, 40, 60, 20), 370);
  close(G.fabricCostPerKg(250, 40, 60, 20, 10, 10), 447.7, 0.01, 'fabricCostPerKg');
  close(G.fabricCostPerMeter(447.7, 180, 1.5), 120.88, 0.01, 'fabricCostPerMeter');
  eq(D.dyeQuantityKg(2, 100), 2);
  eq(D.dyeCostTotal(100, 2, 800), 1600);
  eq(D.chemQtyKg(60, 10, 100), 60);
  eq(D.chemCostTotal(60, 10, 100, 50), 3000);
  eq(D.dyeCostTotal(1, 2, 800), 16);
  eq(D.chemCostTotal(60, 10, 1, 50), 30);
  eq(S.sampleTex(100, 2), 20);
  const sc = S.sampleCount(100, 2);
  eq(sc.Tex, 20);
  close(sc.Ne, 29.53, 0.01, 'sample Ne');
  eq(sc.Denier, 180);
  eq(sc.Nm, 50);
  eq(S.sampleTex(50, 5), 100);
  close(S.sampleCount(50, 5).Ne, 5.91, 0.01, 'sampleCount Ne 2');
  eq(T.sampleGsm(1.8, 100), 180);
  eq(T.sampleGsm(9, 500), 180);
  eq(S.doublingResultantNe(30, 30), 15);
  close(S.neToTex(15), 39.37, 0.01, 'doublingTex');
  eq(S.doublingSharePct(30, 30), 50);
  close(S.doublingResultantNe(24, 36), 14.4, 0.01, 'doublingNe 24+36');
  close(S.doublingSharePct(24, 36), 60, 0.01, 'doublingShare 24+36');
  eq(S.doublingResultantTex(40, 76), 116);
  eq(W.jacquardTotalEnds(40, 150), 6000);
  eq(W.jacquardEndsPerRepeat(6000, 4), 1500);
  eq(W.jacquardRepeatWidthCm(1500, 40), 37.5);
  close(W.jacquardHookUtilisationPct(6000, 6144), 97.66, 0.01, 'jacquardHookUtil');
  eq(W.jacquardSpareHooks(6144, 6000), 144);
  close(W.jacquardMaxRepeatHeightCm(20000, 30), 666.67, 0.01, 'jacquardMaxRepeatHeight');
  eq(W.jacquardRepeatWidthCm(2400, 40), 60);
  eq(W.harnessRepeatWidthLoomCm(400, 40), 10);
  eq(W.harnessFinishedRepeatWidthCm(10, 10), 9);
  eq(W.harnessRepeatsAcross(150, 10), 15);
  close(W.coverFactor(100, 30, 80, 30), 32.86, 0.01, 'cfA');
  close(W.coverFactor(120, 40, 90, 40), 33.20, 0.01, 'cfB');
  eq(IE.fuelTotalUsed(10, 8), 80);
  eq(IE.fuelTotalCost(80, 100), 8000);
  close(IE.fuelCo2Kg(80, 2.68), 214.4, 0.01, 'fuelCo2Kg');
  close(IE.fuelCo2Kg(10, 2.68), 26.8, 0.01, 'fuelCo2Kg/hr');
  close(IE.fuelCo2Kg(80, 2.04), 163.2, 0.01, 'fuelCo2Kg gas');
});

test('bug-hunt probes through calculator compute', () => {
  let res = compute('tt-defect', { defective: '15', total: '1000', critical: '2', major: '8', minor: '20' });
  eq(res?.[1]?.value, '3', 'tt-defect DHU = weighted 3');
  res = compute('dy-liquor', { water: '1000', fabric: '100', shade: '1.5' });
  ok(res && res[1].value !== '1000', JSON.stringify(res));
  res = compute('dy-liquor', { water: '500', fabric: '100', shade: '1.5' });
  ok(res && res[1].value !== '500', JSON.stringify(res));
  const base = { chem: '500', oldBatch: '100', newBatch: '250', fabric: '100' };
  const light = compute('dy-recipe', { ...base, owf: '2' });
  const dark = compute('dy-recipe', { ...base, owf: '4' });
  eq(light?.[2]?.value, dark?.[2]?.value, 'dy-recipe soda independent of OWF');
  res = compute('wv-efficiency', { actual: '110', target: '100', ppm: '200', hours: '24', ppi: '80', rpm: '220' });
  ok(res && Number(res[2].value) <= 220, JSON.stringify(res));
  res = compute('wv-gsm', { epi: '-100' });
  eq(res, null, 'negative input rejected');
  res = compute('dy-deltae', { a1: '-10', b1: '-20', a2: '5', b2: '-3' });
  close(Number(res?.[3]?.value), Math.sqrt(4 + 225 + 289), 0.01, 'dy-deltae signed Lab');
  res = compute('sp-moisture', { observed: '100', actualRegain: '7', standardRegain: '8.5' });
  close(Number(res?.[0]?.value), 100 * 108.5 / 107, 0.01, 'sp-moisture conditioned');
  res = compute('sp-imperfection', { thin: '40', thick: '120', neps: '180' });
  eq(res?.[0]?.value, '340', 'sp-imperfection IPI');
  res = compute('ie-motor', { power: '75', hours: '16', load: '80', tariff: '12' });
  eq(res?.[0]?.value, '960', 'ie-motor units/day');
});

test('all 71 calculators have valid defaults and reject bad inputs', () => {
  const all = C.default;
  eq(all.length, 71);
  eq(new Set(all.map((x) => x.id)).size, all.length);
  const special = new Set(['count', 'aql', 'unit', 'smv-ops']);
  const signed = new Set(['l1', 'a1', 'b1', 'l2', 'a2', 'b2']);

  for (const def of all) {
    ok(!!def.titleBn && !!def.titleEn && !!def.formulaBn && !!def.formulaEn, `title/formula ${def.id}`);
    if (def.special) {
      ok(special.has(def.special), `special known ${def.id}`);
      continue;
    }
    ok(Array.isArray(def.inputs) && def.inputs.length > 0, `has inputs ${def.id}`);
    const rows = C.tryCompute(def);
    ok(Array.isArray(rows) && rows.length > 0, `default compute ${def.id}`);
    for (const row of rows) {
      ok(
        typeof row.value === 'string' && row.value !== '—' && row.value !== '' &&
          !row.value.includes('Infinity') && !row.value.includes('NaN'),
        `${def.id}/${row.en}: ${JSON.stringify(row)}`,
      );
      ok(!!row.bn && !!row.en, `result labels ${def.id}`);
    }
    for (const inp of def.inputs) {
      if (!signed.has(inp.key)) {
        const neg = C.tryCompute(def, { ...C.defaultRawInputs(def), [inp.key]: '-5' });
        eq(neg, null, `negative accepted ${def.id}.${inp.key}`);
      }
      const empty = C.tryCompute(def, { ...C.defaultRawInputs(def), [inp.key]: '' });
      eq(empty, null, `empty accepted ${def.id}.${inp.key}`);
      const zero = C.tryCompute(def, { ...C.defaultRawInputs(def), [inp.key]: '0' });
      if (zero) {
        const bad = zero.filter((x) => x.value.includes('Infinity') || x.value.includes('NaN'));
        eq(bad, [], `zero gives literal NaN/Inf ${def.id}.${inp.key}`);
      }
    }
  }
});

test('validation, costing and feedback helpers', () => {
  eq(V.validateField('-5', V.FieldKind.positiveNumber), 'negative');
  eq(V.validateField('0', V.FieldKind.positiveNumber), 'zero');
  eq(V.validateField('-5', V.FieldKind.signedNumber), null);
  eq(V.parseNonNegativeInt('abc'), null);
  eq(V.parseNonNegativeInt('-3'), null);
  eq(V.parseNonNegativeInt('0'), 0);

  const op = { name: 'Side seam', observedMin: 0.50, ratingPct: 80, allowancePct: 15 };
  close(CO.basicMinOf(op), 0.40, 1e-9, 'costing basicMinOf');
  close(CO.smvMinOf(op), 0.46, 1e-9, 'costing smvMinOf');
  const op2 = { name: 'Hem', observedMin: 0.60, ratingPct: 90, allowancePct: 10 };
  close(CO.garmentSmv([op, op2]), 1.054, 1e-9, 'garmentSmv');
  eq(CO.bottleneckOperation([op, op2])?.name, 'Hem');
  close(
    CO.cmPerPiece({ smvMin: 12, costPerMinute: 150 / (26 * 480), efficiencyPct: 65, overheadPct: 10 }),
    0.24408, 1e-5, 'cmPerPiece',
  );
  const fob = CO.fobInput({ fabricCost: 200, trimsCost: 30, cmCost: 22, washingCost: 15, testingCost: 5, overheadCost: 10, profitPct: 10, commissionPct: 5 });
  close(fob.totalCost, 282, 1e-9, 'fob total');
  close(fob.fobPerPiece, 325.71, 0.01, 'fob piece');
  close(CO.fobPerDozen(fob.fobPerPiece), 3908.52, 0.01, 'fob dozen');
  const fc = CO.fabricConsumption({ bodyLengthCm: 70, sleeveLengthCm: 20, chestWidthCm: 104, fabricWidthCm: 150, gsm: 180, pricePerKg: 5.2, wastagePct: 10 });
  close(fc.consumptionM, 0.6864, 1e-9, 'tshirt consumption');
  close(fc.weightKg, 0.185328, 1e-9, 'tshirt weight');
  close(fc.cost, 0.9637056, 1e-9, 'tshirt cost');
  const fc0 = CO.fabricConsumption({ bodyLengthCm: 70, sleeveLengthCm: 20, chestWidthCm: 104, fabricWidthCm: 150, gsm: 180, pricePerKg: 5.2, wastagePct: 0 });
  close(fc0.consumptionM, 0.624, 1e-9, 'tshirt consumption net');
  close(fc0.weightKg, 0.16848, 1e-9, 'tshirt weight net');
  assert.throws(() => CO.fabricConsumption({ bodyLengthCm: 0, sleeveLengthCm: 20, chestWidthCm: 104, fabricWidthCm: 150, gsm: 180, pricePerKg: 5.2, wastagePct: 10 }));
  assert.throws(() => CO.fobInput({ fabricCost: -1 }));
  assert.throws(() => CO.smvMinOf({ observedMin: 1, ratingPct: 100, allowancePct: -1 }));

  const subjectOf = (href) => decodeURIComponent(href.split('subject=')[1].split('&')[0]);
  ok(subjectOf(FB.feedbackHref({ calculatorName: 'GSM & Cover Factor' })).includes('Formula wrong'));
  eq(subjectOf(FB.feedbackHref()), 'TexCalc Feedback');
  const enT = (k) => ({
    feedbackSubject: 'TexCalc Feedback',
    feedbackSubjectReport: 'TexCalc: Formula wrong — {name}',
    feedbackNoMail: 'Could not open the mail app — write to mdrifatdevs@gmail.com',
  }[k] ?? k);
  const bnT = (k) => ({
    feedbackSubject: 'TexCalc ফিডব্যাক',
    feedbackSubjectReport: 'TexCalc: ভুল রিপোর্ট — {name}',
  }[k] ?? k);
  ok(subjectOf(FB.feedbackHref({ calculatorName: 'X', t: enT })).includes('Formula wrong'));
  ok(subjectOf(FB.feedbackHref({ calculatorName: 'X', t: bnT })).includes('ভুল রিপোর্ট'));
});

test('registry wiring, search, related links and knowledge base', () => {
  const all = C.default;
  const catIds = new Set(C.categories.map((c) => c.id));
  eq(C.categories.length, 12);
  for (const def of all) {
    ok(catIds.has(def.category), `category valid ${def.id}`);
    const rel = C.relatedCalculators(def.id);
    ok(rel.length > 0 && rel.every((x) => x.id !== def.id && C.findCalculator(x.id) != null), `related valid ${def.id}`);
  }
  for (const [id, links] of Object.entries(C.relatedCrossLinks)) {
    ok(C.findCalculator(id) != null, `cross key valid ${id}`);
    ok(links.every((x) => C.findCalculator(x) != null), `cross targets valid ${id}`);
  }
  ok(C.searchCalculators('cotton').length > 0);
  ok(C.searchCalculators('কটন').length > 0 || C.searchCalculators('সুতা').length > 0);
  for (const [query, expectedId] of [
    ['আর্দ্রতা', 'sp-moisture'],
    ['moisture', 'sp-moisture'],
    ['আইপিআই', 'sp-imperfection'],
    ['IPI', 'sp-imperfection'],
    ['ডেল্টা', 'dy-deltae'],
    ['kwh', 'ie-motor'],
    ['মোটর', 'ie-motor'],
  ]) {
    ok(C.searchCalculators(query).some((x) => x.id === expectedId), `search "${query}" → ${expectedId}`);
  }
  const popular = C.popularCalculators();
  ok(popular.length > 0 && popular.every((x) => x && x.id));

  const kb = KB.knowledgeBaseTerms ?? KB.default ?? [];
  ok(kb.length >= 249, `KB terms ${kb.length}`);
  eq(new Set(kb.map((x) => JSON.stringify(x))).size, kb.length, 'KB entries unique');
  for (const term of kb) {
    if (term.relatedCalcId) {
      ok(C.findCalculator(term.relatedCalcId) != null, `KB ${term.id} links to missing calculator ${term.relatedCalcId}`);
    }
  }
});

test('PWA manifest, icons, sitemap and robots metadata', () => {
  const publicDir = new URL('../public/', import.meta.url);
  const manifestPath = fileURLToPath(new URL('manifest.webmanifest', publicDir));
  ok(existsSync(manifestPath), 'manifest.webmanifest exists');
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  eq(manifest.name, 'TexCalc — Textile Engineering Calculators');
  eq(manifest.short_name, 'TexCalc');
  eq(manifest.start_url, '/');
  eq(manifest.scope, '/');
  eq(manifest.display, 'standalone');
  ok(manifest.theme_color && manifest.background_color);
  ok(manifest.icons.some((i) => i.sizes === '192x192' && i.type === 'image/png'));
  ok(manifest.icons.some((i) => i.sizes === '512x512' && i.purpose === 'any'));
  ok(manifest.icons.some((i) => i.sizes === '512x512' && i.purpose === 'maskable'));
  for (const icon of manifest.icons) {
    ok(existsSync(fileURLToPath(new URL(`.${icon.src}`, publicDir))), `icon exists ${icon.src}`);
  }
  for (const shortcut of manifest.shortcuts) {
    ok(shortcut.url.startsWith('/'), `shortcut url ${shortcut.url}`);
    for (const icon of shortcut.icons || []) {
      ok(existsSync(fileURLToPath(new URL(`.${icon.src}`, publicDir))), `shortcut icon exists ${icon.src}`);
    }
  }
  ok(existsSync(fileURLToPath(new URL('og-image.png', publicDir))), 'og-image.png exists');
  ok(existsSync(fileURLToPath(new URL('icons/apple-touch-icon.png', publicDir))), 'apple-touch-icon exists');

  const urls = sitemap().map((e) => e.url);
  eq(new Set(urls).size, urls.length, 'sitemap URLs unique');
  eq(urls.length, 5 + C.categories.length + C.default.length);
  const expected = [
    `${SITE_URL}/`,
    `${SITE_URL}/knowledge/`,
    `${SITE_URL}/cost-sheet/`,
    `${SITE_URL}/smv-ops/`,
    ...C.categories.map((c) => `${SITE_URL}/${c.id}/`),
    ...C.default.map((c) => `${SITE_URL}/calc/${c.id}/`),
  ];
  for (const url of expected) ok(urls.includes(url), `sitemap includes ${url}`);
  for (const entry of sitemap()) {
    ok(entry.url.startsWith(SITE_URL), `sitemap base ${entry.url}`);
    ok(entry.changeFrequency && entry.priority > 0 && entry.priority <= 1, `sitemap priority ${entry.url}`);
  }

  const r = robots();
  eq(r.sitemap, `${SITE_URL}/sitemap.xml`);
  eq(r.host, SITE_URL);
  eq(r.rules.allow, '/');

  const meta = socialMetadata({
    title: 'GSM & Cover Factor',
    description: 'Fabric GSM formula',
    path: '/calc/wv-gsm/',
  });
  eq(meta.alternates.canonical, '/calc/wv-gsm/');
  eq(meta.openGraph.url, '/calc/wv-gsm/');
  eq(meta.openGraph.title, 'GSM & Cover Factor');
  eq(meta.openGraph.images[0].url, '/og-image.png');
  eq(meta.twitter.card, 'summary_large_image');
});
