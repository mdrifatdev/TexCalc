'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { History, Plus, ReceiptText, Trash2 } from 'lucide-react';
import {
  bottleneckOperation,
  garmentSmv,
  makeSmvOperation,
  smvMinOf,
} from '../../core/costing';
import {
  formatDecimal,
  r,
  rt,
  splitFormulaLines,
} from '../../core/format';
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

let rowSeq = 0;
function makeRow({ name = '', observed = '', rating = '', allowance = '' }) {
  rowSeq += 1;
  return { key: rowSeq, name, observed, rating, allowance };
}

function defaultRows() {
  return [
    makeRow({ name: 'Shoulder join', observed: '0.8', rating: '100', allowance: '10' }),
    makeRow({ name: 'Side seam', observed: '1.2', rating: '100', allowance: '10' }),
    makeRow({ name: 'Bottom hem', observed: '0.9', rating: '100', allowance: '10' }),
  ];
}

/** The operation a row describes, or null when any number is invalid. */
function operationOf(row) {
  const obs = parseNum(row.observed);
  const rate = parseNum(row.rating);
  const allow = parseNum(row.allowance);
  if (obs === null || rate === null || allow === null) return null;
  try {
    return makeSmvOperation({
      name: row.name.trim() === '' ? '—' : row.name.trim(),
      observedMin: obs,
      ratingPct: rate,
      allowancePct: allow,
    });
  } catch {
    return null;
  }
}

export default function SmvBreakdown() {
  const { isBn, t } = useLang();
  const { addHistory, showToast } = useApp();
  const shareToast = useShareToast();
  const def = findCalculator('gm-smv-ops');
  const title = isBn ? def.titleBn : def.titleEn;

  const [rows, setRows] = useState(defaultRows);
  const formulaRef = useRef(null);

  // ── Mount: restore history rows (op0_name, op1_name, …) ───────────────────
  useEffect(() => {
    const restored = takeRestoreInputs('gm-smv-ops');
    if (restored && Object.keys(restored).some((k) => k.startsWith('op0_'))) {
      const next = [];
      for (let i = 0; restored[`op${i}_name`] !== undefined; i += 1) {
        next.push(
          makeRow({
            name: restored[`op${i}_name`] ?? '',
            observed: restored[`op${i}_observed`] ?? '',
            rating: restored[`op${i}_rating`] ?? '',
            allowance: restored[`op${i}_allowance`] ?? '',
          }),
        );
      }
      if (next.length > 0) {
        /* eslint-disable react-hooks/set-state-in-effect */
        setRows(next);
        /* eslint-enable react-hooks/set-state-in-effect */
      }
    }
  }, []);

  // ── Derived results (live on every keystroke) ─────────────────────────────
  const perRow = rows.map((row) => {
    const op = operationOf(row);
    return { op, smv: op ? smvMinOf(op) : null };
  });
  const ops = perRow.map((p) => p.op).filter(Boolean);
  const hasInvalidRow = perRow.some((p) => p.op === null);
  const total = ops.length > 0 ? garmentSmv(ops) : null;
  const bottleneck = ops.length > 0 ? bottleneckOperation(ops) : null;
  const bottleneckSmv = bottleneck ? smvMinOf(bottleneck) : null;

  const updateRow = (index, field, value) => {
    setRows((prev) => prev.map((row, i) => (i === index ? { ...row, [field]: value } : row)));
  };

  const removeRow = (index) => {
    setRows((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : prev));
  };

  const addRow = () => {
    setRows((prev) => [...prev, makeRow({ name: '', observed: '', rating: '100', allowance: '10' })]);
  };

  const handleReset = () => {
    setRows(defaultRows());
  };

  const collectInputs = () => {
    const inputs = {};
    rows.forEach((row, i) => {
      inputs[`op${i}_name`] = row.name.trim();
      inputs[`op${i}_observed`] = row.observed.trim();
      inputs[`op${i}_rating`] = row.rating.trim();
      inputs[`op${i}_allowance`] = row.allowance.trim();
    });
    return inputs;
  };

  const handleSave = () => {
    if (total === null) return;
    addHistory({
      calcId: 'gm-smv-ops',
      title,
      summary: `${isBn ? 'পোশাকের SMV' : 'Garment SMV'} ${formatDecimal(total)} min • ${ops.length} ${
        isBn ? 'অপারেশন' : 'ops'
      }${
        bottleneck
          ? ` • ${isBn ? 'বোতলনেক' : 'Bottleneck'}: ${bottleneck.name}`
          : ''
      }`,
      at: new Date().toISOString(),
      inputs: collectInputs(),
    });
    showToast(t('savedToHistory'));
  };

  const handleShare = async () => {
    if (total === null) return;
    const formula = isBn ? def.formulaBn : def.formulaEn;
    const text = buildShareText({
      title,
      inputs: ops.map((op) => [
        op.name,
        `${formatDecimal(op.observedMin)} min • ${formatDecimal(op.ratingPct)}% • ${formatDecimal(op.allowancePct)}%`,
      ]),
      results: [
        [isBn ? 'পোশাকের SMV' : 'Garment SMV', `${formatDecimal(total)} min`],
        ...(bottleneck
          ? [
              [
                isBn ? 'বোতলনেক অপারেশন' : 'Bottleneck Operation',
                `${bottleneck.name} (${formatDecimal(bottleneckSmv)} min)`,
              ],
            ]
          : []),
      ],
      formula,
      isBn,
    });
    await shareToast(title, text);
  };

  const reportDetails = ops
    .map((op) => `${op.name}: ${op.observedMin} min, ${op.ratingPct}%, ${op.allowancePct}%`)
    .join(' • ');

  const results =
    total === null
      ? null
      : [
          r('পোশাকের SMV', 'Garment SMV', total, 'min'),
          ...(bottleneck
            ? [
                rt(
                  'বোতলনেক অপারেশন',
                  'Bottleneck Operation',
                  `${bottleneck.name} — ${formatDecimal(bottleneckSmv)} min`,
                ),
              ]
            : []),
          ...ops.map((op) => r(op.name, op.name, smvMinOf(op), 'min')),
        ];

  const formulaLines = splitFormulaLines(isBn ? def.formulaBn : def.formulaEn);
  const formulaNote = (isBn ? def.formulaNoteBn : def.formulaNoteEn) || null;

  return (
    <div className="mx-auto max-w-2xl">
      <CalcHeader
        calcId="gm-smv-ops"
        title={title}
        menuProps={{
          shareEnabled: total !== null,
          onShare: handleShare,
          onShowFormula: () => formulaRef.current?.expandAndReveal(),
          onReportError: () =>
            openFeedback({ calculatorName: title, details: reportDetails, t, onFail: showToast }),
        }}
      />

      <div className="mt-4 space-y-4">
        {results ? (
          <>
            <ResultCard results={results} isBn={isBn} onShare={handleShare} t={t} />
            {bottleneck ? (
              <p className="text-[13px] leading-relaxed">
                {isBn
                  ? `⚠️ ${bottleneck.name} সবচেয়ে ধীর অপারেশন — এটিই লাইনের গতি ঠিক করে।`
                  : `⚠️ ${bottleneck.name} is the slowest operation — it sets the pace of the line.`}
              </p>
            ) : null}
          </>
        ) : (
          <p className={`text-[13px] leading-relaxed ${mutedText}`}>
            {isBn
              ? 'অন্তত একটি অপারেশন যোগ করুন — নাম, পর্যবেক্ষিত সময়, রেটিং ও ভাতা দিন।'
              : 'Add at least one operation — name, observed time, rating and allowance.'}
          </p>
        )}

        {hasInvalidRow ? (
          <p className="text-[13px] leading-relaxed text-red-600 dark:text-red-400" role="alert">
            {isBn
              ? 'অসম্পূর্ণ বা ভুল সারি মোটে ধরা হয়নি।'
              : 'Incomplete or invalid rows are excluded from the total.'}
          </p>
        ) : null}

        <CalcCard title={isBn ? 'অপারেশনসমূহ' : 'Operations'}>
          <div className="space-y-3">
            {rows.map((row, i) => (
              <div
                key={row.key}
                className="rounded-2xl border border-light-border p-3 dark:border-dark-border"
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    {isBn ? `অপারেশন ${i + 1}` : `Operation ${i + 1}`}
                  </span>
                  {rows.length > 1 ? (
                    <button
                      type="button"
                      onClick={() => removeRow(i)}
                      title={isBn ? 'বাদ দিন' : 'Remove'}
                      aria-label={isBn ? 'বাদ দিন' : 'Remove'}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-light-muted transition-colors hover:bg-red-500/10 hover:text-red-500 dark:text-dark-muted"
                    >
                      <Trash2 size={17} />
                    </button>
                  ) : null}
                </div>
                <Field
                  label={isBn ? 'অপারেশনের নাম' : 'Operation name'}
                  value={row.name}
                  onChange={(v) => updateRow(i, 'name', v)}
                  inputMode="text"
                  t={t}
                />
                <div className="mt-2.5 space-y-2.5">
                  <Field
                    label={isBn ? 'পর্যবেক্ষিত সময়' : 'Observed Time'}
                    value={row.observed}
                    onChange={(v) => updateRow(i, 'observed', v)}
                    unit="min"
                    t={t}
                  />
                  <Field
                    label={isBn ? 'পারফরম্যান্স রেটিং' : 'Performance Rating'}
                    value={row.rating}
                    onChange={(v) => updateRow(i, 'rating', v)}
                    unit="%"
                    t={t}
                  />
                  <Field
                    label={isBn ? 'ভাতা' : 'Allowance'}
                    value={row.allowance}
                    onChange={(v) => updateRow(i, 'allowance', v)}
                    unit="%"
                    t={t}
                  />
                </div>
              </div>
            ))}
          </div>
          <button type="button" onClick={addRow} className={`${btnOutline} mt-3 w-full`}>
            <Plus size={18} />
            {isBn ? 'অপারেশন যোগ করুন' : 'Add operation'}
          </button>
        </CalcCard>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleSave}
            disabled={total === null}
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
          <RelatedList currentId="gm-smv-ops" />
        </div>

        <Link href="/cost-sheet" className={`${btnOutline} w-full`}>
          <ReceiptText size={18} />
          {isBn ? 'FOB কস্ট শিট খুলুন' : 'Open FOB Cost Sheet'}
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
