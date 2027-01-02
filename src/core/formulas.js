// TexCalc — formula library, ported 1:1 from the Flutter app (v1.0.33)
// lib/core/formulas.dart. Reference constants: 590.5 (Ne->Tex), 5315
// (Ne->Denier), 1.693 (Ne->Nm), 23.25 (woven GSM base), 840 (yards per hank),
// 453.592 (grams per lb), 39.37 (inches per metre), 1550 (in^2 per m^2),
// 33.906 (GSM per oz/yd^2).

// ─── Spinning ───────────────────────────────────────────────────────────────
export const SpinningFormulas = {
  neToTex: (ne) => 590.5 / ne,
  neToDenier: (ne) => 5315 / ne,
  neToNm: (ne) => ne * 1.693,
  texToNe: (tex) => 590.5 / tex,
  texToNm: (tex) => 1000 / tex,
  texToDenier: (tex) => tex * 9,
  denierToNe: (d) => 5315 / d,
  denierToTex: (d) => d / 9,
  denierToNm: (d) => 9000 / d,
  nmToNe: (nm) => nm / 1.693,
  nmToTex: (nm) => 1000 / nm,
  nmToDenier: (nm) => 9000 / nm,

  // Convert a value in [from] unit to all four count systems.
  convertCount(value, from) {
    switch (from) {
      case 'Ne':
        return { Ne: value, Tex: 590.5 / value, Denier: 5315 / value, Nm: value * 1.693 };
      case 'Tex':
        return { Ne: 590.5 / value, Tex: value, Denier: value * 9, Nm: 1000 / value };
      case 'Denier':
        return { Ne: 5315 / value, Tex: value / 9, Denier: value, Nm: 9000 / value };
      case 'Nm':
        return { Ne: value / 1.693, Tex: 1000 / value, Denier: 9000 / value, Nm: value };
      default:
        return { Ne: value, Tex: value, Denier: value, Nm: value };
    }
  },

  // Twist
  tpi: (tf, ne) => tf * Math.sqrt(ne),
  twistFactor: (tpi, ne) => tpi / Math.sqrt(ne),

  // Strength — RKM = (lea strength lb x 453.592 / 120) / (590.5 / count)
  yarnRkm: (leaStrengthLb, count) => (leaStrengthLb * 453.592 / 120) / (590.5 / count),
  csp: (count, strength) => count * strength,

  // Ring-frame production per spindle.
  ringFrameProduction(rpm, tf, ne, effPct, hours) {
    const tpiValue = tf * Math.sqrt(ne);
    const deliveryMmin = rpm / (tpiValue * 39.37);
    const kgShift = deliveryMmin * 60 * hours * (effPct / 100) * (590.5 / ne) / 1e6;
    const hanksShift = kgShift * ne / 0.453592;
    return { kgShift, hanksShift };
  },

  hankToKg: (hanks, count) => (hanks * 453.592) / (count * 1000),
  bobbinWeightG: (lengthYards, count) => (lengthYards / (840 * count)) * 453.592,

  draft: (feed, delivery) => delivery / feed,
  rovingHank: (weightG, lengthYards) => (lengthYards * 453.592) / (840 * weightG),

  yarnDiameterMm: (ne) => 0.907 / Math.sqrt(ne),
  neFromDiameterMm: (diameterMm) => Math.pow(0.907 / diameterMm, 2),

  travelerSpeedLimitMs: 45,
  travelerSpeedMs: (spindleRpm, ringDiaMm) => Math.PI * ringDiaMm * spindleRpm / 60000,
  travelerSpeedMMin: (spindleRpm, ringDiaMm) => Math.PI * ringDiaMm * spindleRpm / 1000,
  maxSpindleRpm: (ringDiaMm, limitMs) => limitMs * 60000 / (Math.PI * ringDiaMm),

  cottonCostInYarn: (cottonPricePerKg, wastePct) => cottonPricePerKg / (1 - wastePct / 100),
  yarnCostPerKg: (cottonPricePerKg, wastePct, conversionPerKg, overheadPerKg) =>
    cottonPricePerKg / (1 - wastePct / 100) + conversionPerKg + overheadPerKg,

  sampleTex: (lengthM, weightG) => weightG * 1000 / lengthM,
  sampleCount(lengthM, weightG) {
    const tex = weightG * 1000 / lengthM;
    return { Tex: tex, Ne: 590.5 / tex, Denier: tex * 9, Nm: 1000 / tex };
  },

  doublingResultantNe: (ne1, ne2) => 1 / (1 / ne1 + 1 / ne2),
  doublingResultantTex: (tex1, tex2) => tex1 + tex2,
  doublingSharePct: (ne1, ne2) => ((590.5 / ne1) / ((590.5 / ne1) + (590.5 / ne2))) * 100,

  blendRatioPct: (fiberA, total) => (fiberA / total) * 100,
  yarnRealisationPct: (output, input) => (output / input) * 100,
  wastePct: (input, output) => ((input - output) / input) * 100,
};

// ─── Weaving ────────────────────────────────────────────────────────────────
export const WeavingFormulas = {
  gsm: (epi, warpNe, ppi, weftNe, crimp) => (epi / warpNe + ppi / weftNe) * 23.25 * crimp,
  reedCount: (epi, epd) => epi / epd,
  coverFactor: (epi, warpNe, ppi, weftNe) => epi / Math.sqrt(warpNe) + ppi / Math.sqrt(weftNe),

  clothWidthInch: (totalEnds, epi) => totalEnds / epi,
  warpLengthYards: (pieceLength, allowance, qty) => (pieceLength + allowance) * qty,

  warpWeightKg: (epi, width, length, count) => (epi * width * length * 0.4536) / (count * 840),
  weftWeightKg: (ppi, width, length, count) => (ppi * width * length * 0.4536) / (count * 840),
  epiFromReed: (reed, endsPerDent) => reed * endsPerDent,
  reedWidth: (clothWidth, crimpPct) => clothWidth * (1 + crimpPct / 100),

  crimpPct: (yarnLen, fabricLen) => ((yarnLen - fabricLen) / fabricLen) * 100,
  fabricShrinkage: (before, after) => ((before - after) / before) * 100,

  loomEfficiency: (actual, target) => (actual / target) * 100,
  productionMeterDay: (ppm, hours, efficiency, ppi) =>
    (ppm * 60 * hours * (efficiency / 100) / ppi) * 0.0254,
  warpBeamCount: (totalEnds, creelCapacity) => Math.ceil(totalEnds / creelCapacity),
  picksPerMinute: (rpmSpeed, efficiency) => Math.min(rpmSpeed * (efficiency / 100), rpmSpeed),

  ozPerSqYard: (gsm) => gsm / 33.906,
  gsmFromOz: (oz) => oz * 33.906,
  rollLengthM: (weightKg, gsm, widthM) => weightKg * 1000 / (gsm * widthM),

  jacquardTotalEnds: (endsPerCm, widthCm) => endsPerCm * widthCm,
  jacquardEndsPerRepeat: (totalEnds, repeatsAcross) => totalEnds / repeatsAcross,
  jacquardRepeatWidthCm: (endsPerRepeat, endsPerCm) => endsPerRepeat / endsPerCm,
  jacquardHookUtilisationPct: (totalEnds, hooksAvailable) => totalEnds / hooksAvailable * 100,
  jacquardSpareHooks: (hooksAvailable, totalEnds) => hooksAvailable - totalEnds,
  jacquardMaxRepeatHeightCm: (patternMemoryPicks, picksPerCm) => patternMemoryPicks / picksPerCm,

  harnessRepeatWidthLoomCm: (hooksPerRepeat, cordsPerCm) => hooksPerRepeat / cordsPerCm,
  harnessFinishedRepeatWidthCm: (loomWidthCm, contractionPct) => loomWidthCm * (1 - contractionPct / 100),
  harnessRepeatsAcross: (fabricWidthCm, repeatWidthCm) => fabricWidthCm / repeatWidthCm,
};

// ─── Knitting ───────────────────────────────────────────────────────────────
export const KnittingFormulas = {
  gsm: (wpi, cpi, slCm, tex) => (wpi * cpi * (slCm * 10) * tex * 1550) / 1000000,
  yarnPerSqM: (wpi, cpi, slCm) => wpi * cpi * 1550 * (slCm * 10) / 1000,
  loopDensity: (wpi, cpi) => (wpi * cpi) / 6.4516,
  yarnConsumptionKg: (fabricKg, wastePct) => fabricKg * (1 + wastePct / 100),
  productionKgShift: (rpm, feeders, needles, slCm, tex, hours, effPct) =>
    (rpm * 60 * hours * feeders * needles * slCm * tex * (effPct / 100)) / 1e8,

  singleJerseyProduction(diameter, gauge, rpm, stitchLengthMm, yarnCountNe, efficiencyPct, feeders, shiftHours) {
    const needles = Math.round(diameter * gauge * 3.1416);
    const kgShift = (needles * stitchLengthMm * rpm * (efficiencyPct / 100) * feeders * shiftHours * 60) /
      (1693517 * yarnCountNe);
    return { needles, kgHr: kgShift / shiftHours, kgShift };
  },

  shrinkageAllowance: (finalWidth, shrinkagePct) => finalWidth / (1 - shrinkagePct / 100),
  tightnessFactor: (tex, slCm) => Math.sqrt(tex) / (slCm * 10),
  yarnTexFromGsm: (gsm, wpi, cpi, slCm) => (gsm * 1000000) / (wpi * cpi * (slCm * 10) * 1550),
  yarnNeFromGsm: (gsm, wpi, cpi, slCm) => 590.5 / ((gsm * 1000000) / (wpi * cpi * (slCm * 10) * 1550)),

  yardsPerHour: (rpm, feeders, cpi) => rpm * feeders * 60 / (cpi * 36),
  poundsPerHour: (rpm, feeders, needles, slInch, ne) =>
    rpm * feeders * needles * slInch * 60 / (36 * 840 * ne),
  fabricWidthInch: (needles, wpi) => needles / wpi,
  stitchLengthMmFromCourse: (courseLengthM, needles) => courseLengthM * 1000 / needles,
  courseLengthM: (stitchLengthMm, needles) => stitchLengthMm * needles / 1000,
};

// ─── Dyeing ─────────────────────────────────────────────────────────────────
export const DyeingFormulas = {
  liquorRatio: (waterL, fabricKg) => waterL / fabricKg,
  waterLiters: (fabricKg, lr) => fabricKg * lr,
  dilution: (v1, c1, c2) => (v1 * c1) / c2,
  winchVolume: (length, diameter) => Math.PI * Math.pow(diameter / 2, 2) * length * 1000,

  chemConc: (chemG, waterL) => chemG / waterL,
  dosageMl: (density, owfPct, fabricKg) => (fabricKg * owfPct * 1000) / (density * 100),
  chemDosing: (owfPct, fabricKg) => owfPct * fabricKg * 10,
  saltConcentration: (saltG, waterL) => saltG / waterL,
  saltDosage: (waterL, shadePct) => waterL *
    (shadePct < 0.5 ? 40 : shadePct < 1 ? 60 : shadePct < 2 ? 80 : shadePct < 3 ? 100 : 120),
  auxiliaryKg: (owfPct, fabricKg) => fabricKg * owfPct / 100,

  dyeQuantityKg: (dyeOwf, fabricKg) => fabricKg * dyeOwf / 100,
  dyeCostTotal: (fabricKg, owfPct, dyePricePerKg) => (fabricKg * owfPct / 100) * dyePricePerKg,
  chemQtyKg: (doseGL, lr, fabricKg) => doseGL * lr * fabricKg / 1000,
  chemCostTotal: (doseGL, lr, fabricKg, chemPricePerKg) =>
    (doseGL * lr * fabricKg / 1000) * chemPricePerKg,
  scouringBath: (fabricKg, scourConc, lr) => fabricKg * lr * scourConc,
  stripedRecalc: (dye1Pct, dye2Pct, totalFabric) =>
    ({ dye1: totalFabric * dye1Pct / 100, dye2: totalFabric * dye2Pct / 100 }),
  washingEfficiency: (initialConc, finalConc) => ((initialConc - finalConc) / initialConc) * 100,

  sodaAshFromBath: (sodaGL, fabricKg, lr) => sodaGL * fabricKg * lr,
  sodaAshG: (pct, fabricKg) => (pct * fabricKg * 1000) / 100,
  owfPercent: (dyeWeightG, fabricKg) => (dyeWeightG / (fabricKg * 1000)) * 100,
  recipeScaling: (chemical, oldBatch, newBatch) => (chemical * newBatch) / oldBatch,
  fixationPct: (dyed, washedOut) => ((dyed - washedOut) / dyed) * 100,
};

// ─── Garments ───────────────────────────────────────────────────────────────
export const GarmentsFormulas = {
  lineEfficiency: (smv, workers, minutes, actualOutput) => (actualOutput * smv) / (workers * minutes) * 100,
  targetOutput: (workers, minutes, targetPct, smv) => workers * minutes * (targetPct / 100) / smv,
  fabricConsumption: (length, width, allowL, allowW, gsm) =>
    ((length + allowL) * (width + allowW) * gsm) / 10000000,
  piecesPerHour: (smv) => 60 / smv,
  operatorEfficiency: (actual, target) => (actual / target) * 100,
  lineCapacity: (efficiency, workers, hours, smv) => (efficiency / 100 * workers * hours * 60) / smv,
  dailyTarget: (workers, hours, smv, efficiency) => (workers * hours * 60 * (efficiency / 100)) / smv,

  cmt: (cutting, sewing, finishing) => cutting + sewing + finishing,
  cm: (fabric, labour, overhead, profitPct) => (fabric + labour + overhead) * (1 + profitPct / 100),
  netProfit: (salePrice, costPrice) => ((salePrice - costPrice) / salePrice) * 100,
  labourCostPerPiece: (dailyWage, dailyTargetVal) => dailyWage / dailyTargetVal,

  attendancePct: (present, total) => (present / total) * 100,
  minutesProduced: (pieces, smv) => pieces * smv,
  markerEfficiency: (patternArea, markerArea) => (patternArea / markerArea) * 100,
  rejectionPct: (rejected, total) => (rejected / total) * 100,
  wip: (input, output) => input - output,
  cmCalculation: (sam, minuteRate) => sam * minuteRate,

  threadNetPerGarmentM: (seamM, factor, spi) => seamM * factor * (spi / 12),
  threadPerGarmentM: (seamM, factor, spi, wastePct) => seamM * factor * (spi / 12) * (1 + wastePct / 100),
  threadWeightG: (totalM, tex) => totalM * tex / 1000,
  conesRequired: (totalM, coneLengthM) => Math.ceil(totalM / coneLengthM),

  fabricCostBasePerKg: (yarnCost, processCost, dyeingCost, finishingCost) =>
    yarnCost + processCost + dyeingCost + finishingCost,
  fabricCostPerKg: (yarnCost, processCost, dyeingCost, finishingCost, overheadPct, profitPct) =>
    (yarnCost + processCost + dyeingCost + finishingCost) * (1 + overheadPct / 100) * (1 + profitPct / 100),
  fabricCostPerMeter: (costPerKg, gsm, widthM) => costPerKg * gsm * widthM / 1000,
};

// ─── TTQC ───────────────────────────────────────────────────────────────────
export const TtqcFormulas = {
  defectRate: (defective, total) => (defective / total) * 100,
  dhu: (totalDefects, totalInspected) => (totalDefects / totalInspected) * 100,
  passRate: (pass, total) => (pass / total) * 100,
  weightedDhu: (critical, major, minor, total) => ((critical * 3 + major * 1.5 + minor * 1) / total) * 100,
  auditScore: (found, possible) => (1 - found / possible) * 100,
  dpmo: (defects, sample) => (defects / sample) * 1e6,
  firstPassYield: (dpmoVal) => (1 - dpmoVal / 1e6) * 100,
  cpk: (sigmaLevel) => sigmaLevel / 3,
  fabric4point: (penaltyPoints, totalYards) => (penaltyPoints / totalYards) * 100,
  fabric4pointPer100m: (pts, linearYards, widthIn) => (pts * 100) / (linearYards * 0.9144 * widthIn * 0.0254),
  gradeFromPoints: (points) => points <= 20 ? 'A (Pass)' : points <= 40 ? 'B (Accept)' : 'C (Reject)',
  fabricGradeByGsm: (gsm) => gsm < 150 ? 'Light' : gsm < 250 ? 'Medium' : 'Heavy',
  shrinkagePct: (before, after) => ((before - after) / before) * 100,
  gsmTolerancePct: (actual, nominal) => ((actual - nominal) / nominal) * 100,
  isPass: (defects, rejectNum) => defects < rejectNum,
  sampleGsm: (weightG, areaCm2) => weightG * 10000 / areaCm2,
};

// ─── Finishing ──────────────────────────────────────────────────────────────
export const FinishingFormulas = {
  shrinkagePct: (before, after) => ((before - after) / before) * 100,
  areaShrinkagePct: (lBefore, lAfter, wBefore, wAfter) => (1 - (lAfter * wAfter) / (lBefore * wBefore)) * 100,
  stenterMetersPerHour: (speedMMin, effPct) => speedMMin * 60 * (effPct / 100),
  stenterKgPerHour: (mPerHr, widthM, gsm) => mPerHr * widthM * gsm / 1000,
  gsmAfterFinishing: (gsmBefore, lengthShrinkPct, widthShrinkPct, weightChangePct) =>
    gsmBefore * (1 + weightChangePct / 100) / ((1 - lengthShrinkPct / 100) * (1 - widthShrinkPct / 100)),
  gsmChangePct: (before, after) => ((after - before) / before) * 100,
  pickupPct: (dryKg, wetKg) => ((wetKg - dryKg) / dryKg) * 100,
  chemicalPerKgFabric: (pickupPctVal, concGL) => pickupPctVal * concGL / 100,
  totalChemicalKg: (chemPerKg, fabricKg) => chemPerKg * fabricKg / 1000,
};

// ─── Printing ───────────────────────────────────────────────────────────────
export const PrintingFormulas = {
  printedAreaM2: (totalAreaM2, coveragePct) => totalAreaM2 * (coveragePct / 100),
  pasteTotalKg: (printedAreaM2Val, pastePerM2) => printedAreaM2Val * pastePerM2 / 1000,
  pastePerPieceG: (totalKg, pieces) => totalKg * 1000 / pieces,
  repeatLengthMm: (diameterMm) => Math.PI * diameterMm,
  repeatsPerMetre: (repeatMm) => 1000 / repeatMm,
  printMetersPerHour: (speedMMin, effPct) => speedMMin * 60 * (effPct / 100),
  printPiecesPerHour: (mPerHr, pieceLengthM) => mPerHr / pieceLengthM,
  pastePerHourKg: (mPerHr, widthM, pastePerM2) => mPerHr * widthM * pastePerM2 / 1000,
};

// ─── Spinning Prep ──────────────────────────────────────────────────────────
export const SpinningPrepFormulas = {
  blowroomKgPerHour: (deliverySpeedMMin, lapWeightGM, effPct) =>
    deliverySpeedMMin * 60 * lapWeightGM / 1000 * (effPct / 100),
  kgPerShift: (kgPerHr, hours) => kgPerHr * hours,
  grainsYdToGM: (grainsYd) => grainsYd * 0.0648 / 0.9144,
  gmToGrainsYd: (gm) => gm * 0.9144 / 0.0648,
  cardingKgPerHour: (deliverySpeedMMin, sliverGrainsYd, effPct) =>
    deliverySpeedMMin * 60 * (sliverGrainsYd * 0.0648 / 0.9144) / 1000 * (effPct / 100),
  drawFrameDraft: (feedSlivers, feedSliverGM, deliverySliverGM) => (feedSlivers * feedSliverGM) / deliverySliverGM,
  drawFrameKgPerHour: (deliverySpeedMMin, deliverySliverGM, effPct) =>
    deliverySpeedMMin * 60 * deliverySliverGM / 1000 * (effPct / 100),
  comberLapFedKgPerHour: (nipsPerMin, feedPerNipMm, lapWeightGM) =>
    nipsPerMin * (feedPerNipMm / 1000) * lapWeightGM * 60 / 1000,
  comberNetKgPerHour: (fedKgHr, noilPct, effPct) => fedKgHr * (1 - noilPct / 100) * (effPct / 100),
  comberNoilKgPerHour: (fedKgHr, noilPct, effPct) => fedKgHr * (noilPct / 100) * (effPct / 100),
  noilPct: (noilWeight, lapWeight) => (noilWeight / lapWeight) * 100,
};

// ─── Weaving Prep ───────────────────────────────────────────────────────────
export const WeavingPrepFormulas = {
  warpingMetersPerHour: (speedMMin, effPct) => speedMMin * 60 * (effPct / 100),
  warpingKgPerHour: (mPerHr, totalEnds, tex) => mPerHr * totalEnds * tex / 1e6,
  warpingBeamHours: (beamLengthM, mPerHr) => beamLengthM / mPerHr,
  sizeAddonPct: (pickupPct, concPct) => pickupPct * concPct / 100,
  sizedWeightKg: (unsizedKg, addonPct) => unsizedKg * (1 + addonPct / 100),
  drySizeKg: (unsizedKg, addonPct) => unsizedKg * addonPct / 100,
  sizeLiquorKg: (unsizedKg, pickupPct) => unsizedKg * pickupPct / 100,
  windingSpeedMMin: (drumDiaM, drumRpm) => Math.PI * drumDiaM * drumRpm,
  windingKgPerHourDrum: (speedMMin, tex, effPct) => speedMMin * 60 * tex / 1e6 * (effPct / 100),
  windingTotalKgPerHour: (perDrumKgHr, drums) => perDrumKgHr * drums,
};

// ─── Industrial Engineering ─────────────────────────────────────────────────
export const IeFormulas = {
  normalTimeMin: (observedMin, ratingPct) => observedMin * (ratingPct / 100),
  smvMin: (observedMin, ratingPct, allowancePct) => observedMin * (ratingPct / 100) * (1 + allowancePct / 100),
  piecesPerHour: (smv) => 60 / smv,
  taktTimeMin: (availableMin, dailyTarget) => availableMin / dailyTarget,
  operatorsRequired: (smv, dailyTarget, availableMin) => smv * dailyTarget / availableMin,
  balanceEfficiencyPct: (required, actual) => (required / actual) * 100,
  manpowerRequired: (dailyTarget, smv, workingMin, effPct) => dailyTarget * smv / (workingMin * (effPct / 100)),
  lineCapacityPcs: (operators, workingMin, effPct, smv) => operators * workingMin * (effPct / 100) / smv,
  oeeAvailabilityPct: (plannedMin, downtimeMin) => ((plannedMin - downtimeMin) / plannedMin) * 100,
  oeePerformancePct: (idealCycleMin, totalPieces, operatingMin) =>
    (idealCycleMin * totalPieces) / operatingMin * 100,
  oeeQualityPct: (goodPieces, totalPieces) => (goodPieces / totalPieces) * 100,
  oeePct: (availPct, perfPct, qualPct) => availPct * perfPct * qualPct / 10000,
  fuelTotalUsed: (usePerHour, hours) => usePerHour * hours,
  fuelTotalCost: (totalUsed, pricePerUnit) => totalUsed * pricePerUnit,
  fuelCo2Kg: (totalUsed, emissionFactorKgPerUnit) => totalUsed * emissionFactorKgPerUnit,
};

// ─── Unit converters ────────────────────────────────────────────────────────
export const UnitConverters = {
  metersToYards: (m) => m * 1.09361,
  yardsToMeters: (y) => y * 0.9144,
  cmToInch: (cm) => cm / 2.54,
  inchToCm: (inch) => inch * 2.54,
  kgToLb: (kg) => kg * 2.20462,
  lbToKg: (lb) => lb / 2.20462,
  gramToOunce: (g) => g / 28.3495,
  ounceToGram: (oz) => oz * 28.3495,
  celsiusToFahrenheit: (c) => c * 9 / 5 + 32,
  fahrenheitToCelsius: (f) => (f - 32) * 5 / 9,
};
