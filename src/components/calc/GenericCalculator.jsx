'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, History } from 'lucide-react';
import {
  categories,
  defaultRawInputs,
  tryCompute,
  splitFormulaLines,
} from '../../core/calculators';
import {
  fieldKindFor,
  validateField,
  fieldErrorMessage,
  parseNum,
} from '../../core/validation';
import { setResultDecimals } from '../../core/format';
import { takeRestoreInputs } from '../../utils/storage';
import { buildShareText } from '../../utils/shareText';
import { openFeedback } from '../../utils/feedback';
import { useApp } from '../../context/AppContext';
import { useLang } from '../../context/LangContext';
import {
  CalcHeader,
  ResultCard,
  ErrorRow,
  HintText,
  CalcCard,
  CategoryChip,
  Field,
  FormulaBox,
  RelatedList,
  ReportErrorLink,
  BottomBar,
  btnPrimary,
  btnOutline,
  mutedText,
  useShareToast,
} from './CalcUI';

function inputsKeyOf(raw, def) {
  const keys = def.inputs.map((i) => i.key).sort();
  return keys.map((k) => `${k}=${raw[k] ?? ''}`).join('&');
}

/** First filled input that fails its per-type rule, plus that rule. */
function firstFieldErrorOf(def, raw) {
  for (const input of def.inputs) {
    const kind = fieldKindFor(input);
    const reason = validateField(raw[input.key] ?? '', kind);
    if (reason !== null) return { reason, kind };
  }
  return null;
}

function errorFor(def, raw, results, fieldError) {
  if (fieldError) return 'fieldError';
  if (def.inputs.some((i) => String(raw[i.key] ?? '').trim() === '')) return null;
  if (!results || results.some((r) => r.value === '—')) return 'notComputable';
  return null;
}

export default function GenericCalculator({ def }) {
  const { isBn, t } = useLang();
  const { decimals, addHistory, showToast } = useApp();
  const shareToast = useShareToast();
  const cat = categories.find((c) => c.id === def.category) || null;

  const defaults = useMemo(() => defaultRawInputs(def), [def]);
  const [raw, setRaw] = useState(defaults);
  const [results, setResults] = useState(null);
  const [errorKey, setErrorKey] = useState(null);
  const [fieldError, setFieldError] = useState(null);
  const [justSaved, setJustSaved] = useState(false);
  const [stripVisible, setStripVisible] = useState(false);

  const rawRef = useRef(defaults);
  const userEditedRef = useRef(false);
  const lastSavedKeyRef = useRef(null);
  const liveTimerRef = useRef(null);
  const autoSaveTimerRef = useRef(null);
  const savedTimerRef = useRef(null);
  const mountedRef = useRef(true);
  const firstDecimalsRunRef = useRef(true);
  const formulaRef = useRef(null);
  const resultCardRef = useRef(null);
  const stripVisibleRef = useRef(false);

  const decimalsRef = useRef(decimals);
  const isBnRef = useRef(isBn);

  useEffect(() => {
    decimalsRef.current = decimals;
    isBnRef.current = isBn;
  }, [decimals, isBn]);

  const showStickyStrip = def.hasMainResult && def.inputs.length >= 3;

  // ── Saving / auto-saving ──────────────────────────────────────────────────
  const saveEntry = useCallback(
    (snapshot) => {
      setResultDecimals(decimalsRef.current);
      const res = tryCompute(def, snapshot);
      if (!res) return;
      if (firstFieldErrorOf(def, snapshot)) return;
      if (errorFor(def, snapshot, res, null)) return;
      const useBn = isBnRef.current;
      const title = useBn ? def.titleBn : def.titleEn;
      const summary = res
        .map((r) => {
          const label = useBn ? r.bn : r.en;
          const value = useBn ? (r.valueBn ?? r.value) : r.value;
          return `${label}: ${value}${r.unit ? ` ${r.unit}` : ''}`;
        })
        .join(' • ');
      addHistory({
        calcId: def.id,
        title,
        summary,
        at: new Date().toISOString(),
        inputs: { ...snapshot },
      });
      lastSavedKeyRef.current = inputsKeyOf(snapshot, def);
    },
    [def, addHistory],
  );

  const scheduleAutoSave = useCallback(
    (snapshot) => {
      if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
      if (!userEditedRef.current) return;
      autoSaveTimerRef.current = setTimeout(() => {
        autoSaveTimerRef.current = null;
        if (!mountedRef.current) return;
        if (inputsKeyOf(snapshot, def) === lastSavedKeyRef.current) return;
        saveEntry(snapshot);
      }, 1000);
    },
    [def, saveEntry],
  );

  const runLive = useCallback(
    (inputRaw, allowAutoSave = true) => {
      setResultDecimals(decimalsRef.current);
      const res = tryCompute(def, inputRaw);
      const fe = firstFieldErrorOf(def, inputRaw);
      const err = errorFor(def, inputRaw, res, fe);
      setResults(err === null ? res : null);
      setErrorKey(err);
      setFieldError(err === 'fieldError' ? fe : null);
      if (allowAutoSave) {
        scheduleAutoSave(inputRaw);
      } else if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    },
    [def, scheduleAutoSave],
  );

  // ── Mount: restore history inputs + first live computation ───────────────
  useEffect(() => {
    mountedRef.current = true;
    let next = defaults;
    const restored = takeRestoreInputs(def.id);
    if (restored && Object.keys(restored).length > 0) {
      next = { ...defaults };
      for (const input of def.inputs) {
        if (restored[input.key] !== undefined) next[input.key] = restored[input.key];
      }
    }
    rawRef.current = next;
    userEditedRef.current = false;
    lastSavedKeyRef.current = null;
    /* eslint-disable react-hooks/set-state-in-effect */
    setRaw(next);
    /* eslint-enable react-hooks/set-state-in-effect */
    runLive(next, false);
    return () => {
      mountedRef.current = false;
      if (liveTimerRef.current) clearTimeout(liveTimerRef.current);
      if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
      if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [def.id]);

  // ── Decimals change reformats the live results on the spot ────────────────
  useEffect(() => {
    if (firstDecimalsRunRef.current) {
      firstDecimalsRunRef.current = false;
      return;
    }
    setResultDecimals(decimals);
    runLive(rawRef.current, true);
  }, [decimals, runLive]);

  // ── Sticky result strip: shows only once the result card scrolls away ────
  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      let next = false;
      const el = resultCardRef.current;
      if (showStickyStrip && results && results.length > 0 && el) {
        const rect = el.getBoundingClientRect();
        const top = 64; // Navbar height
        next = stripVisibleRef.current ? rect.bottom <= top + 52 : rect.bottom < top;
      }
      if (next !== stripVisibleRef.current) {
        stripVisibleRef.current = next;
        setStripVisible(next);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    raf = requestAnimationFrame(check);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [showStickyStrip, results]);

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleChange = (key, value) => {
    userEditedRef.current = true;
    const next = { ...rawRef.current, [key]: value };
    rawRef.current = next;
    setRaw(next);
    if (liveTimerRef.current) clearTimeout(liveTimerRef.current);
    if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
    liveTimerRef.current = setTimeout(() => {
      liveTimerRef.current = null;
      runLive(next, true);
    }, 250);
  };

  const flashSaved = () => {
    if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
    setJustSaved(true);
    savedTimerRef.current = setTimeout(() => {
      if (mountedRef.current) setJustSaved(false);
    }, 2000);
  };

  const handleSave = () => {
    if (results) {
      saveEntry(rawRef.current);
      flashSaved();
      return;
    }
    const rawNow = rawRef.current;
    if (errorKey === 'fieldError' && fieldError) {
      showToast(fieldErrorMessage(fieldError.reason, fieldError.kind, t));
      return;
    }
    if (errorKey === 'notComputable') {
      showToast(t('notComputable'));
      return;
    }
    for (const input of def.inputs) {
      if (parseNum(String(rawNow[input.key] ?? '').trim()) === null) {
        showToast(`${isBn ? input.labelBn : input.labelEn}: ${t('enterValue')}`);
        return;
      }
    }
    showToast(t('notComputable'));
  };

  const handleReset = () => {
    if (liveTimerRef.current) clearTimeout(liveTimerRef.current);
    if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
    userEditedRef.current = false;
    const next = { ...defaults };
    rawRef.current = next;
    setRaw(next);
    setResults(null);
    setErrorKey(null);
    setFieldError(null);
    runLive(next, false);
  };

  const shareTitle = isBn ? def.titleBn : def.titleEn;
  const shareFormula = isBn ? def.formulaBn : def.formulaEn;

  const handleShare = async () => {
    if (!results) return;
    const text = buildShareText({
      title: shareTitle,
      inputs: def.inputs.map((input) => [
        isBn ? input.labelBn : input.labelEn,
        `${String(rawRef.current[input.key] ?? '').trim()}${input.unit ? ` ${input.unit}` : ''}`,
      ]),
      results: results.map((r) => [
        isBn ? r.bn : r.en,
        `${isBn ? (r.valueBn ?? r.value) : r.value}${r.unit ? ` ${r.unit}` : ''}`,
      ]),
      formula: shareFormula,
      isBn,
    });
    await shareToast(shareTitle, text);
  };

  const reportDetails = def.inputs
    .map(
      (input) =>
        `${isBn ? input.labelBn : input.labelEn}: ${String(raw[input.key] ?? '').trim()}${
          input.unit ? ` ${input.unit}` : ''
        }`,
    )
    .join(', ');

  const formulaLines = splitFormulaLines(shareFormula);
  const formulaNotes = (isBn ? def.formulaNotesBn : def.formulaNotesEn) || [];
  const formulaNote = (isBn ? def.formulaNoteBn : def.formulaNoteEn) || null;

  const mainResult = results && results.length > 0 ? results[0] : null;

  return (
    <div className="mx-auto max-w-2xl">
      {showStickyStrip && stripVisible && mainResult ? (
        <div className="sticky top-[68px] z-30 mb-3 flex items-center justify-between gap-3 rounded-xl border border-accent/30 bg-light-surface/95 px-4 py-3 shadow-md backdrop-blur-md dark:bg-dark-surface/95">
          <span className={`truncate text-xs font-semibold ${mutedText}`}>
            {isBn ? mainResult.bn : mainResult.en}
          </span>
          <span className="flex shrink-0 items-baseline gap-1.5">
            <span className="text-lg font-bold text-accent">
              {isBn ? (mainResult.valueBn ?? mainResult.value) : mainResult.value}
            </span>
            {mainResult.unit ? (
              <span className="text-xs font-semibold text-accent">{mainResult.unit}</span>
            ) : null}
          </span>
        </div>
      ) : null}

      <CalcHeader
        calcId={def.id}
        title={shareTitle}
        menuProps={{
          shareEnabled: !!results,
          onShare: handleShare,
          onShowFormula: () => formulaRef.current?.expandAndReveal(),
          onReportError: () =>
            openFeedback({
              calculatorName: shareTitle,
              details: reportDetails,
              t,
              onFail: showToast,
            }),
        }}
      />

      <div className="mt-4 space-y-4">
        {results ? (
          <div ref={resultCardRef}>
            <ResultCard results={results} isBn={isBn} onShare={handleShare} t={t} />
          </div>
        ) : errorKey ? (
          <ErrorRow>
            {fieldError ? fieldErrorMessage(fieldError.reason, fieldError.kind, t) : t(errorKey)}
          </ErrorRow>
        ) : (
          <HintText>{t('liveHint')}</HintText>
        )}

        <CalcCard title={t('calculate')} trailing={<CategoryChip category={cat} />}>
          {def.inputs.map((input, i) => {
            const kind = fieldKindFor(input);
            const reason = validateField(raw[input.key] ?? '', kind);
            const errText = reason ? fieldErrorMessage(reason, kind, t) : null;
            return (
              <div key={input.key} className={i > 0 ? 'mt-3' : ''}>
                <Field
                  label={isBn ? input.labelBn : input.labelEn}
                  value={raw[input.key] ?? ''}
                  onChange={(v) => handleChange(input.key, v)}
                  unit={input.unit || ''}
                  error={errText}
                  t={t}
                />
              </div>
            );
          })}
        </CalcCard>

        <div className="pt-2">
          <RelatedList currentId={def.id} />
        </div>

        <FormulaBox
          ref={formulaRef}
          lines={formulaLines}
          notes={formulaNotes}
          note={formulaNote}
          isBn={isBn}
          t={t}
        />

        <ReportErrorLink calculatorName={shareTitle} details={reportDetails} />
      </div>

      <BottomBar>
        <div className="flex gap-3">
          <button type="button" onClick={handleSave} className={`${btnPrimary} flex-1`}>
            {justSaved ? <Check size={18} /> : <History size={18} />}
            <span className="truncate">{justSaved ? t('savedResult') : t('saveResult')}</span>
          </button>
          <button type="button" onClick={handleReset} className={btnOutline}>
            {t('reset')}
          </button>
        </div>
      </BottomBar>
    </div>
  );
}
