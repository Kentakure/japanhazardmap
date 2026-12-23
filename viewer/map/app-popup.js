// public/viewer/map/app-popup.js

import { resolveHazardJapaneseName } from './hazard-styles.js';

const MSAB_META_KEY_PATTERN =
  /^(?:MSAB_|N03_|KEY_CODE$|PREF(?:_NAME|ECTURE)?$|CITY(?:_NAME)?$|S_NAME$|MOJI$|AREA$|PERIMETER$|JCODE$|municipalityCode$|prefectureCode$|GEOLONIA_|CUR_)/i;

function escapeHtml(text) {
  return String(text ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function resolveLayerMetaFromMapLayerId(mapLayerId, layerMetaMap) {
  const stripped = mapLayerId
    .replace(/^(pmtiles|geojson|topojson|gpkg|parquet)-/, '')
    .replace(/-(fill|line|point|symbol|label|poly-label|poly-outline-halo|poly-outline)$/, '');
  return layerMetaMap.get(stripped) || null;
}

function splitHazardAndMsabEntries(props) {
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

export function buildFeaturePopupHTML(features, layerMetaMap, dictionaryManager) {
  const sections = features.slice(0, 5).map((feat) => {
    const layerMeta = resolveLayerMetaFromMapLayerId(feat.layer.id, layerMetaMap);
    const datasetId = layerMeta?.datasetId || 'unknown';
    const layerId = layerMeta?.id || null;
    const jaTitle = layerMeta
      ? resolveHazardJapaneseName(layerMeta)
      : resolveHazardJapaneseName({ id: feat.layer.id });
    const headerTitle =
      datasetId !== 'unknown' && !jaTitle.includes(`(${datasetId})`)
        ? `${jaTitle} (${datasetId})`
        : jaTitle || dictionaryManager.getDatasetTitle(datasetId);

    const { hazardEntries, msabEntries } = splitHazardAndMsabEntries(feat.properties);

    const renderRows = (entries) =>
      entries
        .map(([key, val]) => {
          const label = dictionaryManager.formatFieldLabel(datasetId, key, layerId);
          const formattedVal = dictionaryManager.formatFieldValue(datasetId, key, val);
          return `
            <tr>
              <th style="text-align:left;padding:3px 6px;border-bottom:1px solid #eee;background:#f8f9fa;font-weight:600;white-space:nowrap;">${escapeHtml(label)}</th>
              <td style="padding:3px 6px;border-bottom:1px solid #eee;word-break:break-all;">${escapeHtml(formattedVal)}</td>
            </tr>
          `;
        })
        .join('');

    const hazardTable =
      hazardEntries.length > 0
        ? `<table style="border-collapse:collapse;width:100%;font-size:11px;"><tbody>${renderRows(hazardEntries)}</tbody></table>`
        : '';

    const msabSection =
      msabEntries.length > 0
        ? `<div style="margin-top:5px;font-size:11px;color:#475569;font-weight:bold;">地域・町丁大字情報 (MSAB-PD)</div>
           <table style="border-collapse:collapse;width:100%;font-size:11px;"><tbody>${renderRows(msabEntries)}</tbody></table>`
        : '';

    const emptyFallback =
      !hazardTable && !msabSection
        ? `<table style="border-collapse:collapse;width:100%;font-size:11px;"><tbody><tr><td>属性データなし</td></tr></tbody></table>`
        : '';

    return `
      <div style="margin-bottom:8px;">
        <div style="font-weight:bold;font-size:12px;margin-bottom:4px;color:#1a365d;border-bottom:2px solid #3388ff;padding-bottom:2px;">
          ${escapeHtml(headerTitle)}
        </div>
        ${hazardTable}${msabSection}${emptyFallback}
      </div>
    `;
  });

  return `<div style="max-height:280px;overflow-y:auto;padding-right:2px;">${sections.join('')}</div>`;
}
