// public/viewer/print/print-param-normalize.js

export const API_PAPER_SPECS = {
  A3P: { key: 'A3_P', label: 'A3 縦長 (297mm × 420mm)', wMm: 297, hMm: 420 },
  A3L: { key: 'A3_L', label: 'A3 横長 (420mm × 297mm)', wMm: 420, hMm: 297 },
  A4P: { key: 'A4_P', label: 'A4 縦長 (210mm × 297mm)', wMm: 210, hMm: 297 },
  A4L: { key: 'A4_L', label: 'A4 横長 (297mm × 210mm)', wMm: 297, hMm: 210 },
  B5P: { key: 'B5_P', label: 'B5 縦長 (182mm × 257mm)', wMm: 182, hMm: 257 },
  B5L: { key: 'B5_L', label: 'B5 横長 (257mm × 182mm)', wMm: 257, hMm: 182 },
};

export function normalizeCoord6(rawVal) {
  if (rawVal === null || rawVal === undefined || String(rawVal).trim() === '') {
    return NaN;
  }
  const num = Number(rawVal);
  if (!Number.isFinite(num)) return NaN;
  return Number(num.toFixed(6));
}

export function formatCoord6(rawVal) {
  const num = normalizeCoord6(rawVal);
  return Number.isFinite(num) ? num.toFixed(6) : '';
}

export function resolveApiPaperSpec(rawS) {
  const normalized = String(rawS || 'A3L')
    .trim()
    .toUpperCase()
    .replace(/[_-]/g, '');
  return API_PAPER_SPECS[normalized] || null;
}

export function normalizeRadiusMeters(rawR, defaultR = 500) {
  const num = Number(rawR);
  if (!Number.isFinite(num) || num <= 0) return defaultR;
  return Math.max(100, Math.round(num / 100) * 100);
}

export function normalizeOutputFormat(rawFmt) {
  const val = String(rawFmt || 'pdf')
    .trim()
    .toLowerCase();
  if (val === 'png') return 'png';
  if (val === 'jpg' || val === 'jpeg') return 'jpg';
  return 'pdf';
}

export function normalizeDatasetList(rawDatasets) {
  if (!rawDatasets) return [];
  const items = Array.isArray(rawDatasets)
    ? rawDatasets
    : rawDatasets instanceof Set
      ? Array.from(rawDatasets)
      : String(rawDatasets).split(',');
  return [
    ...new Set(
      items
        .map((s) =>
          String(s || '')
            .trim()
            .toUpperCase(),
        )
        .filter(Boolean),
    ),
  ];
}
