'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { History, ListChecks } from 'lucide-react';
import { fobInput, fobPerDozen } from '../../core/costing';
import { formatDecimal, r, splitFormulaLines } from '../../core/format';
import { parseNum } from '../../core/validation';
import { findCalculator } from '../../utils/calculators';
import { takeRestoreInputs } from '../../utils/storage';
import { buildShareText } from '../../utils/shareText';
import { openFeedback } from '../../utils/feedback';
import { useApp } from '../../context/AppContext';
import { useLang } from '../../context/LangContext';
import {
  CalcHeader,
  CalcCard,
  Field,
  ResultCard,
  FormulaBox,
  RelatedList,
  ReportErrorLink,
  btnOutline,
  btnTonal,
  mutedText,
  useShareToast,
} from './CalcUI';

const FIELDS = [
  { key: 'fabric', bn: 'ফ্যাব্রিক খরচ', en: 'Fabric Cost', def: '200', unit: '', shareLabelBn: 'ফ্যাব্রিক খরচ', shareLabelEn: 'Fabric Cost' },
  { key: 'trims', bn: 'ট্রিমস খরচ', en: 'Trims Cost', def: '30', unit: '', shareLabelBn: 'ট্রিমস খরচ', shareLabelEn: 'Trims Cost' },
  { key: 'cm', bn: 'CM খরচ', en: 'CM Cost', def: '22', unit: '', shareLabelBn: 'CM খরচ', shareLabelEn: 'CM Cost' },
  { key: 'washing', bn: 'ওয়াশিং খরচ', en: 'Washing Cost', def: '15', unit: '', shareLabelBn: 'ওয়াশিং খরচ', shareLabelEn: 'Washing Cost' },
  { key: 'testing', bn: 'টেস্টিং খরচ', en: 'Testing Cost', def: '5', unit: '', shareLabelBn: 'টেস্টিং খরচ', shareLabelEn: 'Testing Cost' },
  { key: 'overhead', bn: 'ওভারহেড খরচ', en: 'Overhead Cost', def: '10', unit: '', shareLabelBn: 'ওভারহেড খরচ', shareLabelEn: 'Overhead Cost' },
  { key: 'profit', bn: 'লাভ', en: 'Profit', def: '10', unit: '%', shareLabelBn: 'লাভ', shareLabelEn: 'Profit' },
  { key: 'commission', bn: 'কমিশন', en: 'Commission', def: '5', unit: '%', shareLabelBn: 'কমিশন', shareLabelEn: 'Commission' },
];

const DEFAULTS = Object.fromEntries(FIELDS.map((f) => [f.key, f.def]));

/** FOB result from the eight raw fields, or null when any is invalid. */
function deriveFob(vals) {
  const n = FIELDS.map((f) => parseNum(vals[f.key]));
  if (n.some((v) => v === null)) return null;
  try {
    const fob = fobInput({
      fabricCost: n[0],
      trimsCost: n[1],
      cmCost: n[2],
      washingCost: n[3],
      testingCost: n[4],
      overheadCost: n[5],
      profitPct: n[6],
      commissionPct: n[7],
    });
    return { ...fob, dozen: fobPerDozen(fob.fobPerPiece) };
  } catch {
    return null;
  }
}

export default function CostSheet() {
  const { isBn, t } = useLang();
  const { addHistory, showToast } = useApp();
  const shareToast = useShareToast();
  const def = findCalculator('gm-fob');
  const fobDefTitle = isBn ? def.titleBn : def.titleEn;
  const title = isBn ? 'FOB কস্ট শিট' : 'FOB Cost Sheet';

  const [vals, setVals] = useState(DEFAULTS);
  const formulaRef = useRef(null);

  // ── Mount: restore history inputs (same keys as the gm-fob calculator) ────
  useEffect(() => {
    const restored = takeRestoreInputs('gm-fob');
    if (restored && Object.keys(restored).length > 0) {
      const next = { ...DEFAULTS };
      for (const f of FIELDS) {
        if (restored[f.key] !== undefined) next[f.key] = restored[f.key];
      }
      /* eslint-disable react-hooks/set-state-in-effect */
      setVals(next);
      /* eslint-enable react-hooks/set-state-in-effect */
    }
  }, []);

  const fob = deriveFob(vals);

  const handleChange = (key, value) => {
    setVals((prev) => ({ ...prev, [key]: value }));
  };

  const collectInputs = () =>
    Object.fromEntries(FIELDS.map((f) => [f.key, String(vals[f.key] ?? '').trim()]));

  const handleSave = () => {
    if (!fob) return;
    addHistory({
      calcId: 'gm-fob',
      title: fobDefTitle,
      summary: `FOB ${formatDecimal(fob.fobPerPiece)}/pc • ${isBn ? 'মোট' : 'Total'} ${formatDecimal(
        fob.totalCost,
      )} • ${isBn ? 'লাভ' : 'Profit'} ${String(vals.profit).trim()}% • ${isBn ? 'কমিশন' : 'Commission'} ${String(
        vals.commission,
      ).trim()}%`,
      at: new Date().toISOString(),
      inputs: collectInputs(),
    });
    showToast(t('savedToHistory'));
  };

  const handleReset = () => {
    setVals({ ...DEFAULTS });
  };

  const handleShare = async () => {
    if (!fob) return;
    const text = buildShareText({
      title,
      inputs: FIELDS.map((f) => [
        isBn ? f.shareLabelBn : f.shareLabelEn,
        f.unit === '%' ? `${String(vals[f.key]).trim()}%` : String(vals[f.key]).trim(),
      ]),
      results: [
        [isBn ? 'মোট খরচ' : 'Total Cost', formatDecimal(fob.totalCost)],
        [isBn ? 'FOB প্রতি পিস' : 'FOB per Piece', formatDecimal(fob.fobPerPiece)],
        [isBn ? 'FOB প্রতি ডজন' : 'FOB per Dozen', formatDecimal(fob.dozen)],
      ],
      formula: isBn ? def.formulaBn : def.formulaEn,
      isBn,
    });
    await shareToast(title, text);
  };

  const inputs = collectInputs();
  const reportDetails = Object.entries(inputs)
    .map(([k, v]) => `${k}: ${v}`)
    .join(', ');

  const results = fob
    ? [
        r('মোট খরচ', 'Total Cost', fob.totalCost),
        r('FOB প্রতি পিস', 'FOB per Piece', fob.fobPerPiece),
        r('FOB প্রতি ডজন', 'FOB per Dozen', fob.dozen),
      ]
    : null;

  const formulaLines = splitFormulaLines(isBn ? def.formulaBn : def.formulaEn);
  const formulaNote = (isBn ? def.formulaNoteBn : def.formulaNoteEn) || null;

  return (
    <div className="mx-auto max-w-2xl">
      <CalcHeader
        calcId="gm-fob"
        title={title}
        menuProps={{
          shareEnabled: fob !== null,
          onShare: handleShare,
          onShowFormula: () => formulaRef.current?.expandAndReveal(),
          onReportError: () =>
            openFeedback({ calculatorName: title, details: reportDetails, t, onFail: showToast }),
        }}
      />

      <div className="mt-4 space-y-4">
        {results ? (
          <ResultCard results={results} isBn={isBn} onShare={handleShare} t={t} />
        ) : (
          <p className={`text-[13px] leading-relaxed ${mutedText}`}>
            {isBn
              ? 'সব খরচের ঘরে সংখ্যা দিন — ফলাফল এখানে দেখাবে।'
              : 'Enter a number in every cost field — the result shows here.'}
          </p>
        )}

        <CalcCard title={isBn ? 'খরচের লাইন' : 'Cost Lines'}>
          <div className="space-y-2.5">
            {FIELDS.map((f) => (
              <Field
                key={f.key}
                label={isBn ? f.bn : f.en}
                value={vals[f.key]}
                onChange={(v) => handleChange(f.key, v)}
                unit={f.unit}
                t={t}
              />
            ))}
          </div>
        </CalcCard>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleSave}
            disabled={!fob}
            className={`${btnTonal} flex-1`}
          >
            <History size={18} />
            <span className="truncate">{t('saveToHistory')}</span>
          </button>
          <button type="button" onClick={handleReset} className={btnOutline}>
            {t('reset')}
          </button>
        </div>

        <div className="pt-2">
          <RelatedList currentId="gm-fob" />
        </div>

        <Link href="/smv-ops" className={`${btnOutline} w-full`}>
          <ListChecks size={18} />
          {isBn ? 'SMV ব্রেকডাউন খুলুন' : 'Open SMV Breakdown'}
        </Link>

        <FormulaBox
          ref={formulaRef}
          lines={formulaLines}
          note={formulaNote}
          isBn={isBn}
          t={t}
        />

        <ReportErrorLink calculatorName={title} details={reportDetails} />
      </div>
    </div>
  );
}
