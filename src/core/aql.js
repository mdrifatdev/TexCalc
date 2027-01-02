// AQL table (ISO 2859-1), ported 1:1 from Flutter v1.0.33 lib/core/aql.dart.

export const aqlRanges = [
  { label: '2 – 8', min: 2, max: 8 },
  { label: '9 – 15', min: 9, max: 15 },
  { label: '16 – 25', min: 16, max: 25 },
  { label: '26 – 50', min: 26, max: 50 },
  { label: '51 – 90', min: 51, max: 90 },
  { label: '91 – 150', min: 91, max: 150 },
  { label: '151 – 280', min: 151, max: 280 },
  { label: '281 – 500', min: 281, max: 500 },
  { label: '501 – 1200', min: 501, max: 1200 },
  { label: '1201 – 3200', min: 1201, max: 3200 },
  { label: '3201 – 10000', min: 3201, max: 10000 },
  { label: '10001 – 35000', min: 10001, max: 35000 },
  { label: '35001+', min: 35001, max: Infinity },
];

export const aqlSampleSizes = {
  G1: [2, 2, 3, 5, 8, 13, 20, 32, 50, 80, 125, 200, 315],
  G2: [2, 3, 5, 8, 13, 20, 32, 50, 80, 125, 200, 315, 500],
  G3: [3, 5, 8, 13, 20, 32, 50, 80, 125, 200, 315, 500, 800],
};

// Each entry is [accept, reject] per lot-size range, per AQL level.
export const aqlData = {
  '1.0': [
    [0, 1], [0, 1], [0, 1], [0, 1], [0, 1],
    [0, 1], [1, 2], [1, 2], [2, 3], [3, 4],
    [5, 6], [7, 8], [10, 11],
  ],
  '1.5': [
    [0, 1], [0, 1], [0, 1], [0, 1], [0, 1],
    [1, 2], [1, 2], [2, 3], [3, 4], [5, 6],
    [7, 8], [10, 11], [14, 15],
  ],
  '2.5': [
    [0, 1], [0, 1], [0, 1], [0, 1], [1, 2],
    [1, 2], [2, 3], [3, 4], [5, 6], [7, 8],
    [10, 11], [14, 15], [21, 22],
  ],
  '4.0': [
    [0, 1], [0, 1], [0, 1], [1, 2], [1, 2],
    [2, 3], [3, 4], [5, 6], [7, 8], [10, 11],
    [14, 15], [21, 22], [21, 22],
  ],
};

export const AQL_LEVELS = ['1.0', '1.5', '2.5', '4.0'];
export const INSPECTION_LEVELS = ['G1', 'G2', 'G3'];

export function getAqlResult(lotSize, aqlLevel, inspectionLevel) {
  if (!Number.isFinite(lotSize) || lotSize < 2) return null;
  const rangeIdx = aqlRanges.findIndex((r) => lotSize >= r.min && lotSize <= r.max);
  if (rangeIdx === -1) return null;
  const samples = aqlSampleSizes[inspectionLevel] ?? aqlSampleSizes.G2;
  const row = aqlData[aqlLevel]?.[rangeIdx];
  if (!row) return null;
  return {
    range: aqlRanges[rangeIdx].label,
    sample: samples[rangeIdx],
    accept: row[0],
    reject: row[1],
  };
}
