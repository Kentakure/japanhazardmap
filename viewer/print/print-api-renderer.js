// public/viewer/print/print-api-renderer.js

import * as maplibregl from '../vendor/maplibre-gl.mjs';
import { BASEMAPS } from '../map/basemaps.js';
import { GSI_GLYPHS_URL } from '../map/map-urls.js';
import { loadMunicipalityDatasets } from '../catalog/catalog.js';
import { FieldDictionaryManager } from '../catalog/i18n-dictionary.js';
import { PMTilesAdapter } from '../adapters/PMTilesAdapter.js';
import { intersectsBBox } from '../citizen/citizen-geo.js';
import { filterScopedGlobalDatasets } from './print-frame-geo.js';
import { selectRepresentativeHazardLayers } from './hazard-dataset-filter.js';

const OFFSCREEN_SPRITE_URL = new URL('../../disaster_pictograms/sprite/sprite', import.meta.url)
  .href;

/**
 * 紙面サイズのオフスクリーン MapLibre インスタンスを生成する
 */
export function createOffscreenPaperMap({ hostEl, lat, lng, zoom, multiplier, basemapId }) {
  const safeLat =
    Number.isFinite(lat) && !(Math.abs(lat) < 0.001 && Math.abs(lng) < 0.001) ? lat : 34.581217;
  const safeLng =
    Number.isFinite(lng) && !(Math.abs(lat) < 0.001 && Math.abs(lng) < 0.001) ? lng : 135.626024;
  const basemap = BASEMAPS[basemapId] || BASEMAPS.pale;
  const map = new maplibregl.Map({
    container: hostEl,
    pixelRatio: multiplier,
    interactive: false,
    attributionControl: false,
    preserveDrawingBuffer: true,
    center: [safeLng, safeLat],
    zoom,

    style: {
      version: 8,
      sprite: OFFSCREEN_SPRITE_URL,
      glyphs: GSI_GLYPHS_URL,
      sources: {
        [`basemap-${basemap.id}`]: {
          type: 'raster',
          tiles: basemap.tiles,
          tileSize: 256,
          maxzoom: basemap.maxzoom || 18,
        },
      },
      layers: [
        {
          id: 'background',
          type: 'background',
          paint: { 'background-color': '#f5f5f5' },
        },
        {
          id: `basemap-layer-${basemap.id}`,
          type: 'raster',
          source: `basemap-${basemap.id}`,
        },
      ],
    },
  });

  map.on('styleimagemissing', (e) => {
    if (!map.hasImage(e.id) && map.hasImage('NDM_Generic')) {
      map.addImage(e.id, map.getImage('NDM_Generic').data);
    }
  });

  return map;
}

function bboxCenterDistSq(bbox, centerLng, centerLat) {
  if (!Array.isArray(bbox) || bbox.length < 4) return Infinity;
  const cx = (bbox[0] + bbox[2]) / 2;
  const cy = (bbox[1] + bbox[3]) / 2;
  return (cx - centerLng) ** 2 + (cy - centerLat) ** 2;
}

async function runWithPool(items, concurrency, workerFn) {
  let cursor = 0;
  const workers = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (cursor < items.length) {
      const idx = cursor++;
      await workerFn(items[idx], idx);
    }
  });
  await Promise.all(workers);
}

/**
 * 紙面BBoxに重なるハザードレイヤーを検索してオフスクリーン地図へ重ね合わせる
 */
export async function loadLayersIntoOffscreenMap({
  map,
  catalogData,
  allDatasets,
  extendedBBox,
  allowedDatasets,
  onProgress,
}) {
  const municipalities = catalogData.municipalities || {};
  const dictionaryManager = new FieldDictionaryManager(catalogData.dictionary || {});
  const pmtilesAdapter = new PMTilesAdapter(map, dictionaryManager, municipalities);

  const centerLng = (extendedBBox[0] + extendedBBox[2]) / 2;
  const centerLat = (extendedBBox[1] + extendedBBox[3]) / 2;

  // 中心に近い自治体から順に最大24自治体を取得（広域Rでも中心付近が切り捨てられないようにする）
  const matchedMunis = Object.entries(municipalities)
    .filter(([, info]) => intersectsBBox(extendedBBox, info.bbox))
    .map(([code, info]) => ({
      code,
      info,
      distSq: bboxCenterDistSq(info.bbox, centerLng, centerLat),
    }))
    .sort((a, b) => a.distSq - b.distSq || a.code.localeCompare(b.code));

  const targetMunis = matchedMunis.slice(0, 24);
  const matchedCodeSet = new Set(targetMunis.map(({ code }) => code));
  const matchedPrefSet = new Set(targetMunis.map(({ code }) => code.slice(0, 2)));

  const fetchedLists = await Promise.all(
    targetMunis.map(({ code }) => loadMunicipalityDatasets(code)),
  );
  const scopedGlobals = filterScopedGlobalDatasets(
    Array.isArray(allDatasets) ? allDatasets : [],
    matchedCodeSet,
    matchedPrefSet,
  );

  const candidateMap = new Map();
  for (const item of [...fetchedLists.flat(), ...scopedGlobals]) {
    if (!item?.id || candidateMap.has(item.id)) continue;
    candidateMap.set(item.id, item);
  }

  const candidates = selectRepresentativeHazardLayers(
    Array.from(candidateMap.values()),
    allowedDatasets,
  );
  const singleMuniCode = targetMunis.length === 1 ? targetMunis[0].code : null;
  const activeLayers = new Map();

  let loadedCount = 0;
  const total = candidates.length;
  onProgress(40, `ハザードデータ（候補${total}件）を重ね合わせています...`);

  await runWithPool(candidates, 12, async (layer) => {
    try {
      await pmtilesAdapter.load(layer, {
        fitBounds: false,
        muniFilterCode: singleMuniCode,
      });
      activeLayers.set(layer.id, layer);
    } catch {
      // 未公開・空データはスキップ
    } finally {
      loadedCount++;
      if (loadedCount % 25 === 0 || loadedCount === total) {
        const pct = 40 + Math.round((loadedCount / Math.max(1, total)) * 30);
        onProgress(pct, `ハザードレイヤー読込中 (${loadedCount}/${total}件)...`);
      }
    }
  });

  return activeLayers;
}

/**
 * 地図タイル・ベクタータイルの描画完了を待機する（完了時 true、タイムアウト時 false）
 */
export async function waitForMapIdleWithTimeout(map, timeoutMs = 25000) {
  if (map.loaded() && map.areTilesLoaded() && !map.isMoving()) return true;
  return new Promise((resolve) => {
    let settled = false;
    const finish = (completed) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      clearInterval(poller);
      resolve(completed);
    };
    const timer = setTimeout(() => finish(false), timeoutMs);
    const poller = setInterval(() => {
      if (map.loaded() && map.areTilesLoaded() && !map.isMoving()) {
        finish(true);
      }
    }, 300);
    map.once('idle', () => finish(true));
  });
}
