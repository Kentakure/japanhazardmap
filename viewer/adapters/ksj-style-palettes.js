// public/viewer/adapters/ksj-style-palettes.js

export const CODELIST_STYLE_PALETTES = {
  depthRank6: {
    groupKey: 'depthRank6',
    colors: {
      1: '#bae6fd',
      2: '#38bdf8',
      3: '#0284c7',
      4: '#1d4ed8',
      5: '#6366f1',
      6: '#9333ea',
    },
    legendItems: [
      { rank: 1, label: '浸水深 0〜0.5m未満', color: '#bae6fd', lineColor: '#0284c7' },
      { rank: 2, label: '浸水深 0.5〜3.0m未満', color: '#38bdf8', lineColor: '#0284c7' },
      { rank: 3, label: '浸水深 3.0〜5.0m未満', color: '#0284c7', lineColor: '#0369a1' },
      { rank: 4, label: '浸水深 5.0〜10.0m未満', color: '#1d4ed8', lineColor: '#1e40af' },
      { rank: 5, label: '浸水深 10.0〜20.0m未満', color: '#6366f1', lineColor: '#4338ca' },
      { rank: 6, label: '浸水深 20.0m以上', color: '#9333ea', lineColor: '#6b21a8' },
    ],
  },

  depthRank3: {
    groupKey: 'depthRank3',
    colors: {
      1: '#bae6fd',
      2: '#0284c7',
      3: '#6366f1',
    },
    legendItems: [
      { rank: 1, label: '浸水深 0〜0.5m未満', color: '#bae6fd', lineColor: '#0284c7' },
      { rank: 2, label: '浸水深 0.5〜3.0m未満', color: '#0284c7', lineColor: '#0369a1' },
      { rank: 3, label: '浸水深 3.0m以上', color: '#6366f1', lineColor: '#4338ca' },
    ],
  },

  zoneType: {
    groupKey: 'zoneType',
    colors: {
      1: '#facc15',
      2: '#ef4444',
      3: '#fde047',
      4: '#f87171',
    },
    legendItems: [
      { rank: 1, label: '土砂災害警戒区域（イエロー）', color: '#facc15', lineColor: '#ca8a04' },
      { rank: 2, label: '土砂災害特別警戒区域（レッド）', color: '#ef4444', lineColor: '#b91c1c' },
      { rank: 3, label: '土砂災害警戒区域（指定前）', color: '#fde047', lineColor: '#ca8a04' },
      { rank: 4, label: '土砂災害特別警戒区域（指定前）', color: '#f87171', lineColor: '#b91c1c' },
    ],
  },
};

export const STRING_DEPTH_FIELDS_BY_DATASET = {
  A40: ['A40_003'],
  A49: ['A49_003'],
  A51: ['A51_005'],
};

const STRING_RANK_RULES = [
  { rank: 6, tokens: ['20m', '20.0m', '20.0以上', '２０m', '２０．０'] },
  { rank: 5, tokens: ['10m', '10.0m', '10～', '10.0～', '10~', '10.0~', '１０m', '１０．０'] },
  { rank: 4, tokens: ['5m', '5.0m', '5～', '5.0～', '5~', '5.0~', '５m', '５．０'] },
  {
    rank: 3,
    tokens: ['3m', '3.0m', '3～', '3.0～', '3~', '3.0~', '4m', '4.0m', '３m', '３．０', '４m'],
  },
  {
    rank: 2,
    tokens: [
      '1m',
      '1.0m',
      '2m',
      '2.0m',
      '0.5m～',
      '0.5m~',
      '0.5～',
      '0.5~',
      '0.5m以上',
      '1.0m以上',
      '１m',
      '２m',
      '０．５～',
    ],
  },
  { rank: 1, tokens: ['0.5m未満', '0.5未満', '0.3m', '0.3未満', '0.01', '０．５', '０．３'] },
];

export function classifyStringDepthToRank(rawVal) {
  const s = String(rawVal ?? '');
  if (!s) return null;
  for (const rule of STRING_RANK_RULES) {
    if (rule.tokens.some((t) => s.includes(t))) return rule.rank;
  }
  return null;
}

export function isA53Layer(layer) {
  const token = `${layer?.datasetId || ''} ${layer?.fileName || ''} ${layer?.id || ''}`;
  return /(?:^|[^A-Za-z0-9])A53(?:[^A-Za-z0-9]|$)/i.test(token);
}

export function buildA53FillOpacityExpression(baseOpacity) {
  return [
    'case',
    ['has', 'A53_005'],
    [
      'interpolate',
      ['linear'],
      ['to-number', ['coalesce', ['get', 'A53_005'], 50]],
      10,
      Math.min(0.68, baseOpacity + 0.2),
      30,
      Math.min(0.58, baseOpacity + 0.12),
      50,
      baseOpacity,
      100,
      Math.max(0.28, baseOpacity - 0.1),
      150,
      Math.max(0.24, baseOpacity - 0.14),
    ],
    baseOpacity,
  ];
}
