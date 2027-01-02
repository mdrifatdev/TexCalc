'use client';

import { findCalculator } from '../../utils/calculators';
import GenericCalculator from './GenericCalculator';
import CountConverter from './CountConverter';
import AqlCalculator from './AqlCalculator';
import UnitConverter from './UnitConverter';
import SmvBreakdown from './SmvBreakdown';

/**
 * Renders the right calculator experience for a calculator id:
 * the four hand-built screens (count conversion, AQL sampling, unit
 * converter, SMV breakdown) or the generic live calculator page.
 *
 * Only the id string crosses the server/client boundary — the registry
 * entry (which includes the compute function) is resolved on the client.
 */
export default function CalculatorScreen({ calcId, initialUnitType = 'length' }) {
  const def = findCalculator(calcId);
  if (!def) return null;
  switch (def.special) {
    case 'count':
      return <CountConverter />;
    case 'aql':
      return <AqlCalculator />;
    case 'unit':
      return <UnitConverter initialType={initialUnitType} />;
    case 'smv-ops':
      return <SmvBreakdown />;
    default:
      return <GenericCalculator def={def} />;
  }
}
