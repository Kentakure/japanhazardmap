// public/viewer/adapters/ksj-codelist-styles.js

import { ruleIndex } from '../ksj_codelist_rules/rule_index.js';
import {
  CODELIST_STYLE_PALETTES,
  STRING_DEPTH_FIELDS_BY_DATASET,
  isA53Layer,
  buildA53FillOpacityExpression,
} from './ksj-style-palettes.js';
import {
  buildNumericMatchExpression,
  buildStringDepthCaseExpression,
} from './ksj-style-expressions.js';

export { CODELIST_STYLE_PALETTES };

const PALETTE_RULE_PRIORITY = ['depthRank6', 'depthRank', 'depthRank3', 'zoneType'];

function normalizePaletteKey(ruleListName) {
  if (ruleListName === 'depthRank') return 'depthRank6';
  return CODELIST_STYLE_PALETTES[ruleListName] ? ruleListName : null;
}

export function extractDatasetId(layer) {
  if (layer?.datasetId && ruleIndex[layer.datasetId]) {
    return layer.datasetId;
  }
  const token = `${layer?.datasetId || ''} ${layer?.fileName || ''} ${layer?.id || ''}`;
  for (const id of Object.keys(ruleIndex)) {
    if (id === 'generic') continue;
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (new RegExp(`(?:^|[^A-Za-z0-9])${escaped}(?:[^A-Za-z0-9]|$)`, 'i').test(token)) {
      return id;
    }
  }
  return null;
}

/**
 * rule_index.js および文字列ランク区分定義から対象レイヤーのスタイル仕様を解決する
 */
export function resolveCodeListStyleSpec(layer) {
  const datasetId = extractDatasetId(layer);
  if (!datasetId) return null;

  const matchedEntries = [];
  const rules = ruleIndex[datasetId]?.rules || {};

  for (const targetRule of PALETTE_RULE_PRIORITY) {
    const fields = Object.entries(rules)
      .filter(([, listName]) => listName === targetRule)
      .map(([fieldCode]) => fieldCode);

    if (fields.length > 0) {
      const paletteKey = normalizePaletteKey(targetRule);
      const palette = CODELIST_STYLE_PALETTES[paletteKey];
      if (palette) {
        matchedEntries.push({ mode: 'code', paletteKey, palette, fields });
      }
    }
  }

  const stringDepthFields = STRING_DEPTH_FIELDS_BY_DATASET[datasetId];
  if (Array.isArray(stringDepthFields) && stringDepthFields.length > 0) {
    matchedEntries.push({
      mode: 'stringDepth',
      paletteKey: 'depthRank6',
      palette: CODELIST_STYLE_PALETTES.depthRank6,
      fields: stringDepthFields,
    });
  }

  return matchedEntries.length > 0 ? { datasetId, entries: matchedEntries } : null;
}

const RANK_BORDER_COLORS = {
  depthRank6: {
    1: '#0369a1', // 0〜0.5m未満の等深線
    2: '#075985', // 0.5〜3.0m未満の等深線
    3: '#1e40af', // 3.0〜5.0m未満の等深線
    4: '#1e3a8a', // 5.0〜10.0m未満の等深線
    5: '#312e81', // 10.0〜20.0m未満の等深線
    6: '#4c1d95', // 20.0m以上の等深線
  },
  depthRank3: {
    1: '#0369a1',
    2: '#1e40af',
    3: '#312e81',
  },
  zoneType: {
    1: '#a16207', // イエローゾーン枠線
    2: '#991b1b', // レッドゾーン枠線
    3: '#ca8a04',
    4: '#b91c1c',
  },
};
/**
 * MapLibre 用のデータ駆動 fill-color / fill-opacity を解決する
 */
export function resolveDataDrivenFillPaint(layer, stylePreset) {
  const spec = resolveCodeListStyleSpec(layer);
  if (!spec) {
    return {
      fillColor: stylePreset.fillColor,
      fillOpacity: stylePreset.fillOpacity,
      polyLineColor: stylePreset.lineColor,
    };
  }

  let fillColor = stylePreset.fillColor;
  let polyLineColor = stylePreset.lineColor;

  for (let i = spec.entries.length - 1; i >= 0; i--) {
    const entry = spec.entries[i];
    if (entry.mode === 'stringDepth') {
      fillColor = buildStringDepthCaseExpression(entry, fillColor);
      polyLineColor = buildStringDepthCaseExpression(
        { ...entry, palette: { colors: RANK_BORDER_COLORS.depthRank6 } },
        polyLineColor,
      );
    } else {
      fillColor = buildNumericMatchExpression(entry, fillColor);
      const borderMap = RANK_BORDER_COLORS[entry.paletteKey];
      if (borderMap) {
        polyLineColor = buildNumericMatchExpression(
          { ...entry, palette: { colors: borderMap } },
          polyLineColor,
        );
      }
    }
  }

  const fillOpacity = isA53Layer(layer)
    ? buildA53FillOpacityExpression(stylePreset.fillOpacity)
    : stylePreset.fillOpacity;

  return { fillColor, fillOpacity, polyLineColor };
}
