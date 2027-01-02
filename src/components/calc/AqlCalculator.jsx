'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, History } from 'lucide-react';
import {
  AQL_LEVELS,
  INSPECTION_LEVELS,
  getAqlResult,
} from '../../core/aql';
import { rt } from '../../core/format';
import {
  FieldKind,
  fieldErrorMessage,
  parseNonNegativeInt,
  parseNum,
} from '../../core/validation';
import { findCalculator } from '../../utils/calculators';
import { inputsKey, takeRestoreInputs } from '../../utils/storage';
import { buildShareText } from '../../utils/shareText';
import { openFeedback } from '../../utils/feedback';
import { useApp } from '../../context/AppContext';
import { useLang } from '../../context/LangContext';
import {
  CalcHeader,
  CalcCard,
  ErrorRow,
  Field,
  SelectField,
  ResultCard,
  FormulaBox,
  RelatedList,
  ReportErrorLink,
  BottomBar,
  btnPrimary,
  btnOutline,
  useShareToast,
} from './CalcUI';

const DEFAULTS = { lot: '1000', defects: '0', aql: '2.5', level: 'G2' };
const FORMULA_LINE = 'ISO 2859-1 — General Inspection Level II (G2) default';

/** Dart int.tryParse for the shapes AQL needs: optional sign + digits. */
function parseDartInt(text) {
  const t = String(text ?? '').trim();
  if (!/^[+-]?\d+$/.test(t)) return null;
  const v = Number(t);
  return Number.isSafeInteger(v) ? v : null;
}

/** All derived AQL values from the raw form fields (pure). */
function derive(form) {
  const lotText = form.lot.trim();
  const lot = parseDartInt(lotText);
  let lotReason = null;
  if (lotText !== '' && lot === null) {
    const asDouble = parseNum(lotText);
    lotReason = asDouble === null ? 'notANumber' : asDouble < 0 ? 'negative' : 'notAnInteger';
  }
  const lotInvalid = lotText !== '' && lot === null;
  const lotTooSmall = lot !== null && lot < 2;

  const defectsText = form.defects.trim();
  const defects = parseNonNegativeInt(defectsText);
  const defectsInvalid = defectsText !== '' && defects === null;

  const result = lot === null || lot < 2 ? null : getAqlResult(lot, form.aql, form.level);
  return { lotText, lot, lotReason, lotInvalid, lotTooSmall, defectsText, defects, defectsInvalid, result };
}

export default function AqlCalculator() {
  const { isBn, t } = useLang();
  const { addHistory, showToast } = useApp();
  const shareToast = useShareToast();
  const def = findCalculator('tt-aql');
  const title = isBn ? def.titleBn : def.titleEn;

  const [form, setForm] = useState(DEFAULTS);
  const formRef = useRef(DEFAULTS);
  const userEditedRef = useRef(false);
  const lastSavedKeyRef = useRef(null);
  const autoSaveTimerRef = useRef(null);
  const savedTimerRef = useRef(null);
  const mountedRef = useRef(true);
  const formulaRef = useRef(null);
  const [justSaved, setJustSaved] = useState(false);

  const isBnRef = useRef(isBn);
  useEffect(() => {
    isBnRef.current = isBn;
  }, [isBn]);

  const saveHistory = useCallback(
    (f, d) => {
      if (!d.result || d.defectsInvalid || d.lotTooSmall) return;
      const useBn = isBnRef.current;
      const inputs = {
        lot: f.lot.trim(),
        defects: f.defects.trim(),
        aql: f.aql,
        level: f.level,
      };
      addHistory({
        calcId: 'tt-aql',
        title: useBn ? 'AQL স্যাম্পলিং' : 'AQL Sampling',
        summary: `Lot ${inputs.lot} • AQL ${f.aql} • Sample ${d.result.sample} • Ac ${d.result.accept} / Re ${d.result.reject}`,
        at: new Date().toISOString(),
        inputs,
      });
      lastSavedKeyRef.current = inputsKey(inputs);
    },
    [addHistory],
  );

  const scheduleAutoSave = useCallback(
    (f, d) => {
      if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
      autoSaveTimerRef.current = null;
      if (!userEditedRef.current || !d.result || d.defectsInvalid || d.lotTooSmall) return;
      autoSaveTimerRef.current = setTimeout(() => {
        autoSaveTimerRef.current = null;
        if (!mountedRef.current) return;
        const cur = formRef.current;
        const cd = derive(cur);
        if (!cd.result || cd.defectsInvalid || cd.lotTooSmall) return;
        const inputs = { lot: cur.lot.trim(), defects: cur.defects.trim(), aql: cur.aql, level: cur.level };
        if (inputsKey(inputs) === lastSavedKeyRef.current) return;
        saveHistory(cur, cd);
      }, 1000);
    },
    [saveHistory],
  );

  // ── Mount: restore history inputs (valid AQL / level values only) ─────────
  useEffect(() => {
    mountedRef.current = true;
    const restored = takeRestoreInputs('tt-aql');
    userEditedRef.current = false;
    lastSavedKeyRef.current = null;
    if (restored) {
      const next = { ...DEFAULTS };
      if (restored.lot !== undefined) next.lot = restored.lot;
      if (restored.defects !== undefined) next.defects = restored.defects;
      if (restored.aql !== undefined && AQL_LEVELS.includes(restored.aql)) next.aql = restored.aql;
      if (restored.level !== undefined && INSPECTION_LEVELS.includes(restored.level)) next.level = restored.level;
      formRef.current = next;
      /* eslint-disable react-hooks/set-state-in-effect */
      setForm(next);
      /* eslint-enable react-hooks/set-state-in-effect */
    }
    return () => {
      mountedRef.current = false;
      if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
      if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
    };
  }, []);

  const update = (patch) => {
    userEditedRef.current = true;
    const next = { ...formRef.current, ...patch };
    formRef.current = next;
    setForm(next);
    scheduleAutoSave(next, derive(next));
  };

  const flashSaved = () => {
    if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
    setJustSaved(true);
    savedTimerRef.current = setTimeout(() => {
      if (mountedRef.current) setJustSaved(false);
    }, 2000);
  };

  const handleCalculate = () => {
    const f = formRef.current;
    const d = derive(f);
    if (d.lotTooSmall) {
      showToast(t('lotTooSmall'));
      return;
    }
    if (d.lotInvalid) {
      showToast(fieldErrorMessage(d.lotReason ?? 'notANumber', FieldKind.positiveInteger, t));
      return;
    }
    if (d.defectsInvalid) {
      showToast(t('invalidDefects'));
      return;
    }
    if (d.result) {
      saveHistory(f, d);
      flashSaved();
    }
  };

  const handleReset = () => {
    if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
    autoSaveTimerRef.current = null;
    userEditedRef.current = false;
    const next = { ...DEFAULTS };
    formRef.current = next;
    setForm(next);
  };

  const d = derive(form);
  const { result, defects, lotInvalid, lotTooSmall, defectsInvalid, lotReason } = d;
  const passed = result !== null && defects !== null && defects <= result.accept;

  const lotErrorText =
    lotTooSmall
      ? t('lotTooSmall')
      : lotInvalid
        ? fieldErrorMessage(lotReason ?? 'notANumber', FieldKind.positiveInteger, t)
        : null;

  const handleShare = async () => {
    if (!result || defects === null) return;
    const text = buildShareText({
      title,
      inputs: [
        [t('lotSize'), form.lot.trim()],
        [t('aqlLevel'), form.aql],
        [t('inspectionLevel'), form.level],
        [t('defectsFound'), form.defects.trim()],
      ],
      results: [
        [t('sampleSize'), String(result.sample)],
        ['Accept (Ac)', String(result.accept)],
        ['Reject (Re)', String(result.reject)],
        [t('verdict'), defects <= result.accept ? t('pass') : t('fail')],
      ],
      formula: FORMULA_LINE,
      isBn,
    });
    await shareToast(title, text);
  };

  const reportDetails = `Lot ${form.lot.trim()} • AQL ${form.aql} • Level ${form.level} • Defects ${form.defects.trim()}`;

  const results = result
    ? [
        rt(t('lotRange'), t('lotRange'), result.range),
        rt('স্যাম্পল সাইজ', 'Sample Size', String(result.sample)),
        rt('Accept (Ac)', 'Accept (Ac)', String(result.accept)),
        rt('Reject (Re)', 'Reject (Re)', String(result.reject)),
        ...(defects !== null
          ? [
              rt(
                t('verdict'),
                t('verdict'),
                defects <= result.accept ? t('pass') : t('fail'),
              ),
            ]
          : []),
      ]
    : null;

  return (
    <div className="mx-auto max-w-2xl">
      <CalcHeader
        calcId="tt-aql"
        title={title}
        menuProps={{
          shareEnabled: result !== null && defects !== null,
          onShare: handleShare,
          onShowFormula: () => formulaRef.current?.expandAndReveal(),
          onReportError: () =>
            openFeedback({ calculatorName: title, details: reportDetails, t, onFail: showToast }),
          showDecimals: false,
        }}
      />

      <div className="mt-4 space-y-4">
        {result ? (
          <>
            <ResultCard results={results} isBn={isBn} onShare={handleShare} t={t} />
            {defects !== null ? (
              <p
                className={`text-[13px] leading-relaxed ${
                  passed ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
                }`}
              >
                {passed
                  ? isBn
                    ? `✅ পাওয়া ডিফেক্ট (${defects}) Accept সংখ্যার মধ্যে আছে — লট পাস।`
                    : `✅ Defects found (${defects}) are within Accept — lot passes.`
                  : isBn
                    ? `❌ পাওয়া ডিফেক্ট (${defects}) Accept সংখ্যা ছাড়িয়ে গেছে — লট ফেল।`
                    : `❌ Defects found (${defects}) exceed Accept — lot fails.`}
              </p>
            ) : null}
          </>
        ) : lotTooSmall || lotInvalid ? (
          <ErrorRow>{lotErrorText}</ErrorRow>
        ) : null}

        <CalcCard title={t('calculate')}>
          <Field
            label={t('lotSize')}
            value={form.lot}
            onChange={(v) => update({ lot: v })}
            unit="pcs"
            error={lotErrorText}
            t={t}
          />
          <div className="mt-2.5">
            <SelectField
              label={t('aqlLevel')}
              value={form.aql}
              onChange={(v) => update({ aql: v })}
              options={AQL_LEVELS.map((v) => ({ value: v, label: v }))}
            />
          </div>
          <div className="mt-2.5">
            <SelectField
              label={t('inspectionLevel')}
              value={form.level}
              onChange={(v) => update({ level: v })}
              options={INSPECTION_LEVELS.map((v) => ({ value: v, label: v }))}
            />
          </div>
          <div className="mt-2.5">
            <Field
              label={t('defectsFound')}
              value={form.defects}
              onChange={(v) => update({ defects: v })}
              error={defectsInvalid ? t('invalidDefects') : null}
              t={t}
            />
          </div>
        </CalcCard>

        <BottomBar>
          <div className="flex gap-3">
            <button type="button" onClick={handleCalculate} className={`${btnPrimary} flex-1`}>
              {justSaved ? <Check size={18} /> : <History size={18} />}
              <span className="truncate">{justSaved ? t('savedResult') : t('saveResult')}</span>
            </button>
            <button type="button" onClick={handleReset} className={btnOutline}>
              {t('reset')}
            </button>
          </div>
        </BottomBar>

        <div className="pt-2">
          <RelatedList currentId="tt-aql" />
        </div>

        <FormulaBox ref={formulaRef} lines={[FORMULA_LINE]} isBn={isBn} t={t} />

        <ReportErrorLink calculatorName={title} details={reportDetails} />
      </div>
    </div>
  );
}
