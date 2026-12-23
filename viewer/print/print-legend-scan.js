// public/viewer/print/print-legend-scan.js

import { resolveCodeListStyleSpec } from '../adapters/ksj-codelist-styles.js';
import { classifyStringDepthToRank } from '../adapters/ksj-style-palettes.js';
import { SPRITE_IDS } from '../adapters/pictogram-sprite-ids.js';
import { SPRITE_LEGEND_LABELS } from './print-legend-icons.js';

function getFrameQueryBounds(map, frameEl) {
  const mapRect = map.getCanvas().getBoundingClientRect();
  const frameRect = frameEl.getBoundingClientRect();
  const sw = [Math.max(0, frameRect.left - mapRect.left), Math.max(0, frameRect.top - mapRect.top)];
  const ne = [
    Math.min(mapRect.width, frameRect.right - mapRect.left),
    Math.min(mapRect.height, frameRect.bottom - mapRect.top),
  ];
  return [sw, ne];
}

function inferFeaturePictogramId(feat, layer) {
  const iconLayout = feat.layer?.layout?.['icon-image'];
  if (typeof iconLayout === 'string' && SPRITE_LEGEND_LABELS[iconLayout]) {
    return iconLayout;
  }

  const p = feat.properties || {};
  const token = [layer?.datasetId, layer?.fileName, layer?.id, feat.layer?.id]
    .filter(Boolean)
    .join(' ');

  if (/NaturalDisasterMonument/i.test(token)) {
    const dStr = String(p['災害種別'] ?? p['災害名'] ?? p['伝承内容'] ?? p.disaster_type ?? '');
    if (/[、・，,]/.test(dStr)) return SPRITE_IDS.NDM_GENERIC;
    if (/津波|高潮/.test(dStr)) return SPRITE_IDS.NDM_TSUNAMI;
    if (/地震/.test(dStr)) return SPRITE_IDS.NDM_EARTHQUAKE;
    if (/火山|噴火/.test(dStr)) return SPRITE_IDS.NDM_VOLCANO;
    if (/洪水|水害|内水|氾濫|豪雨|土石流|がけ崩れ|地滑り|土砂/.test(dStr)) {
      return SPRITE_IDS.NDM_FLOOD;
    }
    return SPRITE_IDS.NDM_OTHERS;
  }

  if (/DesignatedEvacuation|(?:^|[^A-Za-z0-9])P20(?:[^A-Za-z0-9]|$)/i.test(token)) {
    const fStr = [
      p['施設の種類'],
      p['施設・場所の種別'],
      p['区分'],
      p.P20_004,
      p['備考'],
      p['施設・場所名'],
      p['名称'],
    ]
      .filter(Boolean)
      .join(' ');
    if (fStr.includes('津波避難ビル')) return SPRITE_IDS.JIS_TSUNAMI_BLDG;
    if (/退避壕|退避ごう|噴石|シェルター/.test(fStr)) return SPRITE_IDS.JIS_SHELTER_INDOOR;
    if (/津波避難場所|津波/.test(fStr) || String(p['津波'] ?? p.P20_008) === '1') {
      return SPRITE_IDS.JIS_TSUNAMI_SITE;
    }
    if (fStr.includes('避難所') && /緊急避難場所|避難場所/.test(fStr)) {
      return SPRITE_IDS.MAP_SEF_AND_POR;
    }
    if (/指定避難所|避難所/.test(fStr)) return SPRITE_IDS.MAP_SAFETY_EVAC_FACILITY;
    if (/緊急避難場所|避難場所/.test(fStr)) return SPRITE_IDS.MAP_PLACE_OF_REFUGE;
    return /DesignatedEvacuationShelters/i.test(token)
      ? SPRITE_IDS.MAP_SAFETY_EVAC_FACILITY
      : SPRITE_IDS.MAP_PLACE_OF_REFUGE;
  }

  return null;
}

/**
 * 印刷赤枠内に実際に描画されている symbol レイヤーのピクトグラムIDを収集する
 */
export function collectVisiblePictogramIdsInFrame(map, frameEl, activeLayers) {
  const collected = new Set();
  if (!map || !frameEl || !activeLayers || activeLayers.size === 0) {
    return collected;
  }

  const symbolLayerIds = [];
  const layerBySymId = new Map();
  for (const [layerId, layer] of activeLayers.entries()) {
    const symId = `pmtiles-${layerId}-symbol`;
    if (map.getLayer(symId)) {
      symbolLayerIds.push(symId);
      layerBySymId.set(symId, layer);
    }
  }

  if (symbolLayerIds.length === 0) {
    return collected;
  }

  const rendered = map.queryRenderedFeatures(getFrameQueryBounds(map, frameEl), {
    layers: symbolLayerIds,
  });
  for (const feat of rendered) {
    const layer = layerBySymId.get(feat.layer?.id);
    const iconId = inferFeaturePictogramId(feat, layer);
    if (iconId && SPRITE_LEGEND_LABELS[iconId]) {
      collected.add(iconId);
    }
  }

  const orderedKeys = Object.keys(SPRITE_LEGEND_LABELS);
  return new Set(orderedKeys.filter((k) => collected.has(k)));
}

/**
 * 印刷赤枠内に実際に地物が描画されているレイヤーIDの集合を返す
 */
export function collectVisibleLayerIdsInFrame(map, frameEl, activeLayers) {
  const visibleIds = new Set();
  if (!map || !frameEl || !activeLayers || activeLayers.size === 0) {
    return visibleIds;
  }

  const candidateMapLayerIds = [];
  const mapLayerToDatasetLayerId = new Map();

  for (const layerId of activeLayers.keys()) {
    const prefix = `pmtiles-${layerId}`;
    for (const suffix of [
      '-fill',
      '-poly-outline',
      '-line',
      '-symbol',
      '-point',
      '-label',
      '-poly-label',
    ]) {
      const fullId = `${prefix}${suffix}`;
      if (map.getLayer(fullId)) {
        candidateMapLayerIds.push(fullId);
        mapLayerToDatasetLayerId.set(fullId, layerId);
      }
    }
  }

  if (candidateMapLayerIds.length === 0) {
    return visibleIds;
  }

  const rendered = map.queryRenderedFeatures(getFrameQueryBounds(map, frameEl), {
    layers: candidateMapLayerIds,
  });
  for (const feat of rendered) {
    const dsLayerId = mapLayerToDatasetLayerId.get(feat.layer?.id);
    if (dsLayerId) {
      visibleIds.add(dsLayerId);
    }
  }

  return visibleIds;
}

/**
 * 印刷赤枠内に実際に描画されているコードリストランク（浸水深・土砂区分等）の集合を返す
 */
export function collectVisibleCodeListRanksInFrame(map, frameEl, activeLayers) {
  const ranksByGroup = new Map();
  if (!map || !frameEl || !activeLayers || activeLayers.size === 0) {
    return ranksByGroup;
  }

  const queryBounds = getFrameQueryBounds(map, frameEl);

  for (const [layerId, layer] of activeLayers.entries()) {
    const spec = resolveCodeListStyleSpec(layer);
    if (!spec) continue;

    const fillId = `pmtiles-${layerId}-fill`;
    if (!map.getLayer(fillId)) continue;

    const rendered = map.queryRenderedFeatures(queryBounds, { layers: [fillId] });
    for (const feat of rendered) {
      const props = feat.properties || {};
      for (const entry of spec.entries) {
        const groupKey = entry.palette.groupKey;
        for (const field of entry.fields) {
          if (props[field] === undefined || props[field] === null || props[field] === '') continue;
          const rank =
            entry.mode === 'stringDepth'
              ? classifyStringDepthToRank(props[field])
              : Number(props[field]);
          if (Number.isFinite(rank) && entry.palette.colors[rank]) {
            if (!ranksByGroup.has(groupKey)) ranksByGroup.set(groupKey, new Set());
            ranksByGroup.get(groupKey).add(rank);
            break;
          }
        }
      }
    }
  }

  return ranksByGroup;
}
