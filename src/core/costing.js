// Garments costing + SMV engine — ported 1:1 from Flutter v1.0.33
// lib/core/costing.dart. Pure arithmetic, no UI imports.

function fail(message) {
  throw new Error(message);
}

// ─── SMV operations ─────────────────────────────────────────────────────────
export function basicMinOf(op) {
  if (op.observedMin <= 0) fail('observedMin must be greater than 0');
  if (op.ratingPct <= 0) fail('ratingPct must be greater than 0 (100 = standard pace)');
  return op.observedMin * op.ratingPct / 100;
}

export function smvMinOf(op) {
  if (op.allowancePct < 0) fail('allowancePct must be 0 or greater');
  return basicMinOf(op) * (1 + op.allowancePct / 100);
}

export function makeSmvOperation({ name, observedMin, ratingPct, allowancePct }) {
  const op = { name, observedMin, ratingPct, allowancePct };
  // Validate eagerly like the Dart getters do.
  smvMinOf(op);
  return op;
}

export function garmentSmv(ops) {
  let total = 0;
  for (const op of ops) total += smvMinOf(op);
  return total;
}

export function bottleneckOperation(ops) {
  let slowest = null;
  for (const op of ops) {
    if (slowest === null || smvMinOf(op) > smvMinOf(slowest)) slowest = op;
  }
  return slowest;
}

// ─── Labour cost / CM ───────────────────────────────────────────────────────
export function labourCostPerMinute({ monthlySalaryPerOperator, workingDaysPerMonth, workingMinutesPerDay }) {
  if (monthlySalaryPerOperator < 0) fail('monthlySalaryPerOperator must be 0 or greater');
  if (workingDaysPerMonth <= 0) fail('workingDaysPerMonth must be greater than 0');
  if (workingMinutesPerDay <= 0) fail('workingMinutesPerDay must be greater than 0');
  return monthlySalaryPerOperator / (workingDaysPerMonth * workingMinutesPerDay);
}

export function cmPerPiece({ smvMin, costPerMinute, efficiencyPct, overheadPct = 0 }) {
  if (smvMin <= 0) fail('smvMin must be greater than 0');
  if (costPerMinute < 0) fail('costPerMinute must be 0 or greater');
  if (efficiencyPct <= 0 || efficiencyPct > 100) fail('efficiencyPct must be greater than 0 and at most 100');
  if (overheadPct < 0) fail('overheadPct must be 0 or greater');
  return smvMin * costPerMinute / (efficiencyPct / 100) * (1 + overheadPct / 100);
}

export function cmPerDozen(cm) {
  if (cm < 0) fail('cmPerPiece must be 0 or greater');
  return cm * 12;
}

// ─── FOB ────────────────────────────────────────────────────────────────────
export function fobInput({
  fabricCost = 0, trimsCost = 0, cmCost = 0, washingCost = 0,
  testingCost = 0, overheadCost = 0, profitPct = 0, commissionPct = 0,
} = {}) {
  const costs = { fabricCost, trimsCost, cmCost, washingCost, testingCost, overheadCost };
  for (const [key, value] of Object.entries(costs)) {
    if (value < 0) fail(`${key} must be 0 or greater`);
  }
  const totalCost = fabricCost + trimsCost + cmCost + washingCost + testingCost + overheadCost;
  if (profitPct < 0) fail('profitPct must be 0 or greater');
  if (commissionPct < 0) fail('commissionPct must be 0 or greater');
  const fobPerPiece = totalCost * (1 + profitPct / 100) * (1 + commissionPct / 100);
  return { totalCost, fobPerPiece };
}

export function fobPerDozen(fobPerPiece) {
  if (fobPerPiece < 0) fail('fobPerPiece must be 0 or greater');
  return fobPerPiece * 12;
}

// ─── T-shirt fabric consumption (body-block / marker-length method) ─────────
export function fabricConsumption({
  bodyLengthCm, sleeveLengthCm, chestWidthCm, fabricWidthCm,
  gsm, pricePerKg, wastagePct,
}) {
  if (bodyLengthCm <= 0) fail('bodyLengthCm must be greater than 0');
  if (sleeveLengthCm < 0) fail('sleeveLengthCm must be 0 or greater (0 = sleeveless)');
  if (chestWidthCm <= 0) fail('chestWidthCm must be greater than 0 (full chest width = half chest x 2)');
  if (fabricWidthCm <= 0) fail('fabricWidthCm must be greater than 0');
  if (gsm <= 0) fail('gsm must be greater than 0');
  if (pricePerKg < 0) fail('pricePerKg must be 0 or greater');
  if (wastagePct < 0) fail('wastagePct must be 0 or greater');
  const markerLengthCm = bodyLengthCm + sleeveLengthCm;
  const consumptionM = markerLengthCm * chestWidthCm / (fabricWidthCm * 100) * (1 + wastagePct / 100);
  const weightKg = consumptionM * (fabricWidthCm / 100) * gsm / 1000;
  return { consumptionM, weightKg, cost: weightKg * pricePerKg };
}

// ─── Formula cards (bn / en) + sources ──────────────────────────────────────
export const formulaEn = {
  smv:
    'Basic time = Observed time x Rating / 100\n' +
    'SMV = Basic time x (1 + Allowance / 100)\n' +
    'Garment SMV = sum of all operation SMVs',
  cm:
    'Cost per minute = Monthly salary / (Working days x Minutes per day)\n' +
    'CM per piece = SMV x Cost per minute / Efficiency\n' +
    'With overhead: CM per piece x (1 + Overhead / 100)\n' +
    'CM per dozen = CM per piece x 12',
  fob:
    'Total cost = Fabric + Trims + CM + Washing + Testing + Overhead\n' +
    'FOB per piece = Total cost x (1 + Profit / 100) x (1 + Commission / 100)\n' +
    'FOB per dozen = FOB per piece x 12',
  fabric:
    'Marker length = Body length + Sleeve length\n' +
    'Consumption (m) = Marker length x Full chest width / Fabric width x (1 + Wastage / 100)\n' +
    'Weight (kg) = Consumption x Fabric width x GSM / 1000\n' +
    'Cost = Weight x Price per kg',
};

export const formulaBn = {
  smv:
    'মৌলিক সময় = পর্যবেক্ষিত সময় × রেটিং ÷ ১০০\n' +
    'SMV = মৌলিক সময় × (১ + ভাতা ÷ ১০০)\n' +
    'পোশাকের SMV = সব অপারেশনের SMV-এর যোগফল',
  cm:
    'প্রতি মিনিট খরচ = মাসিক বেতন ÷ (কর্মদিবস × দৈনিক মিনিট)\n' +
    'প্রতি পিস CM = SMV × প্রতি মিনিট খরচ ÷ দক্ষতা\n' +
    'ওভারহেডসহ: প্রতি পিস CM × (১ + ওভারহেড ÷ ১০০)\n' +
    'প্রতি ডজন CM = প্রতি পিস CM × ১২',
  fob:
    'মোট খরচ = ফেব্রিক + ট্রিমস + CM + ওয়াশিং + টেস্টিং + ওভারহেড\n' +
    'প্রতি পিস FOB = মোট খরচ × (১ + লাভ ÷ ১০০) × (১ + কমিশন ÷ ১০০)\n' +
    'প্রতি ডজন FOB = প্রতি পিস FOB × ১২',
  fabric:
    'মার্কার দৈর্ঘ্য = বডি দৈর্ঘ্য + হাতার দৈর্ঘ্য\n' +
    'খরচ (মিটার) = মার্কার দৈর্ঘ্য × পুরো বুকের প্রস্থ ÷ ফেব্রিক প্রস্থ × (১ + অপচয় ÷ ১০০)\n' +
    'ওজন (কেজি) = খরচ × ফেব্রিক প্রস্থ × GSM ÷ ১০০০\n' +
    'মূল্য = ওজন × প্রতি কেজি দাম',
};

export const formulaSource = {
  smv:
    'Textile School — SMV/SAM Calculator (textileschool.com/calculators/sam-calculator); ' +
    'LeanSuite — SMV and SAM in Garments (theleansuite.com)',
  cm:
    'TextileNotes — CM Cost Calculation (textilenotes.com/merchandising/cm-cost); ' +
    'Online Clothing Study — Standard Minute Rate (onlineclothingstudy.com)',
  fob:
    'Textile Merchandising — FOB Cost Sheet (textilemerchandising.com); ' +
    'Zenivic — FOB Costing Calculator (zenivic.com)',
  fabric:
    'Textile Merchandising — Knit T-Shirt Fabric Consumption (textilemerchandising.com); ' +
    'TextileNotes — T-Shirt Fabric Consumption Calculator (textilenotes.com)',
};
