// public/viewer/adapters/jshis-fault-styles.js

export const JSHIS_FAULT_PALETTES = {
  // AF01: 活断層トレース線（30年発生確率や確実度による色分け対応）
  faultTrace: {
    defaultLineColor: '#dc2626',
    highProbColor: '#991b1b', // 30年確率 3%以上（Sランク相当）: 濃赤
    midProbColor: '#dc2626', // 30年確率 0.1%〜3%未満（Aランク相当）: 赤
    lowProbColor: '#f97316', // 30年確率 0.1%未満・不明: オレンジ赤
    lineWidth: ['interpolate', ['linear'], ['zoom'], 8, 1.8, 12, 3.0, 16, 4.5],
    legendItems: [
      { label: '活断層（30年確率 3%以上 / Sランク）', color: '#991b1b' },
      { label: '活断層（30年確率 0.1〜3%未満 / Aランク）', color: '#dc2626' },
      { label: '活断層（その他・不明）', color: '#f97316' },
    ],
  },

  // AF02: 震源断層面（地下断層面の地表投影ポリゴン）
  faultPlane: {
    fillColor: '#fca5a5',
    fillOpacity: 0.14,
    polyLineColor: '#b91c1c',
    legendItems: [{ label: '震源断層面（地表投影範囲）', color: '#fca5a5', lineColor: '#b91c1c' }],
  },
};

function buildLayerToken(layer) {
  return [layer?.datasetId, layer?.fileName, layer?.id, layer?.name, layer?.titleJa]
    .filter(Boolean)
    .join(' ');
}

export function isJshisFaultLayer(layer) {
  const token = buildLayerToken(layer);
  return /(?:^|[^A-Za-z0-9])(AF01|AF02|active_fault)(?:[^A-Za-z0-9]|$)/i.test(token);
}

/**
 * 活断層レイヤー専用の MapLibre Paint 式を解決する（対象外なら null を返す）
 */
export function resolveJshisFaultPaint(layer) {
  const token = buildLayerToken(layer);

  // AF01: 活断層トレース線（PROB_30Y や RANK 属性があればデータ駆動で色分け）
  if (/(?:^|[^A-Za-z0-9])AF01(?:[^A-Za-z0-9]|$)/i.test(token)) {
    const p = JSHIS_FAULT_PALETTES.faultTrace;
    const rankStr = ['to-string', ['coalesce', ['get', 'RANK'], ['get', '評価ランク'], '']];
    const probNum = ['to-number', ['coalesce', ['get', 'PROB_30Y'], ['get', 'P30'], -1]];

    const lineColor = [
      'case',
      ['any', ['==', rankStr, 'S'], ['>=', probNum, 3.0]],
      p.highProbColor,
      ['any', ['==', rankStr, 'A'], ['>=', probNum, 0.1]],
      p.midProbColor,
      ['>=', probNum, 0],
      p.lowProbColor,
      p.defaultLineColor,
    ];

    return {
      isFaultLayer: true,
      subType: 'AF01',
      fillColor: 'rgba(220, 38, 38, 0.08)',
      fillOpacity: 0.08,
      polyLineColor: p.defaultLineColor,
      lineColor,
      lineWidth: p.lineWidth,
      lineDasharray: null,
    };
  }

  // AF02: 震源断層面ポリゴン（下層の浸水・土砂ポリゴンを隠さない薄塗り＋破線枠）
  if (/(?:^|[^A-Za-z0-9])AF02(?:[^A-Za-z0-9]|$)/i.test(token)) {
    const p = JSHIS_FAULT_PALETTES.faultPlane;
    return {
      isFaultLayer: true,
      subType: 'AF02',
      fillColor: p.fillColor,
      fillOpacity: p.fillOpacity,
      polyLineColor: p.polyLineColor,
      lineColor: p.polyLineColor,
      lineWidth: 1.8,
      lineDasharray: new Array(4, 2),
    };
  }

  return null;
}
