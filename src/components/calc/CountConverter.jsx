'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Copy, History, Info, Lightbulb, Share2 } from 'lucide-react';
import { SpinningFormulas } from '../../core/formulas';
import { formatDecimal, setResultDecimals } from '../../core/format';
import {
  FieldKind,
  fieldErrorMessage,
  parseNum,
} from '../../core/validation';
import { inputsKey, takeRestoreInputs } from '../../utils/storage';
import { buildShareText, copyText } from '../../utils/shareText';
import { openFeedback } from '../../utils/feedback';
import { useApp } from '../../context/AppContext';
import { useLang } from '../../context/LangContext';
import {
  CalcHeader,
  CalcCard,
  ErrorRow,
  Field,
  HintText,
  FormulaBox,
  RelatedList,
  ReportErrorLink,
  btnPrimary,
  btnOutline,
  mutedText,
  useShareToast,
} from './CalcUI';

const FIELDS = ['Ne', 'Tex', 'Denier', 'Nm'];
const EMPTY = { Ne: '', Tex: '', Denier: '', Nm: '' };
const FORMULA = 'Tex = 590.5 / Ne  •  Denier = 5315 / Ne  •  Nm = Ne × 1.693';
const TYPING = new Set(['-', '.', '-.']);

/**
 * Computes the four count fields from the field the user typed in.
 * Mirrors _CountConverterPageState._updateFrom: the source keeps its
 * raw text; the other three are cleared when the source is empty /
 * mid-typing / invalid, otherwise rewritten with the converted values.
 */
function computeFrom(from, text) {
  const raw = String(text ?? '');
  const t = raw.trim();
  const base = { ...EMPTY, [from]: raw };
  if (t === '' || TYPING.has(t)) return { vals: base, error: null };
  const v = parseNum(t);
  if (v === null) return { vals: base, error: 'notANumber' };
  if (v <= 0) return { vals: base, error: v === 0 ? 'zero' : 'negative' };
  const all = SpinningFormulas.convertCount(v, from);
  const next = { ...base };
  for (const k of FIELDS) {
    if (k !== from) next[k] = formatDecimal(all[k]);
  }
  return { vals: next, error: null };
}

const LABELS = {
  Ne: { bn: 'Ne (ইংরেজি কাউন্ট)', en: 'Ne (English count)' },
  Tex: { bn: 'Tex (টেক্স)', en: 'Tex' },
  Denier: { bn: 'Denier (ডেনিয়ার)', en: 'Denier' },
  Nm: { bn: 'Nm (মেট্রিক কাউন্ট)', en: 'Nm (Metric count)' },
};

const FORMULA_LINES = ['Tex = 590.5 / Ne', 'Denier = 5315 / Ne', 'Nm = Ne × 1.693'];

const FORMULA_NOTES_BN = [
  'Tex: ১০০০ মিটার সুতার ওজন (গ্রামে) — সরাসরি পদ্ধতি, সংখ্যা বড় মানে মোটা সুতা',
  'Denier: ৯০০০ মিটার সুতার ওজন (গ্রামে) — সরাসরি পদ্ধতি',
  'Nm (মেট্রিক কাউন্ট): ১ গ্রাম সুতার দৈর্ঘ্য (মিটার) — পরোক্ষ পদ্ধতি, সংখ্যা বড় মানে চিকন সুতা',
];
const FORMULA_NOTES_EN = [
  'Tex: weight in grams of 1000 m of yarn — direct system, bigger number means coarser yarn',
  'Denier: weight in grams of 9000 m of yarn — direct system',
  'Nm (metric count): metres of yarn per gram — indirect system, bigger number means finer yarn',
];
const FORMULA_NOTE_BN =
  'Ne (ইংরেজি কাউন্ট): ১ পাউন্ড (৪৫৩.৬ গ্রাম) সুতায় ৮৪০ গজের হাংক কয়টি — পরোক্ষ পদ্ধতি, সংখ্যা বড় মানে চিকন সুতা।';
const FORMULA_NOTE_EN =
  'Ne (English count): how many 840-yard hanks weigh one pound (453.6 g) — indirect system, bigger number means finer yarn.';

function initialState() {
  const { vals, error } = computeFrom('Ne', '30');
  return { vals, source: 'Ne', error };
}

export default function CountConverter() {
  const { isBn, t } = useLang();
  const { decimals, addHistory, showToast } = useApp();
  const shareToast = useShareToast();

  const [state, setState] = useState(initialState);
  const stateRef = useRef(state);
  const userEditedRef = useRef(false);
  const lastSavedKeyRef = useRef(null);
  const autoSaveTimerRef = useRef(null);
  const savedTimerRef = useRef(null);
  const mountedRef = useRef(true);
  const firstDecimalsRunRef = useRef(true);
  const formulaRef = useRef(null);
  const [justSaved, setJustSaved] = useState(false);

  const decimalsRef = useRef(decimals);
  const isBnRef = useRef(isBn);

  useEffect(() => {
    decimalsRef.current = decimals;
    isBnRef.current = isBn;
  }, [decimals, isBn]);

  const commit = useCallback((next) => {
    stateRef.current = next;
    setState(next);
  }, []);

  const saveHistory = useCallback(
    (vals) => {
      const useBn = isBnRef.current;
      addHistory({
        calcId: 'sp-count',
        title: useBn ? 'কাউন্ট কনভার্সন' : 'Count Conversion',
        summary: `Ne ${vals.Ne} • Tex ${vals.Tex} • Denier ${vals.Denier} • Nm ${vals.Nm}`,
        at: new Date().toISOString(),
        inputs: { Ne: vals.Ne, Tex: vals.Tex, Denier: vals.Denier, Nm: vals.Nm },
      });
      lastSavedKeyRef.current = inputsKey(vals);
    },
    [addHistory],
  );

  const scheduleAutoSave = useCallback(
    (next) => {
      if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
      autoSaveTimerRef.current = null;
      if (!userEditedRef.current || next.error !== null || next.vals.Ne === '') return;
      autoSaveTimerRef.current = setTimeout(() => {
        autoSaveTimerRef.current = null;
        if (!mountedRef.current) return;
        const cur = stateRef.current;
        if (cur.error !== null || cur.vals.Ne === '') return;
        if (inputsKey(cur.vals) === lastSavedKeyRef.current) return;
        saveHistory(cur.vals);
      }, 1000);
    },
    [saveHistory],
  );

  // ── Mount: restore history inputs (Ne wins over Tex over Denier over Nm) ──
  useEffect(() => {
    mountedRef.current = true;
    setResultDecimals(decimalsRef.current);
    const restored = takeRestoreInputs('sp-count');
    let from = 'Ne';
    let text = '30';
    if (restored) {
      if (restored.Ne !== undefined) {
        text = restored.Ne;
        from = 'Ne';
      } else if (restored.Tex !== undefined) {
        text = restored.Tex;
        from = 'Tex';
      } else if (restored.Denier !== undefined) {
        text = restored.Denier;
        from = 'Denier';
      } else if (restored.Nm !== undefined) {
        text = restored.Nm;
        from = 'Nm';
      }
    }
    userEditedRef.current = false;
    lastSavedKeyRef.current = null;
    const { vals, error } = computeFrom(from, text);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    commit({ vals, source: from, error });
    return () => {
      mountedRef.current = false;
      if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
      if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
    };
  }, [commit]);

  // ── Decimals change reformats the converted values on the spot ────────────
  useEffect(() => {
    if (firstDecimalsRunRef.current) {
      firstDecimalsRunRef.current = false;
      return;
    }
    setResultDecimals(decimals);
    const cur = stateRef.current;
    const { vals, error } = computeFrom(cur.source, cur.vals[cur.source]);
    commit({ vals, source: cur.source, error });
  }, [decimals, commit]);

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleChange = (field, text) => {
    userEditedRef.current = true;
    const { vals, error } = computeFrom(field, text);
    const next = { vals, source: field, error };
    commit(next);
    scheduleAutoSave(next);
  };

  const flashSaved = () => {
    if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
    setJustSaved(true);
    savedTimerRef.current = setTimeout(() => {
      if (mountedRef.current) setJustSaved(false);
    }, 2000);
  };

  const handleSaveManual = () => {
    const cur = stateRef.current;
    const complete =
      cur.error === null && FIELDS.every((field) => cur.vals[field] !== '');
    if (!complete) return;
    saveHistory(cur.vals);
    flashSaved();
  };

  const handleReset = () => {
    if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
    autoSaveTimerRef.current = null;
    userEditedRef.current = false;
    setResultDecimals(decimalsRef.current);
    commit({ vals: { ...EMPTY }, source: 'Ne', error: null });
  };

  const handleExample = () => {
    userEditedRef.current = true;
    setResultDecimals(decimalsRef.current);
    const { vals, error } = computeFrom('Ne', '30');
    const next = { vals, source: 'Ne', error };
    commit(next);
    scheduleAutoSave(next);
  };

  const handleCopyField = async (text) => {
    const ok = await copyText(text);
    if (ok) showToast(t('copied'));
  };

  const { vals, source, error } = state;
  const title = isBn ? 'কাউন্ট কনভার্সন' : 'Count Conversion';
  const allCounts = `Ne ${vals.Ne} • Tex ${vals.Tex} • Denier ${vals.Denier} • Nm ${vals.Nm}`;
  const hasResult =
    error === null &&
    vals.Ne !== '' &&
    vals.Tex !== '' &&
    vals.Denier !== '' &&
    vals.Nm !== '';

  const handleShare = async () => {
    if (!hasResult) return;
    const text = buildShareText({
      title,
      inputs: [],
      results: [
        ['Ne', vals.Ne],
        ['Tex', vals.Tex],
        ['Denier', vals.Denier],
        ['Nm', vals.Nm],
      ],
      formula: FORMULA,
      isBn,
    });
    await shareToast(title, text);
  };

  const handleCopyAll = async () => {
    if (!hasResult) return;
    const ok = await copyText(allCounts);
    if (ok) showToast(t('copied'));
  };

  const report = () =>
    openFeedback({ calculatorName: title, details: allCounts, t, onFail: showToast });

  const tip = isBn
    ? 'টিপস: Ne ফিল্ডে 30 লিখলে Tex ≈ 19.68, Denier ≈ 177.17, Nm ≈ 50.79 হবে।'
    : 'Tip: Ne 30 gives Tex ≈ 19.68, Denier ≈ 177.17, Nm ≈ 50.79.';

  return (
    <div className="mx-auto max-w-2xl">
      <CalcHeader
        calcId="sp-count"
        title={title}
        menuProps={{
          shareEnabled: hasResult,
          onShare: handleShare,
          onShowFormula: () => formulaRef.current?.expandAndReveal(),
          onReportError: report,
        }}
      />

      <div className="mt-4 space-y-4">
        <CalcCard title={t('calculate')}>
          <HintText>{t('bidirectionalHint')}</HintText>
          <div className="mt-4 flex items-start gap-2 text-accent">
            <Info size={15} className="mt-0.5 shrink-0" />
            <p className="text-xs leading-relaxed">{t('calculatedHint')}</p>
          </div>
          <div className="mt-2.5 space-y-2.5">
            {FIELDS.map((field) => (
              <Field
                key={field}
                label={isBn ? LABELS[field].bn : LABELS[field].en}
                value={vals[field]}
                onChange={(v) => handleChange(field, v)}
                computed={source !== field}
                onCopy={() => handleCopyField(vals[field])}
                t={t}
              />
            ))}
          </div>
        </CalcCard>

        {error ? (
          <ErrorRow>{fieldErrorMessage(error, FieldKind.positiveNumber, t)}</ErrorRow>
        ) : null}

        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleSaveManual}
            disabled={!hasResult}
            className={`${btnPrimary} flex-1`}
          >
            {justSaved ? <Check size={18} /> : <History size={18} />}
            <span className="truncate">{justSaved ? t('savedResult') : t('saveResult')}</span>
          </button>
          <button type="button" onClick={handleReset} className={btnOutline}>
            {t('reset')}
          </button>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleCopyAll}
            disabled={!hasResult}
            className={`${btnOutline} flex-1`}
          >
            <Copy size={18} />
            {t('copy')}
          </button>
          <button
            type="button"
            onClick={handleShare}
            disabled={!hasResult}
            className={`${btnOutline} flex-1`}
          >
            <Share2 size={18} />
            {t('share')}
          </button>
        </div>

        <div>
          <button type="button" onClick={handleExample} className={btnOutline}>
            <Lightbulb size={18} />
            {isBn ? 'উদাহরণ: Ne = 30' : 'Example: Ne = 30'}
          </button>
          <p className={`mt-2 text-[13px] leading-relaxed ${mutedText}`}>{tip}</p>
        </div>

        <div className="pt-2">
          <RelatedList currentId="sp-count" />
        </div>

        <FormulaBox
          ref={formulaRef}
          lines={FORMULA_LINES}
          notes={isBn ? FORMULA_NOTES_BN : FORMULA_NOTES_EN}
          note={isBn ? FORMULA_NOTE_BN : FORMULA_NOTE_EN}
          isBn={isBn}
          t={t}
        />

        <ReportErrorLink calculatorName={title} details={allCounts} />
      </div>
    </div>
  );
}
