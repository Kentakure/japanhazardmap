// public/viewer/map/hazard-styles.js

import { HAZARD_STYLE_PRESETS } from './hazard-styles-present.js';

const DEFAULT_STYLE = {
  label: 'ハザード・地域データ',
  fillColor: '#6366f1',
  fillOpacity: 0.38,
  lineColor: '#4338ca',
  lineWidth: 1.8,
  circleColor: '#6366f1',
  textColor: '#312e81',
};

const HAS_JAPANESE_REGEX = /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/;

function extractLayerTokens(layer) {
  const rawValues = [layer?.datasetId, layer?.fileName, layer?.id, layer?.name]
    .filter(Boolean)
    .map(String);

  const tokens = [];
  for (const val of rawValues) {
    tokens.push(val);
    if (val.includes('/')) {
      const base = val.split('/').pop();
      if (base) tokens.push(base);
    }
  }
  return tokens;
}

export function resolveHazardStyle(layer) {
  const candidates = extractLayerTokens(layer);

  for (const preset of HAZARD_STYLE_PRESETS) {
    if (candidates.some((key) => preset.match.test(key))) {
      return preset;
    }
  }
  return DEFAULT_STYLE;
}

function extractSubCategorySuffix(layer) {
  const raw = [layer?.titleJa, layer?.name, layer?.fileName, layer?.id].filter(Boolean).join(' ');

  if (/A31a/i.test(raw)) {
    const subMatch = raw.match(/A31a[_-](10|20|30|41|42)(?:[_.-]|$)/i);
    if (subMatch) {
      const code = subMatch[1];
      if (code === '20') return '（想定最大規模）';
      if (code === '10') return '（計画規模）';
      if (code === '30') return '（浸水継続時間）';
      if (code === '41') return '（家屋倒壊等・氾濫流）';
      if (code === '42') return '（家屋倒壊等・河岸侵食）';
    }
  }

  if (/A53/i.test(raw)) {
    const probMatch = raw.match(/A53[_-](?:\d{2}|\d{4})[_-]0*(\d{2,4})(?:[_.-]|$)/i);
    if (probMatch) {
      return `（1/${Number(probMatch[1])}年確率）`;
    }
  }
  if (/想定最大|L2/i.test(raw)) return '（想定最大規模）';
  if (/計画規模|L1/i.test(raw)) return '（計画規模）';
  if (/高潮/i.test(raw)) return '（高潮）';
  if (/津波/i.test(raw)) return '（津波）';
  return '';
}

/**
 * 印刷凡例やUI向けにレイヤーの日本語表示名を解決する
 */
export function resolveHazardJapaneseName(layer) {
  let baseName = '';
  if (layer?.titleJa && HAS_JAPANESE_REGEX.test(layer.titleJa)) {
    baseName = layer.titleJa;
  } else if (layer?.name && HAS_JAPANESE_REGEX.test(layer.name)) {
    baseName = layer.name;
  } else {
    const preset = resolveHazardStyle(layer);
    if (preset && preset !== DEFAULT_STYLE) {
      baseName = preset.label;
    } else {
      const raw = String(layer?.name || layer?.fileName || layer?.id || 'ハザードデータ');
      baseName = raw.replace(/\.pmtiles$/i, '').replace(/^\[[^\]]+\]\s*/, '');
    }
  }

  const suffix = extractSubCategorySuffix(layer);
  if (suffix && !baseName.includes(suffix.replace(/[（）]/g, ''))) {
    return `${baseName}${suffix}`;
  }
  return baseName;
}
