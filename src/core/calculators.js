// Calculator registry — ported 1:1 from Flutter v1.0.33
// lib/core/calculators.dart (67 calculators, 12 categories) plus 4
// calculators added afterwards (sp-moisture, sp-imperfection, dy-deltae,
// ie-motor) — 71 total. Ported entries keep the same ids, Bangla/English
// names, formulas, formula notes, inputs, compute functions and
// special-page flags as Flutter's ALL_CALCULATORS.

import {
  SpinningFormulas, WeavingFormulas, KnittingFormulas, DyeingFormulas,
  GarmentsFormulas, TtqcFormulas, FinishingFormulas, PrintingFormulas,
  SpinningPrepFormulas, WeavingPrepFormulas, IeFormulas, UnitConverters,
} from './formulas.js';
import {
  labourCostPerMinute, cmPerPiece, cmPerDozen, fobInput, fobPerDozen,
  fabricConsumption,
} from './costing.js';
import { r, rtb, gradeBn, fabricGradeBn, splitFormulaLines } from './format.js';

/** CalcInput helper: I(key, labelBn, labelEn, unit, defaultValue) */
const I = (key, labelBn, labelEn, unit = '', defaultValue = null) => ({
  key, labelBn, labelEn, unit, defaultValue,
});

const _noop = () => [];

const calculators = [
  // ── Spinning ─────────────────────────────────────────────────────────────
  {
    id: 'sp-count', category: 'spinning',
    titleBn: 'কাউন্ট কনভার্সন', titleEn: 'Count Conversion',
    formulaBn: 'Tex = 590.5 / Ne  •  Denier = 5315 / Ne  •  Nm = Ne × 1.693',
    formulaEn: 'Tex = 590.5 / Ne  •  Denier = 5315 / Ne  •  Nm = Ne × 1.693',
    inputs: [], special: 'count',
    compute: _noop,
  },
  {
    id: 'sp-twist', category: 'spinning',
    titleBn: 'টুইস্ট (TPI & TF)', titleEn: 'Twist (TPI & TF)',
    formulaBn: 'TPI = TF × √Ne  •  TF = TPI / √Ne',
    formulaEn: 'TPI = TF × √Ne  •  TF = TPI / √Ne',
    formulaNotesBn: ['TPI: প্রতি ইঞ্চিতে পাকের সংখ্যা — যত বেশি পাক, সুতা তত শক্ত', 'TF (টুইস্ট ফ্যাক্টর): পাকের মাত্রা — সাধারণত ৪–৫'],
    formulaNotesEn: ['TPI: twists per inch — more twist means a harder yarn', 'TF (twist factor): the twist level — usually 4–5'],
    hasMainResult: false,
    inputs: [
      I('tf', 'টুইস্ট ফ্যাক্টর', 'Twist Factor', '', 4.5),
      I('ne', 'কাউন্ট', 'Count', 'Ne', 30),
      I('tpi', 'TPI (TF বের করতে)', 'TPI (to find TF)', '/inch', 24),
    ],
    compute: (v) => [
      r('TPI মান', 'TPI', SpinningFormulas.tpi(v.tf, v.ne)),
      r('টুইস্ট ফ্যাক্টর', 'Twist Factor', SpinningFormulas.twistFactor(v.tpi, v.ne)),
    ],
  },
  {
    id: 'sp-strength', category: 'spinning',
    titleBn: 'স্ট্রেনথ (RKM & CSP)', titleEn: 'Strength (RKM & CSP)',
    formulaBn: 'RKM = Strength × Ne × 0.0064  •  CSP = Count × Strength',
    formulaEn: 'RKM = Strength × Ne × 0.0064  •  CSP = Count × Strength',
    formulaNoteBn: 'RKM: সুতার শক্তি — এক কিলোমিটার সুতার ভাঙন-দৈর্ঘ্য; CSP: কাউন্ট × স্ট্রেনথ — লি-শক্তির মোট',
    formulaNoteEn: 'RKM: yarn strength as breaking length in km; CSP: count × strength — the lea strength total',
    hasMainResult: false,
    inputs: [
      I('strength', 'স্ট্রেনথ', 'Strength', 'lbs', 120),
      I('count', 'কাউন্ট', 'Count', 'Ne', 30),
    ],
    compute: (v) => [
      r('RKM মান', 'RKM', SpinningFormulas.yarnRkm(v.strength, v.count)),
      r('CSP মান', 'CSP', SpinningFormulas.csp(v.count, v.strength)),
    ],
  },
  {
    id: 'sp-production', category: 'spinning',
    titleBn: 'রিং ফ্রেম প্রডাকশন', titleEn: 'Ring Frame Production',
    formulaBn: 'Kg/shift = (RPM × 60 × Hrs × Eff% × Tex) / (TPI × 39.37 × 10⁶)  •  TPI = TF × √Ne',
    formulaEn: 'Kg/shift = (RPM × 60 × Hrs × Eff% × Tex) / (TPI × 39.37 × 10⁶)  •  TPI = TF × √Ne',
    formulaNoteBn: 'এক শিফটে একটি স্পিন্ডল কত কেজি সুতা দেবে — গতি, টুইস্ট, কাউন্ট ও এফিশিয়েন্সি থেকে',
    formulaNoteEn: 'Kilograms one spindle produces in a shift — from speed, twist, count and efficiency',
    inputs: [
      I('speed', 'স্পিন্ডল গতি', 'Spindle Speed', 'RPM', 18000),
      I('tf', 'টুইস্ট ফ্যাক্টর', 'Twist Factor', '', 4.5),
      I('count', 'কাউন্ট', 'Count', 'Ne', 30),
      I('eff', 'এফিশিয়েন্সি', 'Efficiency', '%', 95),
      I('hours', 'ঘণ্টা/শিফট', 'Hours/shift', '', 8),
      I('hank', 'হাংক (ওজন বের করতে)', 'Hanks (to weigh)', '', 10),
    ],
    compute: (v) => {
      const res = SpinningFormulas.ringFrameProduction(v.speed, v.tf, v.count, v.eff, v.hours);
      return [
        r('প্রডাকশন (কেজি/শিফট)', 'Production (kg/shift)', res.kgShift, 'kg'),
        r('প্রডাকশন (হাংক/শিফট)', 'Production (hanks/shift)', res.hanksShift),
        r('হাংকের ওজন', 'Weight of Hanks', SpinningFormulas.hankToKg(v.hank, v.count), 'kg'),
      ];
    },
  },
  {
    id: 'sp-quality', category: 'spinning',
    titleBn: 'ড্রাফট, ব্লেন্ড ও ওয়েস্ট', titleEn: 'Draft, Blend & Waste',
    formulaBn: 'Draft = Delivery / Feed  •  Waste% = (Input − Output) / Input × 100',
    formulaEn: 'Draft = Delivery / Feed  •  Waste% = (Input − Output) / Input × 100',
    hasMainResult: false,
    inputs: [
      I('feed', 'ফিড কাউন্ট', 'Feed Count', '', 1),
      I('delivery', 'ডেলিভারি কাউন্ট', 'Delivery Count', '', 8),
      I('fiberA', 'ফাইবার A ওজন', 'Fibre A weight', 'kg', 60),
      I('total', 'মোট ওজন', 'Total weight', 'kg', 100),
      I('input', 'ইনপুট ওজন', 'Input weight', 'kg', 100),
      I('output', 'আউটপুট ওজন', 'Output weight', 'kg', 92),
    ],
    compute: (v) => [
      r('ড্রাফট', 'Draft', SpinningFormulas.draft(v.feed, v.delivery)),
      r('ব্লেন্ড রেশিও', 'Blend Ratio', SpinningFormulas.blendRatioPct(v.fiberA, v.total), '%'),
      r('ইয়ার্ন রিয়ালাইজেশন', 'Yarn Realisation', SpinningFormulas.yarnRealisationPct(v.output, v.input), '%'),
      r('ওয়েস্ট', 'Waste', SpinningFormulas.wastePct(v.input, v.output), '%'),
    ],
  },
  {
    id: 'sp-moisture', category: 'spinning',
    titleBn: 'ময়েশ্চার রিগেইন', titleEn: 'Moisture Regain Correction',
    formulaBn: 'কন্ডিশন্ড ওজন = পর্যবেক্ষিত ওজন × (100 + মানক রিগেইন) / (100 + বাস্তব রিগেইন) • শুকনো ওজন = পর্যবেক্ষিত ওজন / (1 + বাস্তব রিগেইন / 100)',
    formulaEn: 'Conditioned weight = Observed × (100 + Standard regain) / (100 + Actual regain) • Oven-dry weight = Observed / (1 + Actual regain / 100)',
    hasMainResult: false,
    inputs: [
      I('observed', 'পর্যবেক্ষিত ওজন', 'Observed Weight', 'kg', 100),
      I('actualRegain', 'বাস্তব রিগেইন', 'Actual Regain', '%', 7),
      I('standardRegain', 'মানক রিগেইন', 'Standard Regain', '%', 8.5),
    ],
    compute: (v) => {
      const conditioned = (v.observed * (100 + v.standardRegain)) / (100 + v.actualRegain);
      return [
        r('কন্ডিশন্ড ওজন', 'Conditioned Weight', conditioned, 'kg'),
        r('শুকনো ওজন (ওভেন-ড্রাই)', 'Oven-Dry Weight', v.observed / (1 + v.actualRegain / 100), 'kg'),
        r('ওজন সমন্বয়', 'Weight Correction', conditioned - v.observed, 'kg'),
      ];
    },
  },
  {
    id: 'sp-imperfection', category: 'spinning',
    titleBn: 'সুতার ইমপারফেকশন (IPI)', titleEn: 'Yarn Imperfection (IPI)',
    formulaBn: 'IPI = Thin + Thick + Neps (প্রতি km) • প্রতি 100 m = IPI / 10',
    formulaEn: 'IPI = Thin + Thick + Neps (per km) • per 100 m = IPI / 10',
    hasMainResult: false,
    inputs: [
      I('thin', 'থিন প্লেস', 'Thin Places', '/km', 40),
      I('thick', 'থিক প্লেস', 'Thick Places', '/km', 120),
      I('neps', 'নেপস', 'Neps', '/km', 180),
    ],
    compute: (v) => {
      const ipi = v.thin + v.thick + v.neps;
      return [
        r('IPI', 'IPI', ipi, '/km', 0),
        r('প্রতি 100 m ত্রুটি', 'Defects per 100 m', ipi / 10),
      ];
    },
  },
  {
    id: 'sp-roving', category: 'spinning',
    titleBn: 'রোভিং হাংক ও ববিন', titleEn: 'Roving Hank & Bobbin',
    formulaBn: 'Roving Hank = (Length × 453.6) / (840 × Weight)  •  Bobbin Wt (g) = Length / (840 × Ne) × 453.6',
    formulaEn: 'Roving Hank = (Length × 453.6) / (840 × Weight)  •  Bobbin Wt (g) = Length / (840 × Ne) × 453.6',
    hasMainResult: false,
    inputs: [
      I('weight', 'রোভিং ওজন', 'Roving Weight', 'g', 500),
      I('length', 'রোভিং দৈর্ঘ্য', 'Roving Length', 'yd', 1000),
      I('yarnLen', 'সুতার দৈর্ঘ্য', 'Yarn Length', 'yd', 1000),
      I('count', 'কাউন্ট', 'Count', 'Ne', 30),
    ],
    compute: (v) => [
      r('রোভিং হাংক', 'Roving Hank', SpinningFormulas.rovingHank(v.weight, v.length)),
      r('ববিন ওজন', 'Bobbin Weight', SpinningFormulas.bobbinWeightG(v.yarnLen, v.count), 'g'),
    ],
  },
  {
    id: 'sp-yarn-dia', category: 'spinning',
    titleBn: 'সুতার ডায়ামিটার', titleEn: 'Yarn Diameter',
    formulaBn: 'Dia (mm) = 0.907 / √Ne  •  Ne = (0.907 / Dia)²',
    formulaEn: 'Dia (mm) = 0.907 / √Ne  •  Ne = (0.907 / Dia)²',
    hasMainResult: false,
    inputs: [
      I('ne', 'কাউন্ট', 'Count', 'Ne', 30),
      I('dia', 'ডায়ামিটার', 'Diameter', 'mm', 0.166),
    ],
    compute: (v) => [
      r('সুতার ডায়ামিটার', 'Yarn Diameter', SpinningFormulas.yarnDiameterMm(v.ne), 'mm', 3),
      r('কাউন্ট (Ne)', 'Count (Ne)', SpinningFormulas.neFromDiameterMm(v.dia)),
    ],
  },
  {
    id: 'sp-traveler', category: 'spinning',
    titleBn: 'ট্র্যাভেলার স্পিড', titleEn: 'Traveler Speed',
    formulaBn: 'Speed (m/s) = π × Ring Dia (mm) × RPM / 60,000  •  m/min = π × Dia × RPM / 1000',
    formulaEn: 'Speed (m/s) = π × Ring Dia (mm) × RPM / 60,000  •  m/min = π × Dia × RPM / 1000',
    inputs: [
      I('rpm', 'স্পিন্ডল গতি', 'Spindle Speed', 'RPM', 18000),
      I('ringDia', 'রিং ডায়ামিটার', 'Ring Diameter', 'mm', 42),
    ],
    compute: (v) => {
      const ms = SpinningFormulas.travelerSpeedMs(v.rpm, v.ringDia);
      const limit = SpinningFormulas.travelerSpeedLimitMs;
      const limitStr = limit.toFixed(0);
      return [
        r('ট্র্যাভেলার স্পিড', 'Traveler Speed', SpinningFormulas.travelerSpeedMMin(v.rpm, v.ringDia), 'm/min', 0),
        r('ট্র্যাভেলার স্পিড', 'Traveler Speed', ms, 'm/s'),
        r(`সর্বোচ্চ RPM (${limitStr} m/s সীমায়)`, `Max RPM (at ${limitStr} m/s limit)`, SpinningFormulas.maxSpindleRpm(v.ringDia, limit), 'rpm', 0),
        rtb('সতর্কতা', 'Verdict',
          ms <= limit ? `নিরাপদ (≤ ${limitStr} m/s)` : 'সীমার বেশি — RPM বা রিং সাইজ কমান',
          ms <= limit ? `Safe (≤ ${limitStr} m/s)` : 'Over limit — reduce RPM or ring size'),
      ];
    },
  },
  {
    id: 'sp-yarn-cost', category: 'spinning',
    titleBn: 'সুতার কস্টিং', titleEn: 'Yarn Costing',
    formulaBn: 'Yarn Cost/kg = Cotton Price / (1 − Waste%) + Conversion + Overhead',
    formulaEn: 'Yarn Cost/kg = Cotton Price / (1 − Waste%) + Conversion + Overhead',
    hasMainResult: false,
    inputs: [
      I('cotton', 'কটন দাম', 'Cotton Price', 'per kg', 200),
      I('waste', 'ওয়েস্ট', 'Waste', '%', 8),
      I('conversion', 'কনভার্সন কস্ট', 'Conversion Cost', 'per kg', 40),
      I('overhead', 'ওভারহেড', 'Overhead', 'per kg', 10),
    ],
    compute: (v) => [
      r('সুতায় কটন কস্ট (প্রতি কেজি)', 'Cotton Cost in Yarn (per kg)', SpinningFormulas.cottonCostInYarn(v.cotton, v.waste)),
      r('সুতার কস্ট (প্রতি কেজি)', 'Yarn Cost (per kg)', SpinningFormulas.yarnCostPerKg(v.cotton, v.waste, v.conversion, v.overhead)),
    ],
  },
  {
    id: 'sp-sample-count', category: 'spinning',
    titleBn: 'স্যাম্পল কাউন্ট', titleEn: 'Yarn Sample Count',
    formulaBn: 'Tex = ওজন (g) × 1000 / দৈর্ঘ্য (m)  •  Ne = 590.5 / Tex  •  Denier = 9 × Tex  •  Nm = 1000 / Tex',
    formulaEn: 'Tex = Weight (g) × 1000 / Length (m)  •  Ne = 590.5 / Tex  •  Denier = 9 × Tex  •  Nm = 1000 / Tex',
    formulaNotesBn: ['Tex: ১০০০ মিটার সুতার ওজন (গ্রামে)', 'Ne (ইংরেজি কাউন্ট): ১ পাউন্ডে ৮৪০ গজের হাংক কয়টি', 'Denier: ৯০০০ মিটার সুতার ওজন (গ্রামে)', 'Nm: ১ গ্রাম সুতায় কত মিটার'],
    formulaNotesEn: ['Tex: weight in grams of 1000 m of yarn', 'Ne (English count): 840-yard hanks per pound', 'Denier: weight in grams of 9000 m of yarn', 'Nm: metres of yarn per gram'],
    hasMainResult: false,
    inputs: [
      I('length', 'স্যাম্পল দৈর্ঘ্য', 'Sample Length', 'm', 100),
      I('weight', 'স্যাম্পল ওজন', 'Sample Weight', 'g', 2),
    ],
    compute: (v) => {
      const c = SpinningFormulas.sampleCount(v.length, v.weight);
      return [
        r('কাউন্ট (Ne)', 'Count (Ne)', c.Ne),
        r('কাউন্ট (Tex)', 'Count (Tex)', c.Tex),
        r('কাউন্ট (Denier)', 'Count (Denier)', c.Denier, 'D', 0),
        r('কাউন্ট (Nm)', 'Count (Nm)', c.Nm),
      ];
    },
  },
  {
    id: 'sp-doubling', category: 'spinning',
    titleBn: 'ডাবলিং কাউন্ট', titleEn: 'Yarn Doubling',
    formulaBn: 'Ne: 1/R = 1/R1 + 1/R2  •  Tex/Denier: R = R1 + R2  •  শেয়ার = Tex অনুযায়ী',
    formulaEn: 'Ne: 1/R = 1/R1 + 1/R2  •  Tex/Denier: R = R1 + R2  •  Share by Tex',
    formulaNotesBn: ['পরোক্ষ পদ্ধতিতে (Ne, Nm) ডাবলিংয়ে কাউন্ট এভাবে মেলে', 'সরাসরি পদ্ধতিতে (Tex, Denier) কাউন্ট যোগ হয়', 'প্রতিটি সুতার ভর-অংশ তার Tex অনুযায়ী'],
    formulaNotesEn: ['Indirect systems (Ne, Nm) combine this way when doubled', 'Direct systems (Tex, Denier) simply add up', "Each component's mass share follows its Tex"],
    inputs: [
      I('ne1', 'প্রথম সুতার কাউন্ট', 'First Yarn Count', 'Ne', 30),
      I('ne2', 'দ্বিতীয় সুতার কাউন্ট', 'Second Yarn Count', 'Ne', 30),
    ],
    compute: (v) => {
      const res = SpinningFormulas.doublingResultantNe(v.ne1, v.ne2);
      const share1 = SpinningFormulas.doublingSharePct(v.ne1, v.ne2);
      return [
        r('রেজালট্যান্ট কাউন্ট (Ne)', 'Resultant Count (Ne)', res),
        r('রেজালট্যান্ট কাউন্ট (Tex)', 'Resultant Count (Tex)', SpinningFormulas.neToTex(res)),
        r('প্রথম সুতার শেয়ার', 'First Yarn Share', share1, '%'),
        r('দ্বিতীয় সুতার শেয়ার', 'Second Yarn Share', 100 - share1, '%'),
      ];
    },
  },

  // ── Weaving ──────────────────────────────────────────────────────────────
  {
    id: 'wv-gsm', category: 'weaving',
    titleBn: 'জিএসএম ও কভার ফ্যাক্টর', titleEn: 'GSM & Cover Factor',
    formulaBn: 'GSM = (EPI/WarpNe + PPI/WeftNe) × 23.25 × Crimp',
    formulaEn: 'GSM = (EPI/WarpNe + PPI/WeftNe) × 23.25 × Crimp',
    formulaNoteBn: 'GSM: প্রতি বর্গমিটার কাপড়ের ওজন (গ্রাম) — ক্রিম্প ফ্যাক্টর সুতার ঢেউয়ের জন্য',
    formulaNoteEn: 'GSM: fabric weight in grams per square metre — the crimp factor accounts for yarn waviness',
    inputs: [
      I('epi', 'EPI', 'EPI', '/inch', 100),
      I('warpNe', 'ওয়ার্প কাউন্ট', 'Warp Count', 'Ne', 30),
      I('ppi', 'PPI', 'PPI', '/inch', 80),
      I('weftNe', 'ওয়েফট কাউন্ট', 'Weft Count', 'Ne', 30),
      I('crimp', 'ক্রিম্প ফ্যাক্টর', 'Crimp Factor', '', 1.05),
      I('epd', 'প্রতি ডেন্টে সুতা', 'Ends per Dent', '', 2),
    ],
    compute: (v) => [
      r('জিএসএম', 'GSM', WeavingFormulas.gsm(v.epi, v.warpNe, v.ppi, v.weftNe, v.crimp), 'g/m²'),
      r('কভার ফ্যাক্টর', 'Cover Factor', WeavingFormulas.coverFactor(v.epi, v.warpNe, v.ppi, v.weftNe)),
      r('রিড কাউন্ট', 'Reed Count', WeavingFormulas.reedCount(v.epi, v.epd)),
    ],
  },
  {
    id: 'wv-dimension', category: 'weaving',
    titleBn: 'ওয়ার্প, ওয়েফট ও মাপ', titleEn: 'Warp, Weft & Dimensions',
    formulaBn: 'Width = Total Ends / EPI  •  Warp Wt (kg) = (EPI × W × L × 0.454) / (Ne × 840)',
    formulaEn: 'Width = Total Ends / EPI  •  Warp Wt (kg) = (EPI × W × L × 0.454) / (Ne × 840)',
    hasMainResult: false,
    inputs: [
      I('ends', 'মোট এন্ড সংখ্যা', 'Total Ends', '', 5000),
      I('epi', 'EPI', 'EPI', '/inch', 100),
      I('width', 'প্রস্থ', 'Width', 'in', 60),
      I('length', 'দৈর্ঘ্য', 'Length', 'yd', 100),
      I('warpNe', 'ওয়ার্প কাউন্ট', 'Warp Count', 'Ne', 30),
      I('ppi', 'PPI', 'PPI', '/inch', 80),
      I('weftNe', 'ওয়েফট কাউন্ট', 'Weft Count', 'Ne', 30),
      I('yarnLen', 'সুতার দৈর্ঘ্য', 'Yarn Length', 'cm', 105),
      I('fabricLen', 'কাপড়ের দৈর্ঘ্য', 'Fabric Length', 'cm', 100),
    ],
    compute: (v) => [
      r('কাপড়ের প্রস্থ (ইঞ্চি)', 'Cloth Width (inch)', WeavingFormulas.clothWidthInch(v.ends, v.epi), '"'),
      r('ওয়ার্প ওজন', 'Warp Weight', WeavingFormulas.warpWeightKg(v.epi, v.width, v.length, v.warpNe), 'kg'),
      r('ওয়েফট ওজন', 'Weft Weight', WeavingFormulas.weftWeightKg(v.ppi, v.width, v.length, v.weftNe), 'kg'),
      r('ক্রিম্প', 'Crimp', WeavingFormulas.crimpPct(v.yarnLen, v.fabricLen), '%'),
    ],
  },
  {
    id: 'wv-efficiency', category: 'weaving',
    titleBn: 'এফিশিয়েন্সি ও প্রডাকশন', titleEn: 'Efficiency & Production',
    formulaBn: 'Loom Eff% = Actual / Target × 100  •  Picks/min = Loom RPM × Eff% ÷ 100 (≤ Loom RPM)  •  Production (m/day) = (PPM × 60 × Hrs × Eff% ÷ 100) / PPI × 0.0254',
    formulaEn: 'Loom Eff% = Actual / Target × 100  •  Picks/min = Loom RPM × Eff% ÷ 100 (≤ Loom RPM)  •  Production (m/day) = (PPM × 60 × Hrs × Eff% ÷ 100) / PPI × 0.0254',
    formulaNoteBn: 'Eff% ÷ 100 দিয়ে ভগ্নাংশে নিন — Eff% = 90 সরাসরি বসালে Production ১০০ গুণ বেশি আসে (৮,২২৯.৬)।',
    formulaNoteEn: 'Divide Eff% by 100 first — plugging Eff% = 90 directly gives a production 100× too big (8,229.6).',
    hasMainResult: false,
    inputs: [
      I('actual', 'প্রকৃত প্রডাকশন', 'Actual Production', 'm/day', 90),
      I('target', 'লক্ষ্য প্রডাকশন', 'Target Production', 'm/day', 100),
      I('ppm', 'PPM', 'PPM', 'picks/min', 200),
      I('hours', 'ঘণ্টা/দিন', 'Hours/day', 'h', 24),
      I('ppi', 'PPI', 'PPI', '/inch', 80),
      I('rpm', 'লুম RPM', 'Loom RPM', '', 220),
    ],
    compute: (v) => {
      const eff = WeavingFormulas.loomEfficiency(v.actual, v.target);
      const results = [
        r('লুম এফিশিয়েন্সি', 'Loom Efficiency', eff, '%'),
        r('প্রডাকশন (মিটার/দিন)', 'Production (m/day)', WeavingFormulas.productionMeterDay(v.ppm, v.hours, eff, v.ppi), 'm'),
        r('পিকস/মিনিট', 'Picks/min', WeavingFormulas.picksPerMinute(v.rpm, eff)),
      ];
      if (eff > 100) {
        results.push(rtb('সতর্কতা', 'Warning',
          'এফিশিয়েন্সি ১০০%-এর বেশি — পিকস/মিনিট লুম RPM-এ সীমাবদ্ধ',
          'Efficiency over 100% — picks/min capped at loom RPM'));
      }
      return results;
    },
  },
  {
    id: 'wv-reed', category: 'weaving',
    titleBn: 'রিড ও EPI', titleEn: 'Reed & EPI',
    formulaBn: 'EPI = Reed × Ends/Dent  •  Reed Width = Cloth Width × (1 + Crimp%)',
    formulaEn: 'EPI = Reed × Ends/Dent  •  Reed Width = Cloth Width × (1 + Crimp%)',
    hasMainResult: false,
    inputs: [
      I('reed', 'রিড কাউন্ট', 'Reed Count', '', 50),
      I('epd', 'প্রতি ডেন্টে সুতা', 'Ends per Dent', '', 2),
      I('width', 'কাপড়ের প্রস্থ', 'Cloth Width', 'in', 60),
      I('crimp', 'ক্রিম্প', 'Crimp', '%', 5),
    ],
    compute: (v) => [
      r('EPI', 'EPI', WeavingFormulas.epiFromReed(v.reed, v.epd)),
      r('রিড প্রস্থ (ইঞ্চি)', 'Reed Width (inch)', WeavingFormulas.reedWidth(v.width, v.crimp), '"'),
    ],
  },
  {
    id: 'wv-roll', category: 'weaving',
    titleBn: 'রোল লেংথ ও ওজন', titleEn: 'Roll Length & Weight',
    formulaBn: 'Length (m) = Weight (kg) × 1000 / (GSM × Width)  •  oz/yd² = GSM / 33.906',
    formulaEn: 'Length (m) = Weight (kg) × 1000 / (GSM × Width)  •  oz/yd² = GSM / 33.906',
    formulaNoteBn: 'রোলের ওজন ও GSM জানলে তার দৈর্ঘ্য বের হয়; oz/yd² হলো GSM-এর ইম্পেরিয়াল রূপ',
    formulaNoteEn: 'Roll weight and GSM give its length; oz/yd² is the imperial form of GSM',
    inputs: [
      I('weight', 'রোল ওজন', 'Roll Weight', 'kg', 100),
      I('gsm', 'GSM', 'GSM', 'g/m²', 180),
      I('width', 'প্রস্থ', 'Width', 'm', 1.5),
    ],
    compute: (v) => [
      r('রোল লেংথ', 'Roll Length', WeavingFormulas.rollLengthM(v.weight, v.gsm, v.width), 'm'),
      r('রোল লেংথ (গজ)', 'Roll Length (yards)', UnitConverters.metersToYards(WeavingFormulas.rollLengthM(v.weight, v.gsm, v.width)), 'yd'),
      r('ওজন', 'Weight', WeavingFormulas.ozPerSqYard(v.gsm), 'oz/yd²'),
    ],
  },
  {
    id: 'wv-jacquard-size', category: 'weaving',
    titleBn: 'জ্যাকার্ড ডিজাইন সাইজ', titleEn: 'Jacquard Design Size',
    formulaBn: 'মোট এন্ড = Ends/cm × প্রস্থ  •  রিপিট প্রস্থ = Ends/Repeat ÷ Ends/cm  •  ব্যবহার% = মোট এন্ড / হুক × 100',
    formulaEn: 'Total Ends = Ends/cm × Width  •  Repeat Width = Ends/Repeat ÷ Ends/cm  •  Utilisation% = Total Ends / Hooks × 100',
    hasMainResult: false,
    inputs: [
      I('hooks', 'হুক সংখ্যা', 'Hooks Available', '', 6144),
      I('epc', 'Ends/cm', 'Ends per cm', '', 40),
      I('width', 'কাপড়ের প্রস্থ', 'Fabric Width', 'cm', 150),
      I('repeats', 'প্রস্থে রিপিট সংখ্যা', 'Repeats Across Width', '', 4),
      I('memory', 'প্যাটার্ন মেমরি', 'Pattern Memory', 'picks', 20000),
      I('ppc', 'Picks/cm', 'Picks per cm', '', 30),
    ],
    compute: (v) => {
      const ends = WeavingFormulas.jacquardTotalEnds(v.epc, v.width);
      const perRepeat = WeavingFormulas.jacquardEndsPerRepeat(ends, v.repeats);
      return [
        r('মোট এন্ড', 'Total Ends', ends, '', 0),
        r('প্রতি রিপিটে এন্ড', 'Ends per Repeat', perRepeat, '', 0),
        r('রিপিট প্রস্থ', 'Repeat Width', WeavingFormulas.jacquardRepeatWidthCm(perRepeat, v.epc), 'cm'),
        r('হুক ব্যবহার', 'Hook Utilisation', WeavingFormulas.jacquardHookUtilisationPct(ends, v.hooks), '%'),
        r('অতিরিক্ত হুক', 'Spare Hooks', WeavingFormulas.jacquardSpareHooks(v.hooks, ends), '', 0),
        r('সর্বোচ্চ রিপিট উচ্চতা', 'Max Repeat Height', WeavingFormulas.jacquardMaxRepeatHeightCm(v.memory, v.ppc), 'cm'),
      ];
    },
  },
  {
    id: 'wv-jacquard-harness', category: 'weaving',
    titleBn: 'জ্যাকার্ড হারনেস ফ্যাক্টর', titleEn: 'Jacquard Harness Factors',
    formulaBn: 'লুমে রিপিট প্রস্থ = হুক / হারনেস সেট  •  ফিনিশড প্রস্থ = লুম প্রস্থ × (1 − সংকোচন%)  •  রিপিট = প্রস্থ / রিপিট প্রস্থ',
    formulaEn: 'Repeat Width in Loom = Hooks in Tie / Harness Sett  •  Finished Width = Loom Width × (1 − Contraction%)  •  Repeats = Width / Repeat Width',
    hasMainResult: false,
    inputs: [
      I('hooks', 'টাই-তে হুক সংখ্যা', 'Hooks in Tie', '', 400),
      I('sett', 'হারনেস সেট', 'Harness Sett', 'cords/cm', 40),
      I('contraction', 'সংকোচন', 'Contraction', '%', 10),
      I('width', 'কাপড়ের প্রস্থ', 'Fabric Width', 'cm', 150),
      I('epc', 'Ends/cm', 'Ends per cm', '', 40),
    ],
    compute: (v) => {
      const loom = WeavingFormulas.harnessRepeatWidthLoomCm(v.hooks, v.sett);
      const ends = WeavingFormulas.jacquardTotalEnds(v.epc, v.width);
      return [
        r('লুমে রিপিট প্রস্থ', 'Repeat Width in Loom', loom, 'cm'),
        r('ফিনিশড রিপিট প্রস্থ', 'Finished Repeat Width', WeavingFormulas.harnessFinishedRepeatWidthCm(loom, v.contraction), 'cm'),
        r('প্রস্থে রিপিট (হারনেস কর্ড/নেক কর্ড)', 'Repeats Across (harness cords per neck cord)', WeavingFormulas.harnessRepeatsAcross(v.width, loom), '', 0),
        r('মোট এন্ড', 'Total Ends', ends, '', 0),
        r('মোট হারনেস কর্ড', 'Total Harness Cords', ends, '', 0),
      ];
    },
  },
  {
    id: 'wv-fabric-compare', category: 'weaving',
    titleBn: 'ফ্যাব্রিক স্পেসিফিকেশন তুলনা', titleEn: 'Fabric Specification Comparison',
    formulaBn: 'Cover Factor = EPI/√WarpNe + PPI/√WeftNe  •  পার্থক্য% = (B − A) / A × 100',
    formulaEn: 'Cover Factor = EPI/√WarpNe + PPI/√WeftNe  •  Difference% = (B − A) / A × 100',
    hasMainResult: false,
    inputs: [
      I('gsmA', 'A — GSM', 'A — GSM', 'g/m²', 180),
      I('epiA', 'A — EPI', 'A — EPI', '/inch', 100),
      I('ppiA', 'A — PPI', 'A — PPI', '/inch', 80),
      I('warpA', 'A — ওয়ার্প কাউন্ট', 'A — Warp Count', 'Ne', 30),
      I('weftA', 'A — ওয়েফট কাউন্ট', 'A — Weft Count', 'Ne', 30),
      I('gsmB', 'B — GSM', 'B — GSM', 'g/m²', 200),
      I('epiB', 'B — EPI', 'B — EPI', '/inch', 120),
      I('ppiB', 'B — PPI', 'B — PPI', '/inch', 90),
      I('warpB', 'B — ওয়ার্প কাউন্ট', 'B — Warp Count', 'Ne', 40),
      I('weftB', 'B — ওয়েফট কাউন্ট', 'B — Weft Count', 'Ne', 40),
    ],
    compute: (v) => {
      const cfA = WeavingFormulas.coverFactor(v.epiA, v.warpA, v.ppiA, v.weftA);
      const cfB = WeavingFormulas.coverFactor(v.epiB, v.warpB, v.ppiB, v.weftB);
      const gsmDiff = (v.gsmB - v.gsmA) / v.gsmA * 100;
      const cfDiff = (cfB - cfA) / cfA * 100;
      return [
        r('A — কভার ফ্যাক্টর', 'A — Cover Factor', cfA),
        r('B — কভার ফ্যাক্টর', 'B — Cover Factor', cfB),
        r('GSM পার্থক্য', 'GSM Difference', gsmDiff, '%'),
        r('কভার ফ্যাক্টর পার্থক্য', 'Cover Factor Difference', cfDiff, '%'),
        rtb('ভারী কাপড়', 'Heavier Fabric',
          v.gsmB >= v.gsmA ? 'B (ভারী)' : 'A (ভারী)',
          v.gsmB >= v.gsmA ? 'B (heavier)' : 'A (heavier)'),
        rtb('ঘন কাপড়', 'Denser Fabric', cfB >= cfA ? 'B (ঘন)' : 'A (ঘন)', cfB >= cfA ? 'B (denser)' : 'A (denser)'),
      ];
    },
  },
  // ── Knitting ─────────────────────────────────────────────────────────────
  {
    id: 'kn-gsm', category: 'knitting',
    titleBn: 'জিএসএম ও লুপ ডেনসিটি', titleEn: 'GSM & Loop Density',
    formulaBn: 'GSM = (WPI × CPI × SL(mm) × Tex × 1550) / 10⁶  •  WPI/CPI প্রতি ইঞ্চিতে',
    formulaEn: 'GSM = (WPI × CPI × SL(mm) × Tex × 1550) / 10⁶  •  WPI/CPI per inch',
    formulaNoteBn: 'GSM: লুপের ঘনত্ব, স্টিচ লেংথ ও সুতার Tex থেকে কাপড়ের ওজন',
    formulaNoteEn: 'GSM: fabric weight from loop density, stitch length and yarn Tex',
    inputs: [
      I('wpi', 'WPI', 'WPI', '/inch', 22),
      I('cpi', 'CPI', 'CPI', '/inch', 28),
      I('sl', 'স্টিচ লেংথ', 'Stitch Length', 'cm', 0.28),
      I('tex', 'সুতার Tex', 'Yarn Tex', '', 20),
    ],
    compute: (v) => [
      r('জিএসএম', 'GSM', KnittingFormulas.gsm(v.wpi, v.cpi, v.sl, v.tex), 'g/m²'),
      r('সুতা/বর্গমিটার', 'Yarn per m²', KnittingFormulas.yarnPerSqM(v.wpi, v.cpi, v.sl), 'm', 0),
      r('লুপ ডেনসিটি', 'Loop Density', KnittingFormulas.loopDensity(v.wpi, v.cpi), '/cm²'),
      r('টাইটনেস ফ্যাক্টর', 'Tightness Factor', KnittingFormulas.tightnessFactor(v.tex, v.sl)),
    ],
  },
  {
    id: 'kn-production', category: 'knitting',
    titleBn: 'প্রডাকশন ও কনসাম্পশন', titleEn: 'Production & Consumption',
    formulaBn: 'Kg/shift = (RPM × 60 × Hrs × Feeders × Needles × SL × Tex × Eff%) / 10⁸  •  Needles = Dia × Gauge × π',
    formulaEn: 'Kg/shift = (RPM × 60 × Hrs × Feeders × Needles × SL × Tex × Eff%) / 10⁸  •  Needles = Dia × Gauge × π',
    inputs: [
      I('rpm', 'RPM', 'RPM', '', 25),
      I('feeders', 'ফিডার সংখ্যা', 'Feeders', '', 72),
      I('dia', 'মেশিন ডায়া', 'Machine Diameter', 'in', 30),
      I('gauge', 'গেজ', 'Gauge', '', 24),
      I('sl', 'স্টিচ লেংথ', 'Stitch Length', 'cm', 0.28),
      I('tex', 'সুতার Tex', 'Yarn Tex', '', 20),
      I('eff', 'এফিশিয়েন্সি', 'Efficiency', '%', 85),
      I('hours', 'ঘণ্টা/শিফট', 'Hours/shift', '', 12),
      I('fabricKg', 'কাপড়ের ওজন', 'Fabric Weight', 'kg', 100),
      I('waste', 'ওয়েস্ট', 'Waste', '%', 5),
    ],
    compute: (v) => [
      r('প্রডাকশন (কেজি/শিফট)', 'Production (kg/shift)',
        KnittingFormulas.productionKgShift(v.rpm, v.feeders, Math.round(v.dia * v.gauge * 3.1416), v.sl, v.tex, v.hours, v.eff), 'kg'),
      r('ইয়ার্ন কনসাম্পশন', 'Yarn Consumption', KnittingFormulas.yarnConsumptionKg(v.fabricKg, v.waste), 'kg'),
    ],
  },
  {
    id: 'kn-single-jersey', category: 'knitting',
    titleBn: 'সিঙ্গেল জার্সি প্রডাকশন', titleEn: 'Single Jersey Production',
    formulaBn: 'Needles = Dia × Gauge × π  •  Kg/shift = (Needles × SL × RPM × Eff% × Feeders × Hrs × 60) / (1693517 × Ne)',
    formulaEn: 'Needles = Dia × Gauge × π  •  Kg/shift = (Needles × SL × RPM × Eff% × Feeders × Hrs × 60) / (1693517 × Ne)',
    hasMainResult: false,
    inputs: [
      I('dia', 'ডায়া', 'Diameter', 'in', 30),
      I('gauge', 'গেজ', 'Gauge', '', 24),
      I('rpm', 'RPM', 'RPM', '', 25),
      I('sl', 'স্টিচ লেংথ', 'Stitch Length', 'mm', 2.8),
      I('ne', 'ইয়ার্ন কাউন্ট', 'Yarn Count', 'Ne', 30),
      I('eff', 'এফিশিয়েন্সি', 'Efficiency', '%', 85),
      I('feeders', 'ফিডার সংখ্যা', 'Feeders', '', 90),
      I('hours', 'ঘণ্টা/শিফট', 'Hours/shift', '', 12),
    ],
    compute: (v) => {
      const res = KnittingFormulas.singleJerseyProduction(v.dia, v.gauge, v.rpm, v.sl, v.ne, v.eff, v.feeders, v.hours);
      return [
        r('নিডল সংখ্যা', 'Needles', res.needles, '', 0),
        r('প্রডাকশন (কেজি/ঘণ্টা)', 'Production (kg/hr)', res.kgHr, 'kg'),
        r('প্রডাকশন (কেজি/শিফট)', 'Production (kg/shift)', res.kgShift, 'kg'),
      ];
    },
  },
  {
    id: 'kn-fabric', category: 'knitting',
    titleBn: 'ফ্যাব্রিক প্রপার্টি', titleEn: 'Fabric Properties',
    formulaBn: 'Tex = (GSM × 64.52) / (WPI × CPI × SL)  •  Ne = 590.5 / Tex',
    formulaEn: 'Tex = (GSM × 64.52) / (WPI × CPI × SL)  •  Ne = 590.5 / Tex',
    inputs: [
      I('gsm', 'GSM', 'GSM', 'g/m²', 180),
      I('wpi', 'WPI', 'WPI', '/inch', 22),
      I('cpi', 'CPI', 'CPI', '/inch', 28),
      I('sl', 'স্টিচ লেংথ', 'Stitch Length', 'cm', 0.28),
      I('shrink', 'শ্রিংকেজ', 'Shrinkage', '%', 5),
      I('width', 'ফাইনাল প্রস্থ', 'Final Width', 'cm', 150),
    ],
    compute: (v) => {
      const grade = TtqcFormulas.fabricGradeByGsm(v.gsm);
      return [
        r('সুতার Tex', 'Yarn Tex', KnittingFormulas.yarnTexFromGsm(v.gsm, v.wpi, v.cpi, v.sl)),
        r('সুতার Ne', 'Yarn Ne', KnittingFormulas.yarnNeFromGsm(v.gsm, v.wpi, v.cpi, v.sl)),
        r('গ্রে প্রস্থ', 'Grey Width', KnittingFormulas.shrinkageAllowance(v.width, v.shrink), 'cm'),
        rtb('ফ্যাব্রিক গ্রেড', 'Fabric Grade', fabricGradeBn(grade), grade),
      ];
    },
  },
  {
    id: 'kn-machine', category: 'knitting',
    titleBn: 'নিটিং মেশিন প্রডাকশন', titleEn: 'Knitting Machine Production',
    formulaBn: 'Yards/hr = (RPM × Feeders × 60) / (CPI × 36)  •  lb/hr = (RPM × Feeders × Needles × SL × 60) / (36 × 840 × Ne)',
    formulaEn: 'Yards/hr = (RPM × Feeders × 60) / (CPI × 36)  •  lb/hr = (RPM × Feeders × Needles × SL × 60) / (36 × 840 × Ne)',
    inputs: [
      I('rpm', 'RPM', 'RPM', '', 25),
      I('feeders', 'ফিডার সংখ্যা', 'Feeders', '', 72),
      I('cpi', 'CPI', 'CPI', '/inch', 28),
      I('needles', 'নিডল সংখ্যা', 'Needles', '', 2262),
      I('sl', 'স্টিচ লেংথ', 'Stitch Length', 'in', 0.11),
      I('ne', 'ইয়ার্ন কাউন্ট', 'Yarn Count', 'Ne', 30),
      I('wpi', 'WPI', 'WPI', '/inch', 22),
    ],
    compute: (v) => [
      r('প্রডাকশন (গজ/ঘণ্টা)', 'Production (yards/hour)', KnittingFormulas.yardsPerHour(v.rpm, v.feeders, v.cpi), 'yd/hr'),
      r('প্রডাকশন (পাউন্ড/ঘণ্টা)', 'Production (lb/hour)', KnittingFormulas.poundsPerHour(v.rpm, v.feeders, v.needles, v.sl, v.ne), 'lb/hr'),
      r('কাপড়ের প্রস্থ (ইঞ্চি)', 'Fabric Width (inch)', KnittingFormulas.fabricWidthInch(v.needles, v.wpi), '"'),
    ],
  },
  {
    id: 'kn-course', category: 'knitting',
    titleBn: 'স্টিচ লেংথ (কোর্স লেংথ থেকে)', titleEn: 'Stitch Length from Course Length',
    formulaBn: 'SL (mm) = Course Length (m) × 1000 / Needles',
    formulaEn: 'SL (mm) = Course Length (m) × 1000 / Needles',
    hasMainResult: false,
    inputs: [
      I('course', 'কোর্স লেংথ', 'Course Length', 'm', 6.33),
      I('needles', 'নিডল সংখ্যা', 'Needles', '', 2262),
      I('sl', 'স্টিচ লেংথ', 'Stitch Length', 'mm', 2.8),
    ],
    compute: (v) => [
      r('স্টিচ লেংথ', 'Stitch Length', KnittingFormulas.stitchLengthMmFromCourse(v.course, v.needles), 'mm', 3),
      r('কোর্স লেংথ', 'Course Length', KnittingFormulas.courseLengthM(v.sl, v.needles), 'm'),
    ],
  },

  // ── Dyeing ───────────────────────────────────────────────────────────────
  {
    id: 'dy-liquor', category: 'dyeing',
    titleBn: 'লিকার রেশিও ও লবণ', titleEn: 'Liquor Ratio & Salt',
    formulaBn: 'LR = Water (L) / Fabric (kg)  •  Water Required = Fabric × Target LR  •  Salt (g) = Water (L) × 40–120 (শেড অনুযায়ী)',
    formulaEn: 'LR = Water (L) / Fabric (kg)  •  Water Required = Fabric × Target LR  •  Salt (g) = Water (L) × 40–120 (by shade)',
    formulaNoteBn: 'লিকার রেশিও: প্রতি কেজি কাপড়ে কত লিটার পানি; লবণ শেড অনুযায়ী প্রতি লিটারে ৪০–১২০ গ্রাম; টার্গেট LR দিলে ওই ব্যাচে কত পানি লাগবে তা বের হয়',
    formulaNoteEn: 'Liquor ratio: litres of water per kg of fabric; salt is 40–120 g per litre by shade; set a target LR to see how much water a batch needs',
    inputs: [
      I('water', 'পানি', 'Water', 'L', 1000),
      I('fabric', 'কাপড়', 'Fabric', 'kg', 100),
      I('targetLr', 'টার্গেট লিকার রেশিও', 'Target Liquor Ratio', '', 8),
      I('shade', 'শেড', 'Shade', '%', 1.5),
    ],
    compute: (v) => [
      r('লিকার রেশিও', 'Liquor Ratio', DyeingFormulas.liquorRatio(v.water, v.fabric), ':1'),
      r('পানি লাগবে', 'Water Required', DyeingFormulas.waterLiters(v.fabric, v.targetLr ?? 8.0), 'L'),
      r('লবণ ডোজ', 'Salt Dosage', DyeingFormulas.saltDosage(v.water, v.shade), 'g'),
    ],
  },
  {
    id: 'dy-chemical', category: 'dyeing',
    titleBn: 'কেমিক্যাল ডোজিং', titleEn: 'Chemical Dosing',
    formulaBn: 'Dosing (g/L) = Chemical (g) / Water (L)  •  Dose (g) = OWF% × Fabric (kg) × 10',
    formulaEn: 'Dosing (g/L) = Chemical (g) / Water (L)  •  Dose (g) = OWF% × Fabric (kg) × 10',
    hasMainResult: false,
    inputs: [
      I('chem', 'কেমিক্যাল', 'Chemical', 'g', 500),
      I('water', 'পানি', 'Water', 'L', 1000),
      I('fabric', 'কাপড়', 'Fabric', 'kg', 100),
      I('owf', 'OWF', 'OWF', '%', 2),
      I('density', 'ডেনসিটি', 'Density', 'g/ml', 1.2),
      I('lr', 'লিকার রেশিও', 'Liquor Ratio', '', 10),
    ],
    compute: (v) => [
      r('কনসেন্ট্রেশন', 'Concentration', DyeingFormulas.chemConc(v.chem, v.water), 'g/L'),
      r('ডোজ', 'Dosage', DyeingFormulas.dosageMl(v.density, v.owf, v.fabric), 'ml'),
      r('কেমিক্যাল ডোজিং', 'Chemical Dosing', DyeingFormulas.chemDosing(v.owf, v.fabric), 'g'),
      r('অক্সিলিয়ারি', 'Auxiliary', DyeingFormulas.auxiliaryKg(v.owf, v.fabric), 'kg'),
    ],
  },
  {
    id: 'dy-recipe', category: 'dyeing',
    titleBn: 'রেসিপি স্কেলিং ও ব্যাচ', titleEn: 'Recipe Scaling & Batch',
    formulaBn: 'Dye (kg) = Fabric × OWF% / 100  •  New = Chemical × New Batch / Old Batch  •  Soda Ash (g) = Soda (g/L) × Fabric (kg) × LR',
    formulaEn: 'Dye (kg) = Fabric × OWF% / 100  •  New = Chemical × New Batch / Old Batch  •  Soda Ash (g) = Soda (g/L) × Fabric (kg) × LR',
    inputs: [
      I('owf', 'ডাই OWF', 'Dye OWF', '%', 2),
      I('fabric', 'কাপড়', 'Fabric', 'kg', 100),
      I('chem', 'কেমিক্যাল', 'Chemical', 'g', 500),
      I('oldBatch', 'পুরনো ব্যাচ', 'Old Batch', 'kg', 100),
      I('newBatch', 'নতুন ব্যাচ', 'New Batch', 'kg', 250),
      I('lr', 'লিকার রেশিও', 'Liquor Ratio', '', 10),
      I('sodaGL', 'সোডা অ্যাশ ডোজ', 'Soda Ash Dose', 'g/L', 15),
    ],
    compute: (v) => [
      r('ডাই লাগবে', 'Dye Required', DyeingFormulas.dyeQuantityKg(v.owf, v.fabric), 'kg'),
      r('নতুন ব্যাচে কেমিক্যাল', 'Chemical for New Batch', DyeingFormulas.recipeScaling(v.chem, v.oldBatch, v.newBatch), 'g'),
      r('সোডা অ্যাশ', 'Soda Ash', DyeingFormulas.sodaAshFromBath(v.sodaGL ?? 15.0, v.fabric, v.lr ?? 10.0), 'g'),
    ],
  },
  {
    id: 'dy-bath', category: 'dyeing',
    titleBn: 'ডাই বাথ ভলিউম ও ডাইলিউশন', titleEn: 'Dye Bath Volume & Dilution',
    formulaBn: 'Volume (L) = π × (D/2)² × L × 1000  •  V2 = V1 × C1 / C2',
    formulaEn: 'Volume (L) = π × (D/2)² × L × 1000  •  V2 = V1 × C1 / C2',
    hasMainResult: false,
    inputs: [
      I('length', 'বাথ দৈর্ঘ্য', 'Bath Length', 'm', 2),
      I('dia', 'বাথ ডায়ামিটার', 'Bath Diameter', 'm', 1),
      I('v1', 'V1', 'V1', 'L', 10),
      I('c1', 'C1', 'C1', 'g/L', 5),
      I('c2', 'C2', 'C2', 'g/L', 1),
    ],
    compute: (v) => [
      r('বাথ ভলিউম', 'Bath Volume', DyeingFormulas.winchVolume(v.length, v.dia), 'L'),
      r('ডাইলিউটেড ভলিউম V2', 'Diluted Volume V2', DyeingFormulas.dilution(v.v1, v.c1, v.c2), 'L'),
    ],
  },
  {
    id: 'dy-shade', category: 'dyeing',
    titleBn: 'OWF% ও ফিক্সেশন', titleEn: 'OWF% & Fixation',
    formulaBn: 'OWF% = Dye (g) / (Fabric (kg) × 1000) × 100  •  Fixation% = (Dyed − Washed out) / Dyed × 100',
    formulaEn: 'OWF% = Dye (g) / (Fabric (kg) × 1000) × 100  •  Fixation% = (Dyed − Washed out) / Dyed × 100',
    hasMainResult: false,
    inputs: [
      I('dye', 'ডাই ওজন', 'Dye Weight', 'g', 2000),
      I('fabric', 'কাপড়', 'Fabric', 'kg', 100),
      I('dyed', 'ডাইড (একক)', 'Dyed (units)', '', 95),
      I('washed', 'ধোয়ার পর বেরিয়েছে', 'Washed Out', '', 5),
    ],
    compute: (v) => [
      r('OWF', 'OWF', DyeingFormulas.owfPercent(v.dye, v.fabric), '%'),
      r('ফিক্সেশন', 'Fixation', DyeingFormulas.fixationPct(v.dyed, v.washed), '%'),
    ],
  },
  {
    id: 'dy-deltae', category: 'dyeing',
    titleBn: 'রঙের পার্থক্য ΔE', titleEn: 'Colour Difference ΔE',
    formulaBn: 'ΔE*ab = √(ΔL² + Δa² + Δb²) • ΔL = L₂ − L₁, Δa = a₂ − a₁, Δb = b₂ − b₁ (CIE76)',
    formulaEn: 'ΔE*ab = √(ΔL² + Δa² + Δb²) • ΔL = L₂ − L₁, Δa = a₂ − a₁, Δb = b₂ − b₁ (CIE76)',
    hasMainResult: false,
    inputs: [
      I('l1', 'স্ট্যান্ডার্ড L*', 'Standard L*', '', 50),
      I('a1', 'স্ট্যান্ডার্ড a*', 'Standard a*', '', 20),
      I('b1', 'স্ট্যান্ডার্ড b*', 'Standard b*', '', 30),
      I('l2', 'স্যাম্পল L*', 'Sample L*', '', 48),
      I('a2', 'স্যাম্পল a*', 'Sample a*', '', 23),
      I('b2', 'স্যাম্পল b*', 'Sample b*', '', 27),
    ],
    compute: (v) => {
      const dl = v.l2 - v.l1;
      const da = v.a2 - v.a1;
      const db = v.b2 - v.b1;
      return [
        r('ΔL', 'ΔL', dl),
        r('Δa', 'Δa', da),
        r('Δb', 'Δb', db),
        r('মোট পার্থক্য ΔE*ab', 'Total Difference ΔE*ab', Math.sqrt(dl * dl + da * da + db * db)),
      ];
    },
  },
  {
    id: 'dy-cost', category: 'dyeing',
    titleBn: 'ডাই ও কেমিক্যাল কস্ট', titleEn: 'Dye & Chemical Cost',
    formulaBn: 'Dye (kg) = Fabric × OWF% / 100  •  Chem (kg) = Dose (g/L) × LR × Fabric / 1000',
    formulaEn: 'Dye (kg) = Fabric × OWF% / 100  •  Chem (kg) = Dose (g/L) × LR × Fabric / 1000',
    hasMainResult: false,
    inputs: [
      I('fabric', 'কাপড়', 'Fabric', 'kg', 100),
      I('owf', 'ডাই OWF', 'Dye OWF', '%', 2),
      I('dyePrice', 'ডাই দাম', 'Dye Price', 'per kg', 800),
      I('dose', 'কেমিক্যাল ডোজ', 'Chemical Dose', 'g/L', 60),
      I('lr', 'লিকার রেশিও', 'Liquor Ratio', '', 10),
      I('chemPrice', 'কেমিক্যাল দাম', 'Chemical Price', 'per kg', 50),
    ],
    compute: (v) => {
      const dyeKg = DyeingFormulas.dyeQuantityKg(v.owf, v.fabric);
      const dyeCost = DyeingFormulas.dyeCostTotal(v.fabric, v.owf, v.dyePrice);
      const chemKg = DyeingFormulas.chemQtyKg(v.dose, v.lr, v.fabric);
      const chemCost = DyeingFormulas.chemCostTotal(v.dose, v.lr, v.fabric, v.chemPrice);
      return [
        r('ডাই লাগবে', 'Dye Required', dyeKg, 'kg'),
        r('ডাই কস্ট', 'Dye Cost', dyeCost),
        r('কেমিক্যাল লাগবে', 'Chemical Required', chemKg, 'kg'),
        r('কেমিক্যাল কস্ট', 'Chemical Cost', chemCost),
        r('মোট কস্ট', 'Total Cost', dyeCost + chemCost),
        r('কস্ট (প্রতি কেজি কাপড়)', 'Cost (per kg fabric)', (dyeCost + chemCost) / v.fabric),
      ];
    },
  },

  // ── Garments ─────────────────────────────────────────────────────────────
  {
    id: 'gm-efficiency', category: 'garments',
    titleBn: 'লাইন ও অপারেটর এফিশিয়েন্সি', titleEn: 'Line & Operator Efficiency',
    formulaBn: 'Line Eff% = (Output × SMV) / (Workers × Minutes) × 100',
    formulaEn: 'Line Eff% = (Output × SMV) / (Workers × Minutes) × 100',
    hasMainResult: false,
    inputs: [
      I('smv', 'SMV', 'SMV', 'min', 12),
      I('workers', 'শ্রমিক সংখ্যা', 'Workers', '', 30),
      I('minutes', 'কাজের মিনিট', 'Working Minutes', '', 480),
      I('target', 'টার্গেট এফিশিয়েন্সি', 'Target Efficiency', '%', 70),
      I('actual', 'প্রকৃত আউটপুট', 'Actual Output', '', 900),
      I('targetOut', 'লক্ষ্য আউটপুট', 'Target Output', '', 1000),
    ],
    compute: (v) => [
      r('লাইন এফিশিয়েন্সি', 'Line Efficiency', GarmentsFormulas.lineEfficiency(v.smv, v.workers, v.minutes, v.actual), '%'),
      r('টার্গেট আউটপুট', 'Target Output', GarmentsFormulas.targetOutput(v.workers, v.minutes, v.target, v.smv), 'pcs', 0),
      r('অপারেটর এফিশিয়েন্সি', 'Operator Efficiency', GarmentsFormulas.operatorEfficiency(v.actual, v.targetOut), '%'),
      r('পিস/ঘণ্টা', 'Pieces/hour', GarmentsFormulas.piecesPerHour(v.smv)),
    ],
  },
  {
    id: 'gm-consumption', category: 'garments',
    titleBn: 'ফ্যাব্রিক কনসাম্পশন ও মার্কার', titleEn: 'Fabric Consumption & Marker',
    formulaBn: 'Consumption (kg) = (L+Allow) × (W+Allow) × GSM / 10,000,000',
    formulaEn: 'Consumption (kg) = (L+Allow) × (W+Allow) × GSM / 10,000,000',
    formulaNoteBn: 'এক পিস পোশাকে কত কাপড় লাগবে (অ্যালাউন্সসহ); মার্কার এফিশিয়েন্সি: প্যাটার্ন কতটা জায়গা ব্যবহার করেছে',
    formulaNoteEn: 'Fabric needed for one piece (with allowances); marker efficiency is how much of the marker the pattern uses',
    inputs: [
      I('length', 'দৈর্ঘ্য', 'Length', 'cm', 70),
      I('width', 'প্রস্থ', 'Width', 'cm', 55),
      I('allowL', 'দৈর্ঘ্য অ্যালাউন্স', 'Length Allowance', 'cm', 5),
      I('allowW', 'প্রস্থ অ্যালাউন্স', 'Width Allowance', 'cm', 5),
      I('gsm', 'GSM', 'GSM', 'g/m²', 180),
      I('pattern', 'প্যাটার্ন এরিয়া', 'Pattern Area', '', 85),
      I('marker', 'মার্কার এরিয়া', 'Marker Area', '', 100),
    ],
    compute: (v) => [
      r('ফ্যাব্রিক কনসাম্পশন (কেজি/পিস)', 'Fabric Consumption (kg/pc)',
        GarmentsFormulas.fabricConsumption(v.length, v.width, v.allowL, v.allowW, v.gsm), 'kg', 4),
      r('মার্কার এফিশিয়েন্সি', 'Marker Efficiency', GarmentsFormulas.markerEfficiency(v.pattern, v.marker), '%'),
    ],
  },
  {
    id: 'gm-target', category: 'garments',
    titleBn: 'টার্গেট, কস্ট ও WIP', titleEn: 'Targets, Cost & WIP',
    formulaBn: 'Daily Target = (Workers × Hrs × 60 × Eff%) / SMV  •  CMT = Cutting + Sewing + Finishing',
    formulaEn: 'Daily Target = (Workers × Hrs × 60 × Eff%) / SMV  •  CMT = Cutting + Sewing + Finishing',
    hasMainResult: false,
    inputs: [
      I('workers', 'শ্রমিক সংখ্যা', 'Workers', '', 30),
      I('hours', 'ঘণ্টা/দিন', 'Hours/day', '', 8),
      I('smv', 'SMV', 'SMV', 'min', 12),
      I('eff', 'এফিশিয়েন্সি', 'Efficiency', '%', 70),
      I('cutting', 'কাটিং কস্ট', 'Cutting Cost', '', 5),
      I('sewing', 'সেলাই কস্ট', 'Sewing Cost', '', 15),
      I('finishing', 'ফিনিশিং কস্ট', 'Finishing Cost', '', 5),
      I('rejected', 'রিজেক্ট পিস', 'Rejected Pieces', '', 12),
      I('total', 'মোট পিস', 'Total Pieces', '', 1000),
    ],
    compute: (v) => [
      r('ডেইলি টার্গেট', 'Daily Target', GarmentsFormulas.dailyTarget(v.workers, v.hours, v.smv, v.eff), 'pcs', 0),
      r('CMT কস্ট', 'CMT Cost', GarmentsFormulas.cmt(v.cutting, v.sewing, v.finishing)),
      r('রিজেকশন', 'Rejection', GarmentsFormulas.rejectionPct(v.rejected, v.total), '%'),
    ],
  },
  {
    id: 'gm-costing', category: 'garments',
    titleBn: 'কস্টিং ও CM', titleEn: 'Costing & CM',
    formulaBn: 'CM = SAM × Rate  •  Cost = (Fabric + Labour + Overhead) × (1 + Profit%)  •  Profit% = (Sale − Cost) / Sale × 100',
    formulaEn: 'CM = SAM × Rate  •  Cost = (Fabric + Labour + Overhead) × (1 + Profit%)  •  Profit% = (Sale − Cost) / Sale × 100',
    hasMainResult: false,
    inputs: [
      I('sam', 'SAM', 'SAM', 'min', 12),
      I('rate', 'মিনিট রেট', 'Cost per Minute', '', 0.5),
      I('fabric', 'ফ্যাব্রিক কস্ট', 'Fabric Cost', '', 100),
      I('labour', 'লেবার কস্ট', 'Labour Cost', '', 30),
      I('overhead', 'ওভারহেড', 'Overhead', '', 20),
      I('profit', 'প্রফিট', 'Profit', '%', 10),
      I('sale', 'বিক্রয় মূল্য', 'Sale Price', '', 200),
      I('cost', 'কস্ট প্রাইস', 'Cost Price', '', 150),
      I('wage', 'দৈনিক মজুরি', 'Daily Wage', '', 500),
      I('target', 'ডেইলি টার্গেট', 'Daily Target', 'pcs', 100),
    ],
    compute: (v) => [
      r('CM কস্ট/পিস', 'CM Cost/pc', GarmentsFormulas.cmCalculation(v.sam, v.rate)),
      r('মোট কস্ট', 'Total Cost', GarmentsFormulas.cm(v.fabric, v.labour, v.overhead, v.profit)),
      r('নিট প্রফিট', 'Net Profit', GarmentsFormulas.netProfit(v.sale, v.cost), '%'),
      r('লেবার কস্ট/পিস', 'Labour Cost/pc', GarmentsFormulas.labourCostPerPiece(v.wage, v.target)),
    ],
  },
  {
    id: 'gm-line', category: 'garments',
    titleBn: 'লাইন ক্যাপাসিটি ও WIP', titleEn: 'Line Capacity & WIP',
    formulaBn: 'Capacity = (Eff% × Workers × Hrs × 60) / SMV  •  WIP = Input − Output  •  Attendance% = Present / Total × 100',
    formulaEn: 'Capacity = (Eff% × Workers × Hrs × 60) / SMV  •  WIP = Input − Output  •  Attendance% = Present / Total × 100',
    hasMainResult: false,
    inputs: [
      I('eff', 'এফিশিয়েন্সি', 'Efficiency', '%', 70),
      I('workers', 'শ্রমিক সংখ্যা', 'Workers', '', 30),
      I('hours', 'ঘণ্টা/দিন', 'Hours/day', '', 8),
      I('smv', 'SMV', 'SMV', 'min', 12),
      I('input', 'ইনপুট পিস', 'Input Pieces', '', 1000),
      I('output', 'আউটপুট পিস', 'Output Pieces', '', 900),
      I('present', 'উপস্থিত শ্রমিক', 'Present Workers', '', 28),
      I('total', 'মোট শ্রমিক', 'Total Workers', '', 30),
    ],
    compute: (v) => [
      r('লাইন ক্যাপাসিটি (পিস/দিন)', 'Line Capacity (pcs/day)', GarmentsFormulas.lineCapacity(v.eff, v.workers, v.hours, v.smv), 'pcs', 0),
      r('WIP', 'WIP', GarmentsFormulas.wip(v.input, v.output), 'pcs', 0),
      r('উপস্থিতি', 'Attendance', GarmentsFormulas.attendancePct(v.present, v.total), '%'),
    ],
  },
  {
    id: 'gm-thread', category: 'garments',
    titleBn: 'সেলাই সুতার খরচ', titleEn: 'Sewing Thread Consumption',
    formulaBn: 'Thread (m) = Seam (m) × Factor × (SPI/12) × (1 + Waste%)  •  301: 2.5, 401: 4–5.5, 504: 14, 514: 18',
    formulaEn: 'Thread (m) = Seam (m) × Factor × (SPI/12) × (1 + Waste%)  •  301: 2.5, 401: 4–5.5, 504: 14, 514: 18',
    hasMainResult: false,
    inputs: [
      I('seam', 'সিম লেংথ', 'Seam Length', 'm', 5),
      I('factor', 'স্টিচ ফ্যাক্টর (× সিম)', 'Stitch Factor (× seam)', '', 2.5),
      I('spi', 'SPI', 'SPI', '/inch', 12),
      I('waste', 'ওয়েস্ট', 'Wastage', '%', 15),
      I('qty', 'অর্ডার পরিমাণ', 'Order Quantity', 'pcs', 1000),
      I('tex', 'সুতার Tex', 'Thread Tex', '', 30),
      I('cone', 'কোন লেংথ', 'Cone Length', 'm', 5000),
    ],
    compute: (v) => {
      const net = GarmentsFormulas.threadNetPerGarmentM(v.seam, v.factor, v.spi);
      const perPc = GarmentsFormulas.threadPerGarmentM(v.seam, v.factor, v.spi, v.waste);
      const total = perPc * v.qty;
      return [
        r('নিট সুতা/পিস', 'Net Thread per Piece', net, 'm'),
        r('সুতা/পিস (ওয়েস্টসহ, মিটার)', 'Thread per Piece with Waste (m)', perPc, 'm'),
        r('মোট সুতা', 'Total Thread', total, 'm', 0),
        r('সুতার ওজন', 'Thread Weight', GarmentsFormulas.threadWeightG(total, v.tex), 'g'),
        r('কোন লাগবে', 'Cones Required', GarmentsFormulas.conesRequired(total, v.cone), '', 0),
      ];
    },
  },
  {
    id: 'gm-fabric-cost', category: 'garments',
    titleBn: 'ফ্যাব্রিক কস্টিং', titleEn: 'Fabric Costing',
    formulaBn: 'Cost/kg = (Yarn + Process + Dyeing + Finishing) × (1 + OH%) × (1 + Profit%)  •  Cost/m = Cost/kg × GSM × Width / 1000',
    formulaEn: 'Cost/kg = (Yarn + Process + Dyeing + Finishing) × (1 + OH%) × (1 + Profit%)  •  Cost/m = Cost/kg × GSM × Width / 1000',
    hasMainResult: false,
    inputs: [
      I('yarnCost', 'সুতার কস্ট', 'Yarn Cost', 'per kg', 250),
      I('process', 'নিটিং/উইভিং কস্ট', 'Knitting/Weaving Cost', 'per kg', 40),
      I('dyeing', 'ডাইং কস্ট', 'Dyeing Cost', 'per kg', 60),
      I('finishing', 'ফিনিশিং কস্ট', 'Finishing Cost', 'per kg', 20),
      I('overhead', 'ওভারহেড', 'Overhead', '%', 10),
      I('profit', 'প্রফিট', 'Profit', '%', 10),
      I('gsm', 'GSM', 'GSM', 'g/m²', 180),
      I('width', 'প্রস্থ', 'Width', 'm', 1.5),
    ],
    compute: (v) => {
      const base = GarmentsFormulas.fabricCostBasePerKg(v.yarnCost, v.process, v.dyeing, v.finishing);
      const perKg = GarmentsFormulas.fabricCostPerKg(v.yarnCost, v.process, v.dyeing, v.finishing, v.overhead, v.profit);
      return [
        r('বেস কস্ট (প্রতি কেজি)', 'Base Cost (per kg)', base),
        r('ফ্যাব্রিক কস্ট (প্রতি কেজি)', 'Fabric Cost (per kg)', perKg),
        r('ফ্যাব্রিক কস্ট (প্রতি মিটার)', 'Fabric Cost (per meter)', GarmentsFormulas.fabricCostPerMeter(perKg, v.gsm, v.width)),
      ];
    },
  },
  {
    id: 'gm-smv-ops', category: 'garments',
    titleBn: 'SMV অপারেশন ব্রেকডাউন', titleEn: 'SMV Operation Breakdown',
    formulaBn: 'মৌলিক সময় = পর্যবেক্ষিত সময় × রেটিং ÷ ১০০  •  SMV = মৌলিক সময় × (১ + ভাতা ÷ ১০০)  •  পোশাকের SMV = সব অপারেশনের SMV-এর যোগফল',
    formulaEn: 'Basic time = Observed time × Rating / 100  •  SMV = Basic time × (1 + Allowance / 100)  •  Garment SMV = sum of all operation SMVs',
    formulaNoteBn: 'একটি পোশাকের প্রতিটি অপারেশনের SMV আলাদা করে বের করে যোগ করা হয় — বোতলনেক অপারেশন (সবচেয়ে বড় SMV) লাইনের গতি ঠিক করে। এই ক্যালকুলেটরটি অপারেশন তালিকার পাতা খোলে, যেখানে অপারেশন যোগ/বাদ দেওয়া যায়। একটিমাত্র অপারেশনের SMV-এর জন্য IE বিভাগের SMV ও SAM দেখুন। উৎস: Textile School — SMV/SAM Calculator; LeanSuite — SMV and SAM in Garments।',
    formulaNoteEn: 'Each operation of a garment gets its own SMV and they are added up — the bottleneck operation (largest SMV) sets the pace of the line. This calculator opens the operation-list page, where operations can be added or removed. For a single operation’s SMV, see SMV & SAM in the IE section. Source: Textile School — SMV/SAM Calculator; LeanSuite — SMV and SAM in Garments.',
    inputs: [], special: 'smv-ops',
    compute: _noop,
  },
  {
    id: 'gm-cm-salary', category: 'garments',
    titleBn: 'সিএম কস্টিং — বেতন থেকে CM খরচ', titleEn: 'CM Costing from Salary — Salary-Derived CM',
    formulaBn: 'প্রতি মিনিট খরচ = মাসিক বেতন ÷ (কর্মদিবস × দৈনিক মিনিট)  •  প্রতি পিস CM = SMV × প্রতি মিনিট খরচ ÷ দক্ষতা  •  ওভারহেডসহ: প্রতি পিস CM × (১ + ওভারহেড ÷ ১০০)  •  প্রতি ডজন CM = প্রতি পিস CM × ১২',
    formulaEn: 'Cost per minute = Monthly salary / (Working days × Minutes per day)  •  CM per piece = SMV × Cost per minute / Efficiency  •  With overhead: CM per piece × (1 + Overhead / 100)  •  CM per dozen = CM per piece × 12',
    formulaNoteBn: 'বেতন থেকে বের করা, দক্ষতা দিয়ে সমন্বয় করা CM — gm-costing-এর সরল SAM × মিনিট রেট পদ্ধতি থেকে আলাদা: এখানে CM আসে অপারেটরের মাসিক বেতন ও লাইনের এফিশিয়েন্সি থেকে, আর ওভারহেড আলাদা শতাংশ হিসেবে যোগ করা যায়। দক্ষতা ১০০%-এর বেশি হতে পারে না। উৎস: TextileNotes — CM Cost Calculation; Online Clothing Study — Standard Minute Rate।',
    formulaNoteEn: 'Salary-derived, efficiency-adjusted CM — distinct from gm-costing’s simple SAM × minute-rate method: here the CM comes from the operator’s monthly salary and the line efficiency, with overhead as a separate percentage. Efficiency cannot exceed 100%. Source: TextileNotes — CM Cost Calculation; Online Clothing Study — Standard Minute Rate.',
    hasMainResult: false,
    inputs: [
      I('smv', 'SMV', 'SMV', 'min', 12),
      I('salary', 'মাসিক বেতন', 'Monthly Salary', '', 15000),
      I('days', 'কর্মদিবস', 'Working Days', '', 26),
      I('minutes', 'কাজের মিনিট', 'Working Minutes', '', 480),
      I('eff', 'এফিশিয়েন্সি', 'Efficiency', '%', 65),
      I('overhead', 'ওভারহেড', 'Overhead', '%', 0),
    ],
    compute: (v) => {
      const cpm = labourCostPerMinute({
        monthlySalaryPerOperator: v.salary,
        workingDaysPerMonth: Math.trunc(v.days),
        workingMinutesPerDay: v.minutes,
      });
      const cm = cmPerPiece({ smvMin: v.smv, costPerMinute: cpm, efficiencyPct: v.eff, overheadPct: v.overhead });
      return [
        r('প্রতি মিনিট খরচ', 'Cost per Minute', cpm),
        r('CM প্রতি পিস', 'CM per Piece', cm),
        r('CM প্রতি ডজন', 'CM per Dozen', cmPerDozen(cm)),
      ];
    },
  },
  {
    id: 'gm-fob', category: 'garments',
    titleBn: 'এফওবি কস্টিং — FOB খরচ', titleEn: 'FOB Costing — FOB Price',
    formulaBn: 'মোট খরচ = ফেব্রিক + ট্রিমস + CM + ওয়াশিং + টেস্টিং + ওভারহেড  •  প্রতি পিস FOB = মোট খরচ × (১ + লাভ ÷ ১০০) × (১ + কমিশন ÷ ১০০)  •  প্রতি ডজন FOB = প্রতি পিস FOB × ১২',
    formulaEn: 'Total cost = Fabric + Trims + CM + Washing + Testing + Overhead  •  FOB per piece = Total cost × (1 + Profit / 100) × (1 + Commission / 100)  •  FOB per dozen = FOB per piece × 12',
    formulaNoteBn: 'ক্রমিক নিয়ম: প্রথমে মোট খরচের ওপর লাভ ধরা হয়, তারপর লাভসহ মোটের ওপর কমিশন ধরা হয় — লাভ ও কমিশন একসঙ্গে চূড়ান্ত দামের শতাংশ হিসেবে ধরা হয় না। খরচের লাইন ধরে ধরে সম্পাদনা করতে চাইলে কস্ট শিট পাতা ব্যবহার করুন (SMV ব্রেকডাউন পাতার লিংক থেকে খোলে)। উৎস: Textile Merchandising — FOB Cost Sheet; Zenivic — FOB Costing Calculator।',
    formulaNoteEn: 'Sequential convention: profit is applied on the total cost first, then commission is applied on the profit-included total — profit and commission are NOT taken together as percentages of the final FOB price. To edit the cost lines one by one, use the Cost Sheet page (linked from the SMV breakdown page). Source: Textile Merchandising — FOB Cost Sheet; Zenivic — FOB Costing Calculator.',
    hasMainResult: false,
    inputs: [
      I('fabric', 'ফ্যাব্রিক খরচ', 'Fabric Cost', '', 200),
      I('trims', 'ট্রিমস খরচ', 'Trims Cost', '', 30),
      I('cm', 'CM খরচ', 'CM Cost', '', 22),
      I('washing', 'ওয়াশিং খরচ', 'Washing Cost', '', 15),
      I('testing', 'টেস্টিং খরচ', 'Testing Cost', '', 5),
      I('overhead', 'ওভারহেড খরচ', 'Overhead Cost', '', 10),
      I('profit', 'লাভ', 'Profit', '%', 10),
      I('commission', 'কমিশন', 'Commission', '%', 5),
    ],
    compute: (v) => {
      const fob = fobInput({
        fabricCost: v.fabric, trimsCost: v.trims, cmCost: v.cm, washingCost: v.washing,
        testingCost: v.testing, overheadCost: v.overhead, profitPct: v.profit, commissionPct: v.commission,
      });
      const perPiece = fob.fobPerPiece;
      return [
        r('মোট খরচ', 'Total Cost', fob.totalCost),
        r('FOB প্রতি পিস', 'FOB per Piece', perPiece),
        r('FOB প্রতি ডজন', 'FOB per Dozen', fobPerDozen(perPiece)),
      ];
    },
  },
  {
    id: 'gm-fabric-tshirt', category: 'garments',
    titleBn: 'টি-শার্ট ফ্যাব্রিক খরচ — কনসাম্পশন ও কস্টিং', titleEn: 'T-Shirt Fabric Consumption & Cost',
    formulaBn: 'মার্কার দৈর্ঘ্য = বডি দৈর্ঘ্য + হাতার দৈর্ঘ্য  •  খরচ (মিটার) = মার্কার দৈর্ঘ্য × পুরো বুকের প্রস্থ ÷ ফেব্রিক প্রস্থ × (১ + অপচয় ÷ ১০০)  •  ওজন (কেজি) = খরচ × ফেব্রিক প্রস্থ × GSM ÷ ১০০০  •  মূল্য = ওজন × প্রতি কেজি দাম',
    formulaEn: 'Marker length = Body length + Sleeve length  •  Consumption (m) = Marker length × Full chest width / Fabric width × (1 + Wastage / 100)  •  Weight (kg) = Consumption × Fabric width × GSM / 1000  •  Cost = Weight × Price per kg',
    formulaNoteBn: '⚠️ অর্ধেক বুকের প্রস্থ দিতে হয় — স্পেসিফিকেশন শিটে সাধারণত অর্ধেক বুক (হাফ চেস্ট) লেখা থাকে। এই ক্যালকুলেটর আপনার দেওয়া অর্ধেক বুককে নিজে থেকে ২ দিয়ে গুণ করে পুরো বুকের প্রস্থ বানায় (সামনে + পেছনে), তারপর হিসাব করে। অর্ধেক বুক না গুণলে উত্তর অর্ধেক হয়ে যেত। gm-consumption-এর আয়তক্ষেত্র + মার্কার-এফিশিয়েন্সি পদ্ধতি থেকে আলাদা — এটি বডি-ব্লক (মার্কার দৈর্ঘ্য) পদ্ধতি। সেলাই ও হেম অ্যালাউন্স আলাদা ধরা হয় না — সেগুলো অপচয় শতাংশের ভেতরে ধরা আছে। উৎস: Textile Merchandising — Knit T-Shirt Fabric Consumption; TextileNotes — T-Shirt Fabric Consumption Calculator।',
    formulaNoteEn: '⚠️ Enter HALF chest width — spec sheets usually give half chest. This calculator doubles your half chest itself (front + back) to get the full chest width before calculating. Forgetting to double would halve the answer. This is the body-block (marker-length) method, distinct from gm-consumption’s rectangle + marker-efficiency method. Seam and hem allowances are not added separately — they are absorbed into the wastage percentage. Source: Textile Merchandising — Knit T-Shirt Fabric Consumption; TextileNotes — T-Shirt Fabric Consumption Calculator.',
    hasMainResult: false,
    inputs: [
      I('body', 'বডি দৈর্ঘ্য', 'Body Length', 'cm', 70),
      I('sleeve', 'হাতার দৈর্ঘ্য', 'Sleeve Length', 'cm', 20),
      I('halfChest', 'অর্ধেক বুকের প্রস্থ', 'Half Chest Width', 'cm', 55),
      I('width', 'ফ্যাব্রিক প্রস্থ', 'Fabric Width', 'cm', 150),
      I('gsm', 'GSM', 'GSM', 'g/m²', 180),
      I('price', 'প্রতি কেজি দাম', 'Price per Kg', 'per kg', 350),
      I('wastage', 'অপচয়', 'Wastage', '%', 10),
    ],
    compute: (v) => {
      const fc = fabricConsumption({
        bodyLengthCm: v.body, sleeveLengthCm: v.sleeve, chestWidthCm: v.halfChest * 2,
        fabricWidthCm: v.width, gsm: v.gsm, pricePerKg: v.price, wastagePct: v.wastage,
      });
      return [
        r('কনসাম্পশন', 'Consumption', fc.consumptionM, 'm'),
        r('ওজন', 'Weight', fc.weightKg, 'kg'),
        r('ফ্যাব্রিক খরচ', 'Fabric Cost', fc.cost),
      ];
    },
  },
  // ── TTQC ─────────────────────────────────────────────────────────────────
  {
    id: 'tt-aql', category: 'ttqc',
    titleBn: 'AQL স্যাম্পলিং', titleEn: 'AQL Sampling',
    formulaBn: 'ISO 2859-1 — Lot size, AQL level ও Inspection level অনুযায়ী sample size, Accept ও Reject সংখ্যা',
    formulaEn: 'ISO 2859-1 — Sample size, Accept and Reject numbers from lot size, AQL level and inspection level',
    inputs: [], special: 'aql',
    compute: _noop,
  },
  {
    id: 'tt-defect', category: 'ttqc',
    titleBn: 'ডিফেক্ট মেট্রিক্স', titleEn: 'Defect Metrics',
    formulaBn: 'Defect% = Defective / Total × 100  •  DHU = Defects / Inspected × 100',
    formulaEn: 'Defect% = Defective / Total × 100  •  DHU = Defects / Inspected × 100',
    hasMainResult: false,
    inputs: [
      I('defective', 'ডিফেক্টিভ পিস', 'Defective Pieces', '', 15),
      I('total', 'মোট পিস', 'Total Pieces', '', 1000),
      I('critical', 'Critical ডিফেক্ট', 'Critical Defects', '', 2),
      I('major', 'Major ডিফেক্ট', 'Major Defects', '', 8),
      I('minor', 'Minor ডিফেক্ট', 'Minor Defects', '', 20),
    ],
    compute: (v) => [
      r('ডিফেক্ট রেট', 'Defect Rate', TtqcFormulas.defectRate(v.defective, v.total), '%'),
      r('DHU', 'DHU', TtqcFormulas.dhu(v.critical + v.major + v.minor, v.total), '%'),
      r('Weighted DHU', 'Weighted DHU', TtqcFormulas.weightedDhu(v.critical, v.major, v.minor, v.total), '%'),
      r('পাস রেট', 'Pass Rate', TtqcFormulas.passRate(v.total - v.defective, v.total), '%'),
    ],
  },
  {
    id: 'tt-quality', category: 'ttqc',
    titleBn: 'কোয়ালিটি মেট্রিক্স', titleEn: 'Quality Metrics',
    formulaBn: 'DPMO = (Defects / Sample) × 1,000,000  •  FPY = (1 − DPMO/10⁶) × 100  •  CpK = Sigma / 3  •  অডিট স্কোর = (1 − Findings / Possible) × 100',
    formulaEn: 'DPMO = (Defects / Sample) × 1,000,000  •  FPY = (1 − DPMO/10⁶) × 100  •  CpK = Sigma / 3  •  Audit Score = (1 − Findings / Possible) × 100',
    hasMainResult: false,
    inputs: [
      I('defects', 'ডিফেক্ট সংখ্যা', 'Defects', '', 25),
      I('sample', 'স্যাম্পল সংখ্যা', 'Sample Size', '', 10000),
      I('sigma', 'সিগমা লেভেল', 'Sigma Level', '', 4),
      I('found', 'পাওয়া ত্রুটি', 'Findings', '', 3),
      I('possible', 'সম্ভাব্য ত্রুটি', 'Possible Findings', '', 50),
    ],
    compute: (v) => {
      const dpmo = TtqcFormulas.dpmo(v.defects, v.sample);
      return [
        r('DPMO', 'DPMO', dpmo, '', 0),
        r('First Pass Yield', 'First Pass Yield', TtqcFormulas.firstPassYield(dpmo), '%'),
        r('CpK', 'CpK', TtqcFormulas.cpk(v.sigma)),
        r('অডিট স্কোর', 'Audit Score', TtqcFormulas.auditScore(v.found, v.possible), '%'),
      ];
    },
  },
  {
    id: 'tt-fabric', category: 'ttqc',
    titleBn: 'ফ্যাব্রিক টেস্ট', titleEn: 'Fabric Tests',
    formulaBn: '4-Point = (Penalty Points / Total Yards) × 100  •  /100 m² = Points × 100 / (Yards × 0.9144 × Width × 0.0254)  •  ≤20 = A, ≤40 = B, নাহলে C',
    formulaEn: '4-Point = (Penalty Points / Total Yards) × 100  •  /100 m² = Points × 100 / (Yards × 0.9144 × Width × 0.0254)  •  ≤20 = A, ≤40 = B, else C',
    hasMainResult: false,
    inputs: [
      I('points', 'পেনাল্টি পয়েন্ট', 'Penalty Points', '', 28),
      I('yards', 'মোট গজ', 'Total Yards', '', 200),
      I('before', 'আগের দৈর্ঘ্য', 'Length Before', '', 100),
      I('after', 'পরের দৈর্ঘ্য', 'Length After', '', 97),
      I('actualGsm', 'প্রকৃত GSM', 'Actual GSM', 'g/m²', 185),
      I('nominalGsm', 'নমিনাল GSM', 'Nominal GSM', 'g/m²', 180),
      I('width', 'কাপড়ের প্রস্থ', 'Fabric Width', 'in', 60),
    ],
    compute: (v) => {
      const pts = TtqcFormulas.fabric4point(v.points, v.yards);
      const grade = TtqcFormulas.gradeFromPoints(pts);
      return [
        r('4-Point স্কোর', '4-Point Score', pts),
        rtb('গ্রেড', 'Grade', gradeBn(grade), grade),
        r('4-Point /100 m²', '4-Point /100 m²', TtqcFormulas.fabric4pointPer100m(v.points, v.yards, v.width)),
        r('শ্রিংকেজ', 'Shrinkage', TtqcFormulas.shrinkagePct(v.before, v.after), '%'),
        r('GSM টলারেন্স', 'GSM Tolerance', TtqcFormulas.gsmTolerancePct(v.actualGsm, v.nominalGsm), '%'),
      ];
    },
  },
  {
    id: 'tt-sample-gsm', category: 'ttqc',
    titleBn: 'স্যাম্পল GSM', titleEn: 'Fabric Sample GSM',
    formulaBn: 'GSM = ওজন (g) × 10,000 / এরিয়া (cm²)  •  100 cm² কাটারে GSM = ওজন × 100 (ISO 3801 / ASTM D3776)',
    formulaEn: 'GSM = Weight (g) × 10,000 / Area (cm²)  •  100 cm² cutter: GSM = Weight × 100 (ISO 3801 / ASTM D3776)',
    formulaNoteBn: '১০০ cm² কাটারে GSM = ওজন × ১০০ — ISO 3801 / ASTM D3776 অনুযায়ী',
    formulaNoteEn: 'With the 100 cm² cutter GSM = weight × 100 — per ISO 3801 / ASTM D3776',
    inputs: [
      I('weight', 'স্যাম্পল ওজন', 'Sample Weight', 'g', 1.8),
      I('area', 'স্যাম্পল এরিয়া', 'Sample Area', 'cm²', 100),
    ],
    compute: (v) => {
      const gsm = TtqcFormulas.sampleGsm(v.weight, v.area);
      return [
        r('GSM', 'GSM', gsm, 'g/m²'),
        r('ওজন', 'Weight', WeavingFormulas.ozPerSqYard(gsm), 'oz/yd²'),
      ];
    },
  },

  // ── Converter ────────────────────────────────────────────────────────────
  {
    id: 'co-unit', category: 'converter',
    titleBn: 'ইউনিট কনভার্টার', titleEn: 'Unit Converter',
    formulaBn: 'দৈর্ঘ্য, ওজন ও তাপমাত্রা রূপান্তর',
    formulaEn: 'Length, weight and temperature conversion',
    inputs: [], special: 'unit',
    compute: _noop,
  },

  // ── Finishing ────────────────────────────────────────────────────────────
  {
    id: 'fi-shrinkage', category: 'finishing',
    titleBn: 'শ্রিংকেজ (%)', titleEn: 'Shrinkage %',
    formulaBn: 'শ্রিংকেজ% = (আগের মাপ − পরের মাপ) / আগের মাপ × 100  •  এরিয়া% = (1 − পরের এরিয়া / আগের এরিয়া) × 100',
    formulaEn: 'Shrinkage% = (Before − After) / Before × 100  •  Area% = (1 − After Area / Before Area) × 100',
    hasMainResult: false,
    inputs: [
      I('lenBefore', 'আগের দৈর্ঘ্য', 'Length Before', 'cm', 100),
      I('lenAfter', 'পরের দৈর্ঘ্য', 'Length After', 'cm', 97),
      I('widBefore', 'আগের প্রস্থ', 'Width Before', 'cm', 150),
      I('widAfter', 'পরের প্রস্থ', 'Width After', 'cm', 147),
    ],
    compute: (v) => [
      r('দৈর্ঘ্য শ্রিংকেজ', 'Length Shrinkage', FinishingFormulas.shrinkagePct(v.lenBefore, v.lenAfter), '%'),
      r('প্রস্থ শ্রিংকেজ', 'Width Shrinkage', FinishingFormulas.shrinkagePct(v.widBefore, v.widAfter), '%'),
      r('এরিয়া শ্রিংকেজ', 'Area Shrinkage', FinishingFormulas.areaShrinkagePct(v.lenBefore, v.lenAfter, v.widBefore, v.widAfter), '%'),
    ],
  },
  {
    id: 'fi-stenter', category: 'finishing',
    titleBn: 'স্টেনটার প্রডাকশন', titleEn: 'Stenter Production',
    formulaBn: 'm/hr = Speed (m/min) × 60 × Eff%  •  kg/hr = m/hr × Width (m) × GSM / 1000',
    formulaEn: 'm/hr = Speed (m/min) × 60 × Eff%  •  kg/hr = m/hr × Width (m) × GSM / 1000',
    inputs: [
      I('speed', 'মেশিন স্পিড', 'Machine Speed', 'm/min', 40),
      I('eff', 'এফিশিয়েন্সি', 'Efficiency', '%', 80),
      I('width', 'কাপড়ের প্রস্থ', 'Fabric Width', 'm', 1.6),
      I('gsm', 'GSM', 'GSM', 'g/m²', 180),
      I('hours', 'ঘণ্টা/শিফট', 'Hours/shift', '', 8),
    ],
    compute: (v) => {
      const mHr = FinishingFormulas.stenterMetersPerHour(v.speed, v.eff);
      return [
        r('প্রডাকশন (মিটার/ঘণ্টা)', 'Production (m/hr)', mHr, 'm'),
        r('প্রডাকশন (কেজি/ঘণ্টা)', 'Production (kg/hr)', FinishingFormulas.stenterKgPerHour(mHr, v.width, v.gsm), 'kg'),
        r('প্রডাকশন (মিটার/শিফট)', 'Production (m/shift)', mHr * v.hours, 'm', 0),
      ];
    },
  },
  {
    id: 'fi-gsm-after', category: 'finishing',
    titleBn: 'ফিনিশিংয়ের পর GSM', titleEn: 'GSM After Finishing',
    formulaBn: 'GSM After = GSM Before × (1 + Wt%) / ((1 − L%) × (1 − W%))',
    formulaEn: 'GSM After = GSM Before × (1 + Wt%) / ((1 − L%) × (1 − W%))',
    inputs: [
      I('gsmBefore', 'আগের GSM', 'GSM Before', 'g/m²', 150),
      I('lenShrink', 'দৈর্ঘ্য শ্রিংকেজ', 'Length Shrinkage', '%', 3),
      I('widShrink', 'প্রস্থ শ্রিংকেজ', 'Width Shrinkage', '%', 2),
      I('weightChange', 'ওজন পরিবর্তন', 'Weight Change', '%', 5),
    ],
    compute: (v) => {
      const after = FinishingFormulas.gsmAfterFinishing(v.gsmBefore, v.lenShrink, v.widShrink, v.weightChange);
      return [
        r('ফিনিশিংয়ের পর GSM', 'GSM After Finishing', after, 'g/m²'),
        r('GSM পরিবর্তন', 'GSM Change', FinishingFormulas.gsmChangePct(v.gsmBefore, after), '%'),
      ];
    },
  },
  {
    id: 'fi-pickup', category: 'finishing',
    titleBn: 'প্যাড পিক-আপ ও কেমিক্যাল', titleEn: 'Pad Pick-up & Chemical',
    formulaBn: 'Pick-up% = (Wet − Dry) / Dry × 100  •  Chemical (g/kg) = Pick-up% × Conc (g/L) / 100',
    formulaEn: 'Pick-up% = (Wet − Dry) / Dry × 100  •  Chemical (g/kg) = Pick-up% × Conc (g/L) / 100',
    inputs: [
      I('dryKg', 'শুকনো ওজন', 'Dry Weight', 'kg', 100),
      I('wetKg', 'ভেজা ওজন', 'Wet Weight', 'kg', 170),
      I('conc', 'কনসেন্ট্রেশন', 'Concentration', 'g/L', 50),
      I('fabricKg', 'কাপড়', 'Fabric', 'kg', 100),
    ],
    compute: (v) => {
      const pickup = FinishingFormulas.pickupPct(v.dryKg, v.wetKg);
      const perKg = FinishingFormulas.chemicalPerKgFabric(pickup, v.conc);
      return [
        r('পিক-আপ', 'Pick-up', pickup, '%'),
        r('কেমিক্যাল (গ্রাম/কেজি কাপড়)', 'Chemical (g/kg fabric)', perKg, 'g/kg'),
        r('মোট কেমিক্যাল', 'Total Chemical', FinishingFormulas.totalChemicalKg(perKg, v.fabricKg), 'kg'),
      ];
    },
  },

  // ── Printing ─────────────────────────────────────────────────────────────
  {
    id: 'pr-paste', category: 'printing',
    titleBn: 'পেস্ট কনসাম্পশন', titleEn: 'Paste Consumption',
    formulaBn: 'Printed Area = Area × Coverage%  •  Paste (kg) = Area (m²) × Paste (g/m²) / 1000',
    formulaEn: 'Printed Area = Area × Coverage%  •  Paste (kg) = Area (m²) × Paste (g/m²) / 1000',
    hasMainResult: false,
    inputs: [
      I('area', 'মোট এরিয়া', 'Total Area', 'm²', 1000),
      I('coverage', 'প্রিন্ট কভারেজ', 'Print Coverage', '%', 60),
      I('paste', 'পেস্ট', 'Paste', 'g/m²', 120),
      I('pieces', 'পিস সংখ্যা', 'Pieces', '', 2000),
    ],
    compute: (v) => {
      const printed = PrintingFormulas.printedAreaM2(v.area, v.coverage);
      const total = PrintingFormulas.pasteTotalKg(printed, v.paste);
      return [
        r('প্রিন্টেড এরিয়া', 'Printed Area', printed, 'm²'),
        r('মোট পেস্ট', 'Total Paste', total, 'kg'),
        r('পেস্ট/পিস', 'Paste per Piece', PrintingFormulas.pastePerPieceG(total, v.pieces), 'g'),
      ];
    },
  },
  {
    id: 'pr-repeat', category: 'printing',
    titleBn: 'স্ক্রিন রিপিট', titleEn: 'Screen Repeat',
    formulaBn: 'Repeat (mm) = π × Diameter (mm)  •  Repeats/m = 1000 / Repeat (mm)',
    formulaEn: 'Repeat (mm) = π × Diameter (mm)  •  Repeats/m = 1000 / Repeat (mm)',
    inputs: [
      I('dia', 'স্ক্রিন ডায়ামিটার', 'Screen Diameter', 'mm', 203.6),
    ],
    compute: (v) => {
      const repeat = PrintingFormulas.repeatLengthMm(v.dia);
      return [
        r('রিপিট লেংথ', 'Repeat Length', repeat, 'mm'),
        r('রিপিট লেংথ', 'Repeat Length', repeat / 10, 'cm'),
        r('রিপিট/মিটার', 'Repeats per Metre', PrintingFormulas.repeatsPerMetre(repeat)),
      ];
    },
  },
  {
    id: 'pr-production', category: 'printing',
    titleBn: 'প্রিন্ট প্রডাকশন', titleEn: 'Print Production',
    formulaBn: 'm/hr = Speed (m/min) × 60 × Eff%  •  Pcs/hr = m/hr / Piece Length',
    formulaEn: 'm/hr = Speed (m/min) × 60 × Eff%  •  Pcs/hr = m/hr / Piece Length',
    inputs: [
      I('speed', 'মেশিন স্পিড', 'Machine Speed', 'm/min', 40),
      I('eff', 'এফিশিয়েন্সি', 'Efficiency', '%', 75),
      I('width', 'প্রস্থ', 'Width', 'm', 1.5),
      I('paste', 'পেস্ট', 'Paste', 'g/m²', 120),
      I('pieceLen', 'পিস লেংথ', 'Piece Length', 'm', 2.5),
    ],
    compute: (v) => {
      const mHr = PrintingFormulas.printMetersPerHour(v.speed, v.eff);
      return [
        r('প্রডাকশন (মিটার/ঘণ্টা)', 'Production (m/hr)', mHr, 'm'),
        r('প্রডাকশন (পিস/ঘণ্টা)', 'Production (pcs/hr)', PrintingFormulas.printPiecesPerHour(mHr, v.pieceLen), 'pcs', 0),
        r('পেস্ট (কেজি/ঘণ্টা)', 'Paste (kg/hr)', PrintingFormulas.pastePerHourKg(mHr, v.width, v.paste), 'kg'),
      ];
    },
  },
  // ── Spinning Prep ────────────────────────────────────────────────────────
  {
    id: 'spp-blowroom', category: 'spinning-prep',
    titleBn: 'ব্লোরুম প্রডাকশন', titleEn: 'Blowroom Production',
    formulaBn: 'kg/hr = Speed (m/min) × 60 × Lap (g/m) / 1000 × Eff%',
    formulaEn: 'kg/hr = Speed (m/min) × 60 × Lap (g/m) / 1000 × Eff%',
    inputs: [
      I('speed', 'ডেলিভারি স্পিড', 'Delivery Speed', 'm/min', 25),
      I('lap', 'ল্যাপ ওজন', 'Lap Weight', 'g/m', 450),
      I('eff', 'এফিশিয়েন্সি', 'Efficiency', '%', 85),
      I('hours', 'ঘণ্টা/শিফট', 'Hours/shift', '', 8),
    ],
    compute: (v) => {
      const kgHr = SpinningPrepFormulas.blowroomKgPerHour(v.speed, v.lap, v.eff);
      return [
        r('প্রডাকশন (কেজি/ঘণ্টা)', 'Production (kg/hr)', kgHr, 'kg'),
        r('প্রডাকশন (কেজি/শিফট)', 'Production (kg/shift)', SpinningPrepFormulas.kgPerShift(kgHr, v.hours), 'kg'),
      ];
    },
  },
  {
    id: 'spp-carding', category: 'spinning-prep',
    titleBn: 'কার্ডিং প্রডাকশন', titleEn: 'Carding Production',
    formulaBn: 'kg/hr = Speed (m/min) × 60 × Sliver (g/m) / 1000 × Eff%  •  g/m = grains/yd × 0.0709',
    formulaEn: 'kg/hr = Speed (m/min) × 60 × Sliver (g/m) / 1000 × Eff%  •  g/m = grains/yd × 0.0709',
    hasMainResult: false,
    inputs: [
      I('speed', 'ডেলিভারি স্পিড', 'Delivery Speed', 'm/min', 150),
      I('sliver', 'স্লাইভার ওজন', 'Sliver Weight', 'grains/yd', 70),
      I('eff', 'এফিশিয়েন্সি', 'Efficiency', '%', 85),
      I('hours', 'ঘণ্টা/শিফট', 'Hours/shift', '', 8),
    ],
    compute: (v) => {
      const kgHr = SpinningPrepFormulas.cardingKgPerHour(v.speed, v.sliver, v.eff);
      return [
        r('স্লাইভার ওজন', 'Sliver Weight', SpinningPrepFormulas.grainsYdToGM(v.sliver), 'g/m'),
        r('প্রডাকশন (কেজি/ঘণ্টা)', 'Production (kg/hr)', kgHr, 'kg'),
        r('প্রডাকশন (কেজি/শিফট)', 'Production (kg/shift)', SpinningPrepFormulas.kgPerShift(kgHr, v.hours), 'kg'),
      ];
    },
  },
  {
    id: 'spp-drawframe', category: 'spinning-prep',
    titleBn: 'ড্র ফ্রেম ড্রাফট ও প্রডাকশন', titleEn: 'Draw Frame Draft & Production',
    formulaBn: 'Draft = (Feed Slivers × Feed Sliver wt) / Delivery Sliver wt  •  kg/hr = Speed × 60 × Sliver (g/m) / 1000 × Eff%',
    formulaEn: 'Draft = (Feed Slivers × Feed Sliver wt) / Delivery Sliver wt  •  kg/hr = Speed × 60 × Sliver (g/m) / 1000 × Eff%',
    inputs: [
      I('feedSlivers', 'ফিড স্লাইভার সংখ্যা', 'Feed Slivers', '', 8),
      I('feedSliver', 'ফিড স্লাইভার', 'Feed Sliver', 'g/m', 4.5),
      I('deliverySliver', 'ডেলিভারি স্লাইভার', 'Delivery Sliver', 'g/m', 4.5),
      I('speed', 'ডেলিভারি স্পিড', 'Delivery Speed', 'm/min', 300),
      I('eff', 'এফিশিয়েন্সি', 'Efficiency', '%', 80),
    ],
    compute: (v) => [
      r('ড্রাফট', 'Draft', SpinningPrepFormulas.drawFrameDraft(v.feedSlivers, v.feedSliver, v.deliverySliver)),
      r('ডেলিভারি স্লাইভার (grains/yd)', 'Delivery Sliver (grains/yd)', SpinningPrepFormulas.gmToGrainsYd(v.deliverySliver)),
      r('প্রডাকশন (কেজি/ঘণ্টা)', 'Production (kg/hr)', SpinningPrepFormulas.drawFrameKgPerHour(v.speed, v.deliverySliver, v.eff), 'kg'),
    ],
  },
  {
    id: 'spp-comber', category: 'spinning-prep',
    titleBn: 'কম্বার নয়েল ও প্রডাকশন', titleEn: 'Comber Noil & Production',
    formulaBn: 'Fed (kg/hr) = Nips/min × Feed (mm) × Lap (g/m) × 60 / 10⁶  •  Net = Fed × (1 − Noil%) × Eff%',
    formulaEn: 'Fed (kg/hr) = Nips/min × Feed (mm) × Lap (g/m) × 60 / 10⁶  •  Net = Fed × (1 − Noil%) × Eff%',
    hasMainResult: false,
    inputs: [
      I('nips', 'নিপস/মিনিট', 'Nips/min', '', 300),
      I('feed', 'ফিড/নিপ', 'Feed per Nip', 'mm', 6),
      I('lap', 'ল্যাপ ওজন', 'Lap Weight', 'g/m', 70),
      I('noil', 'নয়েল', 'Noil', '%', 15),
      I('eff', 'এফিশিয়েন্সি', 'Efficiency', '%', 85),
    ],
    compute: (v) => {
      const fed = SpinningPrepFormulas.comberLapFedKgPerHour(v.nips, v.feed, v.lap);
      return [
        r('ল্যাপ ফিড (কেজি/ঘণ্টা)', 'Lap Fed (kg/hr)', fed, 'kg'),
        r('নিট প্রডাকশন (কেজি/ঘণ্টা)', 'Net Production (kg/hr)', SpinningPrepFormulas.comberNetKgPerHour(fed, v.noil, v.eff), 'kg'),
        r('নয়েল (কেজি/ঘণ্টা)', 'Noil (kg/hr)', SpinningPrepFormulas.comberNoilKgPerHour(fed, v.noil, v.eff), 'kg'),
      ];
    },
  },

  // ── Weaving Prep ─────────────────────────────────────────────────────────
  {
    id: 'wvp-warping', category: 'weaving-prep',
    titleBn: 'ওয়ার্পিং প্রডাকশন', titleEn: 'Warping Production',
    formulaBn: 'm/hr = Speed (m/min) × 60 × Eff%  •  kg/hr = m/hr × Ends × Tex / 10⁶',
    formulaEn: 'm/hr = Speed (m/min) × 60 × Eff%  •  kg/hr = m/hr × Ends × Tex / 10⁶',
    inputs: [
      I('speed', 'ওয়ার্পিং স্পিড', 'Warping Speed', 'm/min', 600),
      I('eff', 'এফিশিয়েন্সি', 'Efficiency', '%', 70),
      I('ends', 'মোট এন্ড', 'Total Ends', '', 5000),
      I('ne', 'ওয়ার্প কাউন্ট', 'Warp Count', 'Ne', 30),
      I('beamLen', 'বিম লেংথ', 'Beam Length', 'm', 10000),
    ],
    compute: (v) => {
      const mHr = WeavingPrepFormulas.warpingMetersPerHour(v.speed, v.eff);
      return [
        r('প্রডাকশন (মিটার/ঘণ্টা)', 'Production (m/hr)', mHr, 'm', 0),
        r('প্রডাকশন (কেজি/ঘণ্টা)', 'Production (kg/hr)', WeavingPrepFormulas.warpingKgPerHour(mHr, v.ends, SpinningFormulas.neToTex(v.ne)), 'kg'),
        r('বিম সময় (ঘণ্টা)', 'Beam Time (hours)', WeavingPrepFormulas.warpingBeamHours(v.beamLen, mHr), 'hr'),
      ];
    },
  },
  {
    id: 'wvp-sizing', category: 'weaving-prep',
    titleBn: 'সাইজিং পিক-আপ ও ওজন', titleEn: 'Sizing Pick-up & Weight',
    formulaBn: 'Add-on% = Pick-up% × Conc% / 100  •  Sized Wt = Unsized × (1 + Add-on%)',
    formulaEn: 'Add-on% = Pick-up% × Conc% / 100  •  Sized Wt = Unsized × (1 + Add-on%)',
    inputs: [
      I('unsized', 'আনসাইজড ওয়ার্প', 'Unsized Warp', 'kg', 1000),
      I('pickup', 'ওয়েট পিক-আপ', 'Wet Pick-up', '%', 90),
      I('conc', 'বাথ কনসেন্ট্রেশন', 'Bath Concentration', '%', 11),
    ],
    compute: (v) => {
      const addon = WeavingPrepFormulas.sizeAddonPct(v.pickup, v.conc);
      return [
        r('সাইজ অ্যাড-অন', 'Size Add-on', addon, '%'),
        r('সাইজড ওজন', 'Sized Weight', WeavingPrepFormulas.sizedWeightKg(v.unsized, addon), 'kg'),
        r('শুকনো সাইজ', 'Dry Size', WeavingPrepFormulas.drySizeKg(v.unsized, addon), 'kg'),
        r('সাইজ লিকার', 'Size Liquor', WeavingPrepFormulas.sizeLiquorKg(v.unsized, v.pickup), 'kg'),
      ];
    },
  },
  {
    id: 'wvp-winding', category: 'weaving-prep',
    titleBn: 'ওয়াইন্ডিং প্রডাকশন', titleEn: 'Winding Production',
    formulaBn: 'Speed (m/min) = π × Drum Dia (m) × RPM  •  kg/hr = Speed × 60 × Tex / 10⁶ × Eff%',
    formulaEn: 'Speed (m/min) = π × Drum Dia (m) × RPM  •  kg/hr = Speed × 60 × Tex / 10⁶ × Eff%',
    hasMainResult: false,
    inputs: [
      I('drumDia', 'ড্রাম ডায়ামিটার', 'Drum Diameter', 'm', 0.09),
      I('rpm', 'ড্রাম RPM', 'Drum RPM', '', 1500),
      I('ne', 'কাউন্ট', 'Count', 'Ne', 30),
      I('eff', 'এফিশিয়েন্সি', 'Efficiency', '%', 80),
      I('drums', 'ড্রাম সংখ্যা', 'Drums', '', 60),
    ],
    compute: (v) => {
      const speed = WeavingPrepFormulas.windingSpeedMMin(v.drumDia, v.rpm);
      const perDrum = WeavingPrepFormulas.windingKgPerHourDrum(speed, SpinningFormulas.neToTex(v.ne), v.eff);
      return [
        r('ওয়াইন্ডিং স্পিড', 'Winding Speed', speed, 'm/min'),
        r('প্রতি ড্রাম (কেজি/ঘণ্টা)', 'Per Drum (kg/hr)', perDrum, 'kg'),
        r('মোট প্রডাকশন (কেজি/ঘণ্টা)', 'Total Production (kg/hr)', WeavingPrepFormulas.windingTotalKgPerHour(perDrum, v.drums), 'kg'),
      ];
    },
  },

  // ── Industrial Engineering ───────────────────────────────────────────────
  {
    id: 'ie-smv', category: 'ie',
    titleBn: 'SMV ও SAM', titleEn: 'SMV & SAM',
    formulaBn: 'Normal Time = Observed × Rating%  •  SMV = Normal Time × (1 + Allowances%)',
    formulaEn: 'Normal Time = Observed × Rating%  •  SMV = Normal Time × (1 + Allowances%)',
    hasMainResult: false,
    inputs: [
      I('observed', 'অবজার্ভড টাইম', 'Observed Time', 'min', 10),
      I('rating', 'পারফরম্যান্স রেটিং', 'Performance Rating', '%', 110),
      I('allowance', 'অ্যালাউন্স', 'Allowances', '%', 15),
    ],
    compute: (v) => {
      const smv = IeFormulas.smvMin(v.observed, v.rating, v.allowance);
      return [
        r('নরমাল টাইম', 'Normal Time', IeFormulas.normalTimeMin(v.observed, v.rating), 'min'),
        r('SMV', 'SMV', smv, 'min'),
        r('পিস/ঘণ্টা (প্রতি অপারেটর)', 'Pieces/hour (per operator)', IeFormulas.piecesPerHour(smv)),
      ];
    },
  },
  {
    id: 'ie-line-balance', category: 'ie',
    titleBn: 'লাইন ব্যালেন্সিং', titleEn: 'Line Balancing',
    formulaBn: 'Takt (min) = Available Min / Target  •  Operators = SMV × Target / Available Min',
    formulaEn: 'Takt (min) = Available Min / Target  •  Operators = SMV × Target / Available Min',
    hasMainResult: false,
    inputs: [
      I('target', 'ডেইলি টার্গেট', 'Daily Target', 'pcs', 1000),
      I('availMin', 'কাজের মিনিট/দিন', 'Available Minutes/day', '', 480),
      I('smv', 'SMV', 'SMV', 'min', 12),
      I('actualOps', 'বর্তমান অপারেটর', 'Current Operators', '', 30),
    ],
    compute: (v) => {
      const req = IeFormulas.operatorsRequired(v.smv, v.target, v.availMin);
      return [
        r('ট্যাক্ট টাইম', 'Takt Time', IeFormulas.taktTimeMin(v.availMin, v.target), 'min'),
        r('অপারেটর লাগবে', 'Operators Required', req, '', 0),
        r('ব্যালেন্স এফিশিয়েন্সি', 'Balance Efficiency', IeFormulas.balanceEfficiencyPct(req, v.actualOps), '%'),
      ];
    },
  },
  {
    id: 'ie-manpower', category: 'ie',
    titleBn: 'ম্যানপাওয়ার', titleEn: 'Manpower Requirement',
    formulaBn: 'Operators = (Target × SMV) / (Minutes × Eff%)  •  Capacity = Operators × Minutes × Eff% / SMV',
    formulaEn: 'Operators = (Target × SMV) / (Minutes × Eff%)  •  Capacity = Operators × Minutes × Eff% / SMV',
    inputs: [
      I('target', 'ডেইলি টার্গেট', 'Daily Target', 'pcs', 800),
      I('smv', 'SMV', 'SMV', 'min', 12),
      I('minutes', 'কাজের মিনিট/দিন', 'Working Minutes/day', '', 480),
      I('eff', 'এফিশিয়েন্সি', 'Efficiency', '%', 75),
      I('availOps', 'উপলব্ধ অপারেটর', 'Available Operators', '', 30),
    ],
    compute: (v) => {
      const req = IeFormulas.manpowerRequired(v.target, v.smv, v.minutes, v.eff);
      return [
        r('অপারেটর লাগবে', 'Operators Required', req),
        r('অপারেটর লাগবে (রাউন্ড আপ)', 'Operators Required (rounded up)', Math.ceil(req), '', 0),
        r('ক্যাপাসিটি (পিস/দিন)', 'Capacity (pcs/day)', IeFormulas.lineCapacityPcs(v.availOps, v.minutes, v.eff, v.smv), 'pcs', 0),
      ];
    },
  },
  {
    id: 'ie-oee', category: 'ie',
    titleBn: 'OEE (%)', titleEn: 'OEE (%)',
    formulaBn: 'Availability% = (Planned − Downtime) / Planned × 100  •  OEE = Avail × Perf × Quality / 10,000',
    formulaEn: 'Availability% = (Planned − Downtime) / Planned × 100  •  OEE = Avail × Perf × Quality / 10,000',
    hasMainResult: false,
    inputs: [
      I('planned', 'পরিকল্পিত সময়', 'Planned Time', 'min', 480),
      I('downtime', 'ডাউনটাইম', 'Downtime', 'min', 48),
      I('idealCycle', 'আইডিয়াল সাইকেল', 'Ideal Cycle Time', 'min/pc', 0.48),
      I('total', 'মোট পিস', 'Total Pieces', '', 765),
      I('good', 'ভালো পিস', 'Good Pieces', '', 750),
    ],
    compute: (v) => {
      const avail = IeFormulas.oeeAvailabilityPct(v.planned, v.downtime);
      const operating = v.planned - v.downtime;
      const perf = IeFormulas.oeePerformancePct(v.idealCycle, v.total, operating);
      const qual = IeFormulas.oeeQualityPct(v.good, v.total);
      return [
        r('অ্যাভেইলেবিলিটি', 'Availability', avail, '%'),
        r('পারফরম্যান্স', 'Performance', perf, '%'),
        r('কোয়ালিটি', 'Quality', qual, '%'),
        r('OEE', 'OEE', IeFormulas.oeePct(avail, perf, qual), '%'),
      ];
    },
  },
  {
    id: 'ie-fuel', category: 'ie',
    titleBn: 'ফুয়েল ও এমিশন', titleEn: 'Fuel & Emissions',
    formulaBn: 'মোট ফুয়েল = ব্যবহার/ঘণ্টা × ঘণ্টা  •  CO₂ (kg) = ফুয়েল × ফ্যাক্টর  •  ডিজেল 2.68 kg/L, প্রাকৃতিক গ্যাস 2.04 kg/m³ (DEFRA 2024)',
    formulaEn: 'Total Fuel = Use/hr × Hours  •  CO₂ (kg) = Fuel × Factor  •  Diesel 2.68 kg/L, natural gas 2.04 kg/m³ (DEFRA 2024)',
    hasMainResult: false,
    inputs: [
      I('use', 'ফুয়েল ব্যবহার/ঘণ্টা (L বা m³)', 'Fuel Use per Hour (L or m³)', '', 10),
      I('hours', 'চলার সময়', 'Operating Time', 'h', 8),
      I('factor', 'এমিশন ফ্যাক্টর (kg CO₂/ইউনিট)', 'Emission Factor (kg CO₂/unit)', '', 2.68),
      I('price', 'ফুয়েল দাম', 'Fuel Price', 'per unit', 100),
    ],
    compute: (v) => {
      const total = IeFormulas.fuelTotalUsed(v.use, v.hours);
      return [
        r('মোট ফুয়েল', 'Total Fuel Used', total, '', 0),
        r('মোট ফুয়েল কস্ট', 'Total Fuel Cost', IeFormulas.fuelTotalCost(total, v.price)),
        r('CO₂ এমিশন', 'CO₂ Emissions', IeFormulas.fuelCo2Kg(total, v.factor), 'kg'),
        r('CO₂ এমিশন/ঘণ্টা', 'CO₂ Emissions per Hour', IeFormulas.fuelCo2Kg(v.use, v.factor), 'kg'),
      ];
    },
  },
  {
    id: 'ie-motor', category: 'ie',
    titleBn: 'মোটর বিদ্যুৎ খরচ', titleEn: 'Motor Electricity Cost',
    formulaBn: 'ইউনিট/দিন = kW × ঘণ্টা × লোড% / 100 • খরচ = ইউনিট × ট্যারিফ • মাসিক খরচ = দৈনিক × 30',
    formulaEn: 'Units/day = kW × Hours × Load% / 100 • Cost = Units × Tariff • Monthly cost = Daily × 30',
    hasMainResult: false,
    inputs: [
      I('power', 'মোটর পাওয়ার', 'Motor Power', 'kW', 75),
      I('hours', 'চলার সময়', 'Running Hours', 'h/day', 16),
      I('load', 'লোড', 'Load', '%', 80),
      I('tariff', 'ট্যারিফ', 'Tariff', '/unit', 12),
    ],
    compute: (v) => {
      const units = (v.power * v.hours * v.load) / 100;
      return [
        r('বিদ্যুৎ ব্যবহার', 'Units per Day', units, 'kWh', 0),
        r('দৈনিক খরচ', 'Cost per Day', units * v.tariff),
        r('মাসিক খরচ (30 দিন)', 'Cost per Month (30 days)', units * v.tariff * 30),
      ];
    },
  },
];

// ─── Categories ─────────────────────────────────────────────────────────────
export const categories = [
  { id: 'spinning', titleBn: 'স্পিনিং', titleEn: 'Spinning', descBn: 'কাউন্ট, টুইস্ট, স্ট্রেনথ ও প্রডাকশন ক্যালকুলেটর', descEn: 'Count, twist, strength and production calculators', icon: 'spinning' },
  { id: 'weaving', titleBn: 'উইভিং', titleEn: 'Weaving', descBn: 'জিএসএম, রিড, ওজন, এফিশিয়েন্সি ও প্রডাকশন', descEn: 'GSM, reed, weight, efficiency and production', icon: 'weaving' },
  { id: 'knitting', titleBn: 'নিটিং', titleEn: 'Knitting', descBn: 'জিএসএম, স্টিচ, প্রডাকশন ও টাইটনেস ফ্যাক্টর', descEn: 'GSM, stitch, production and tightness factor', icon: 'knitting' },
  { id: 'dyeing', titleBn: 'ডাইং', titleEn: 'Dyeing', descBn: 'লিকার রেশিও, কেমিক্যাল ডোজিং ও রেসিপি স্কেলিং', descEn: 'Liquor ratio, chemical dosing and recipe scaling', icon: 'dyeing' },
  { id: 'garments', titleBn: 'গার্মেন্টস', titleEn: 'Garments', descBn: 'এফিশিয়েন্সি, কনসাম্পশন, টার্গেট ও কস্টিং', descEn: 'Efficiency, consumption, target and costing', icon: 'garments' },
  { id: 'ttqc', titleBn: 'টি.টি.কিউ.সি', titleEn: 'TTQC', descBn: 'AQL, ডিফেক্ট রেট, DHU ও কোয়ালিটি মেট্রিক্স', descEn: 'AQL, defect rate, DHU and quality metrics', icon: 'ttqc' },
  { id: 'converter', titleBn: 'কনভার্টার', titleEn: 'Converter', descBn: 'দৈর্ঘ্য, ওজন, সুতার কাউন্ট ও তাপমাত্রা রূপান্তরকারী', descEn: 'Length, weight, yarn count and temperature converters', icon: 'converter' },
  { id: 'finishing', titleBn: 'ফিনিশিং', titleEn: 'Finishing', descBn: 'শ্রিংকেজ, স্টেনটার, জিএসএম ও প্যাড পিক-আপ', descEn: 'Shrinkage, stenter, GSM and pad pick-up', icon: 'finishing' },
  { id: 'printing', titleBn: 'প্রিন্টিং', titleEn: 'Printing', descBn: 'পেস্ট, স্ক্রিন রিপিট ও প্রিন্ট প্রডাকশন', descEn: 'Paste, screen repeat and print production', icon: 'printing' },
  { id: 'spinning-prep', titleBn: 'স্পিনিং প্রিপ', titleEn: 'Spinning Prep', descBn: 'ব্লোরুম, কার্ডিং, ড্র ফ্রেম ও কম্বার', descEn: 'Blowroom, carding, draw frame and comber', icon: 'spinning-prep' },
  { id: 'weaving-prep', titleBn: 'উইভিং প্রিপ', titleEn: 'Weaving Prep', descBn: 'ওয়ার্পিং, সাইজিং ও ওয়াইন্ডিং', descEn: 'Warping, sizing and winding', icon: 'weaving-prep' },
  { id: 'ie', titleBn: 'আই.ই.', titleEn: 'IE', descBn: 'SMV, লাইন ব্যালেন্স, ম্যানপাওয়ার ও OEE', descEn: 'SMV, line balance, manpower and OEE', icon: 'ie' },
];

/** URL slug per category (kept identical to the category id). */
export const CATEGORY_IDS = categories.map((c) => c.id);

export function categoryById(id) {
  return categories.find((c) => c.id === id) || null;
}

// ─── Registry helpers ───────────────────────────────────────────────────────
export function findCalculator(id) {
  return calculators.find((c) => c.id === id) || null;
}

export function calculatorsForCategory(categoryId) {
  return calculators.filter((c) => c.category === categoryId);
}

/** Default raw input strings (from CalcInput.defaultValue) for a calculator. */
export function defaultRawInputs(def) {
  const raw = {};
  for (const input of def.inputs) {
    raw[input.key] = input.defaultValue === null || input.defaultValue === undefined
      ? ''
      : String(input.defaultValue);
  }
  return raw;
}

/**
 * Live auto-calculation: parses the raw input strings and runs
 * def.compute, or returns null when any required input is missing or
 * invalid. Never throws.
 */
// Lab colour coordinates (a*/b* are routinely negative); mirrors
// SIGNED_KEYS in validation.js.
const SIGNED_KEYS = new Set(['l1', 'a1', 'b1', 'l2', 'a2', 'b2']);

export function tryCompute(def, rawInput) {
  const raw = rawInput ?? defaultRawInputs(def);
  const values = {};
  for (const input of def.inputs) {
    const parsed = parseStrictNumber(String(raw[input.key] ?? '').trim());
    if (parsed === null) return null;
    if (parsed < 0 && !SIGNED_KEYS.has(input.key)) return null;
    values[input.key] = parsed;
  }
  try {
    return def.compute(values, {});
  } catch {
    return null;
  }
}

// Local strict number parse (same shape as Dart's double.tryParse for the
// inputs this app accepts). Kept here to avoid a circular import.
function parseStrictNumber(text) {
  if (typeof text === 'number') return Number.isFinite(text) ? text : null;
  if (typeof text !== 'string') return null;
  const t = text.trim();
  if (t === '') return null;
  if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(t)) return null;
  const v = Number(t);
  return Number.isFinite(v) ? v : null;
}

// ─── Search ─────────────────────────────────────────────────────────────────
const searchSynonyms = {
  'উৎপাদন': ['প্রডাকশন', 'production'],
  'প্রডাকশন': ['উৎপাদন', 'production'],
  'খরচ': ['কস্ট', 'cost'],
  'কস্ট': ['খরচ', 'cost'],
  'আর্দ্রতা': ['ময়েশ্চার', 'moisture', 'regain'],
  'আইপিআই': ['ইমপারফেকশন', 'imperfection', 'ipi'],
  'ডেল্টা': ['δε', 'delta', 'রঙের পার্থক্য', 'colour difference'],
  'kwh': ['motor', 'electricity', 'বিদ্যুৎ', 'মোটর'],
  'মোটর': ['motor', 'electricity', 'বিদ্যুৎ', 'kwh'],
};

// Extra lookup terms for calculators added after the Flutter v1.0.33 port.
const searchAliases = {
  'sp-moisture': ['moisture regain', 'আর্দ্রতা', 'ওজন সংশোধন', 'conditioned weight'],
  'sp-imperfection': ['ipi', 'আইপিআই', 'ইমপারফেকশন', 'thin thick neps'],
  'dy-deltae': ['delta e', 'deltae', 'δε', 'ডেল্টা', 'রঙের পার্থক্য', 'colour difference'],
  'ie-motor': ['kwh', 'বিদ্যুৎ খরচ', 'মোটর খরচ', 'electricity cost', 'energy cost', 'units'],
};

function searchHaystack(c) {
  const cat = categories.find((k) => k.id === c.category) || categories[0];
  const parts = [
    c.titleBn, c.titleEn, c.id, c.category,
    cat.titleBn, cat.titleEn, cat.descBn, cat.descEn,
    c.formulaBn, c.formulaEn,
    ...(c.formulaNoteBn ? [c.formulaNoteBn] : []),
    ...(c.formulaNoteEn ? [c.formulaNoteEn] : []),
    ...(searchAliases[c.id] || []),
  ];
  for (const i of c.inputs) parts.push(i.key, i.labelBn, i.labelEn, i.unit);
  return parts.join(' ').toLowerCase();
}

export function searchCalculators(query, categoryId = null) {
  const q = String(query ?? '').trim().toLowerCase();
  let pool = calculators;
  if (categoryId) pool = pool.filter((c) => c.category === categoryId);
  if (q === '') return categoryId ? pool.slice() : [];
  const terms = [q, ...(searchSynonyms[q] || [])];
  return pool.filter((c) => {
    const hay = searchHaystack(c);
    return terms.some((t) => hay.includes(t));
  });
}

// ─── Popular / related ──────────────────────────────────────────────────────
const curatedPopularIds = ['sp-count', 'wv-gsm', 'gm-consumption', 'co-unit'];

export function popularCalculators(historyCalcIds = []) {
  const seen = new Set();
  const out = [];
  const addId = (id) => {
    if (seen.has(id)) return;
    const calc = findCalculator(id);
    if (!calc) return;
    seen.add(id);
    out.push(calc);
  };
  for (const id of historyCalcIds) {
    addId(id);
    if (out.length >= 4) return out;
  }
  for (const id of curatedPopularIds) {
    addId(id);
    if (out.length >= 4) break;
  }
  return out;
}

export const relatedCrossLinks = {
  'sp-count': ['co-unit', 'wv-gsm'],
  'wv-gsm': ['sp-count', 'co-unit'],
  'co-unit': ['sp-count', 'wv-gsm'],
  'sp-sample-count': ['sp-count', 'tt-sample-gsm'],
  'tt-sample-gsm': ['sp-sample-count', 'wv-gsm'],
  'gm-smv-ops': ['ie-smv', 'gm-cm-salary', 'gm-fob'],
  'ie-smv': ['gm-smv-ops', 'gm-cm-salary'],
  'gm-cm-salary': ['gm-smv-ops', 'ie-smv', 'gm-fob'],
  'gm-fob': ['gm-cm-salary', 'gm-smv-ops', 'gm-fabric-tshirt'],
  'gm-fabric-tshirt': ['gm-consumption', 'gm-fabric-cost'],
  'gm-consumption': ['gm-fabric-tshirt', 'gm-fabric-cost'],
  'gm-fabric-cost': ['gm-fabric-tshirt', 'gm-consumption'],
};

export function relatedCalculators(calcId, max = 4) {
  const def = findCalculator(calcId);
  if (!def) return [];
  const out = [];
  const seen = new Set([calcId]);
  const addId = (id) => {
    if (out.length >= max || seen.has(id)) return;
    seen.add(id);
    const calc = findCalculator(id);
    if (calc) out.push(calc);
  };
  for (const id of relatedCrossLinks[calcId] || []) addId(id);
  for (const c of calculatorsForCategory(def.category)) {
    addId(c.id);
    if (out.length >= max) break;
  }
  return out;
}

export { splitFormulaLines };
export default calculators;
