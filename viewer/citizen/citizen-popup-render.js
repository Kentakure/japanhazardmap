// public/viewer/citizen/citizen-popup-render.js

import { resolveHazardJapaneseName } from '../map/hazard-styles.js';

const MSAB_META_KEY_PATTERN =
  /^(?:MSAB_|N03_|KEY_CODE$|PREF(?:_NAME|ECTURE)?$|CITY(?:_NAME)?$|S_NAME$|MOJI$|AREA$|PERIMETER$|JCODE$|municipalityCode$|prefectureCode$)/i;

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function splitHazardAndMsabEntries(props) {
  const hazardEntries = [];
  const msabEntries = [];

  for (const [k, v] of Object.entries(props || {})) {
    if (k.startsWith('__')) continue;
    if (MSAB_META_KEY_PATTERN.test(k)) {
      msabEntries.push([k, v]);
    } else {
      hazardEntries.push([k, v]);
    }
  }
  return { hazardEntries, msabEntries };
}

export function resolveDatasetIdFromLayerId(layerId) {
  const stripped = String(layerId || '')
    .replace(/^pmtiles-/, '')
    .replace(/-(fill|line|point|symbol|label|poly-label|poly-outline-halo|poly-outline)$/, '');
  if (/AppearancePoint_Gust|DisappearancePoint_Gust/i.test(stripped)) {
    return 'A30b';
  }
  const parts = stripped.split('/');
  const filePart = parts[parts.length - 1] || stripped;
  const m = filePart.match(/^([A-Za-z]+\d+[A-Za-z]?(?:-[A-Za-z0-9]+)?)[-_]/);
  return m ? m[1] : 'unknown';
}

export function buildFriendlyPopupTitle(mapLayerId, datasetId, dictionaryManager) {
  const stripped = String(mapLayerId || '')
    .replace(/^pmtiles-/, '')
    .replace(/-(fill|line|point|symbol|label|poly-label|poly-outline-halo|poly-outline)$/, '');
  const fileName = stripped.split('/').pop() || stripped;

  const jaName = resolveHazardJapaneseName({
    datasetId: datasetId !== 'unknown' ? datasetId : '',
    fileName,
    id: stripped,
  });

  if (jaName && jaName !== fileName && jaName !== stripped) {
    return datasetId !== 'unknown' ? `${jaName} (${datasetId})` : jaName;
  }

  if (typeof dictionaryManager?.getDatasetTitle === 'function' && datasetId !== 'unknown') {
    const dictTitle = dictionaryManager.getDatasetTitle(datasetId);
    if (dictTitle && dictTitle !== datasetId) return dictTitle;
  }

  return fileName;
}

export function renderFeaturesHtml(features, dictionaryManager) {
  return features
    .slice(0, 5)
    .map((f) => {
      const datasetId = resolveDatasetIdFromLayerId(f.layer.id);
      const { hazardEntries, msabEntries } = splitHazardAndMsabEntries(f.properties);

      const renderRows = (entries) =>
        entries
          .map(([k, v]) => {
            const label =
              typeof dictionaryManager?.formatFieldLabel === 'function'
                ? dictionaryManager.formatFieldLabel(datasetId, k)
                : k;
            const valText =
              typeof dictionaryManager?.formatFieldValue === 'function'
                ? dictionaryManager.formatFieldValue(datasetId, k, v)
                : v;
            return `<tr><th>${escapeHtml(label)}</th><td>${escapeHtml(valText)}</td></tr>`;
          })
          .join('');

      const hazardTable =
        hazardEntries.length > 0
          ? `<table class="popup-table">${renderRows(hazardEntries)}</table>`
          : '';

      const msabSection =
        msabEntries.length > 0
          ? `<div style="margin-top:4px;font-size:11px;color:#475569;font-weight:bold;">地域・町丁大字情報 (MSAB-PD)</div>
             <table class="popup-table">${renderRows(msabEntries)}</table>`
          : '';

      const title = buildFriendlyPopupTitle(f.layer.id, datasetId, dictionaryManager);
      return `<div class="popup-layer-title">${escapeHtml(title)}</div>${hazardTable}${msabSection}`;
    })
    .join('');
}

export function getFeatureCenterLngLat(feature, fallbackLngLat) {
  const geom = feature?.geometry;
  if (!geom) return fallbackLngLat;

  if (geom.type === 'Point' && Array.isArray(geom.coordinates)) {
    return geom.coordinates.slice(0, 2);
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  const visit = (coords) => {
    if (!Array.isArray(coords)) return;
    if (coords.length >= 2 && Number.isFinite(coords[0]) && Number.isFinite(coords[1])) {
      minX = Math.min(minX, coords[0]);
      minY = Math.min(minY, coords[1]);
      maxX = Math.max(maxX, coords[0]);
      maxY = Math.max(maxY, coords[1]);
      return;
    }
    for (const c of coords) visit(c);
  };
  visit(geom.coordinates);

  return Number.isFinite(minX) ? [(minX + maxX) / 2, (minY + maxY) / 2] : fallbackLngLat;
}
