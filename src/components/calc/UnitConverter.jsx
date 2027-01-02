'use client';

import { useRef, useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { UnitConverters } from '../../core/formulas';
import { formatDecimal } from '../../core/format';
import {
  FieldKind,
  fieldErrorMessage,
  parseNum,
  validateField,
} from '../../core/validation';
import { findCalculator } from '../../utils/calculators';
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
  btnOutline,
  useShareToast,
} from './CalcUI';

const DIRS = {
  length: ['m→yd', 'yd→m', 'cm→in', 'in→cm'],
  weight: ['kg→lb', 'lb→kg', 'g→oz', 'oz→g'],
  temperature: ['°C→°F', '°F→°C'],
};

const FORMULA_LINES = [
  '1 m = 1.0936 yd',
  '1 yd = 0.9144 m',
  '1 cm = 0.3937 in',
  '1 in = 2.54 cm',
  '1 kg = 2.2046 lb',
  '1 lb = 0.4536 kg',
  '1 g = 0.0353 oz',
  '°F = °C × 9/5 + 32',
];

function convert(dir, v) {
  switch (dir) {
    case 'm→yd': return UnitConverters.metersToYards(v);
    case 'yd→m': return UnitConverters.yardsToMeters(v);
    case 'cm→in': return UnitConverters.cmToInch(v);
    case 'in→cm': return UnitConverters.inchToCm(v);
    case 'kg→lb': return UnitConverters.kgToLb(v);
    case 'lb→kg': return UnitConverters.lbToKg(v);
    case 'g→oz': return UnitConverters.gramToOunce(v);
    case 'oz→g': return UnitConverters.ounceToGram(v);
    case '°C→°F': return UnitConverters.celsiusToFahrenheit(v);
    case '°F→°C': return UnitConverters.fahrenheitToCelsius(v);
    default: return v;
  }
}

export default function UnitConverter({ initialType = 'length' }) {
  const { isBn, t } = useLang();
  const { showToast } = useApp();
  const shareToast = useShareToast();
  const def = findCalculator('co-unit');
  const title = isBn ? def.titleBn : def.titleEn;
  const startType = DIRS[initialType] ? initialType : 'length';

  const [value, setValue] = useState('100');
  const [type, setType] = useState(startType);
  const [dir, setDir] = useState(DIRS[startType][0]);
  const formulaRef = useRef(null);

  const raw = value.trim();
  const v = parseNum(raw);
  let valueReason = null;
  if (raw !== '') {
    if (v === null) valueReason = 'notANumber';
    else if (type !== 'temperature') valueReason = validateField(raw, FieldKind.positiveNumber);
  }

  const out = v === null || valueReason !== null ? null : convert(dir, v);
  const [fromUnit, toUnit] = dir.split('→');

  const handleTypeChange = (nextType) => {
    setType(nextType);
    setDir(DIRS[nextType][0]);
  };

  const handleSwap = () => {
    const parts = dir.split('→');
    if (parts.length !== 2) return;
    setDir(`${parts[1]}→${parts[0]}`);
  };

  const handleReset = () => {
    setValue('100');
    setType('length');
    setDir('m→yd');
  };

  const handleShare = async () => {
    if (out === null) return;
    const text = buildShareText({
      title,
      inputs: [[t('fromValue'), `${value.trim()} ${fromUnit}`]],
      results: [[isBn ? 'ফলাফল' : 'Result', `${formatDecimal(out)} ${toUnit}`]],
      formula: dir,
      isBn,
    });
    await shareToast(title, text);
  };

  const reportDetails = `${value.trim()} ${dir}`;

  const results =
    out === null
      ? null
      : [
          {
            bn: 'ফলাফল',
            en: 'Result',
            value: formatDecimal(out),
            valueBn: null,
            unit: toUnit,
            isText: false,
          },
        ];

  return (
    <div className="mx-auto max-w-2xl">
      <CalcHeader
        calcId="co-unit"
        title={title}
        menuProps={{
          shareEnabled: out !== null,
          onShare: handleShare,
          onShowFormula: () => formulaRef.current?.expandAndReveal(),
          onReportError: () =>
            openFeedback({ calculatorName: title, details: reportDetails, t, onFail: showToast }),
        }}
      />

      <div className="mt-4 space-y-4">
        {results ? (
          <ResultCard results={results} isBn={isBn} onShare={handleShare} t={t} />
        ) : valueReason !== null ? (
          <ErrorRow>
            {fieldErrorMessage(valueReason, FieldKind.positiveNumber, t)}
          </ErrorRow>
        ) : null}

        <CalcCard title={t('calculate')}>
          <SelectField
            label={t('unitType')}
            value={type}
            onChange={handleTypeChange}
            options={[
              { value: 'length', label: isBn ? 'দৈর্ঘ্য' : 'Length' },
              { value: 'weight', label: isBn ? 'ওজন' : 'Weight' },
              { value: 'temperature', label: isBn ? 'তাপমাত্রা' : 'Temperature' },
            ]}
          />
          <div className="mt-2.5 flex items-end gap-3">
            <div className="min-w-0 flex-1">
              <SelectField
                label={isBn ? 'রূপান্তর' : 'Convert'}
                value={dir}
                onChange={setDir}
                options={DIRS[type].map((d) => ({ value: d, label: d }))}
              />
            </div>
            <button
              type="button"
              onClick={handleSwap}
              title={t('swap')}
              aria-label={t('swap')}
              className="inline-flex h-[50px] w-[50px] shrink-0 items-center justify-center rounded-2xl bg-accent/12 text-accent transition-colors hover:bg-accent/20"
            >
              <ArrowLeftRight size={22} />
            </button>
          </div>
          <div className="mt-2.5">
            <Field
              label={t('fromValue')}
              value={value}
              onChange={setValue}
              unit={fromUnit}
              t={t}
            />
          </div>
        </CalcCard>

        <BottomBar>
          <button type="button" onClick={handleReset} className={`${btnOutline} w-full`}>
            {t('reset')}
          </button>
        </BottomBar>

        <div className="pt-2">
          <RelatedList currentId="co-unit" />
        </div>

        <FormulaBox ref={formulaRef} lines={FORMULA_LINES} isBn={isBn} t={t} />

        <ReportErrorLink calculatorName={title} details={reportDetails} />
      </div>
    </div>
  );
}
