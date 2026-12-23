// public/viewer/msab-app.js

import { ViewerMap } from './map/map.js';
import { loadCatalog, loadMunicipalityDatasets, loadAllDatasets } from './catalog/catalog.js';
import { PMTilesAdapter } from './adapters/PMTilesAdapter.js';
import { FieldDictionaryManager } from './catalog/i18n-dictionary.js';
import {
  DEMO_LOCATION,
  requestCurrentPositionWithDemoFallback,
  createCircleGeoJSON,
  getCircleBBox,
  intersectsBBox,
} from './citizen/citizen-geo.js';
import { CitizenUI } from './citizen/citizen-ui.js';
import { setupMapPopup } from './citizen/citizen-popup.js';
import { initMsabReleaseDownloadsModal } from './msab/msab-release-downloads.js';

function isMsabDataset(item) {
  const pid = String(item?.pipelineId || '').toUpperCase();
  const did = String(item?.datasetId || '').toUpperCase();
  const fn = String(item?.fileName || '').toUpperCase();
  return pid === 'MSAB_PD' || pid === 'MSAB-PD' || did.startsWith('MSAB') || fn.startsWith('MSAB');
}

async function init() {
  try {
    const viewerMap = new ViewerMap('map');
    const map = await viewerMap.initialize();

    const [{ dictionary, municipalities }, allDatasets] = await Promise.all([
      loadCatalog(),
      loadAllDatasets(),
    ]);

    const dictionaryManager = new FieldDictionaryManager(dictionary);
    const pmtilesAdapter = new PMTilesAdapter(map, dictionaryManager, municipalities);

    const loadedLayerIds = new Set();

    function clearLoadedLayers() {
      for (const id of loadedLayerIds) {
        pmtilesAdapter.hide(id);
      }
      loadedLayerIds.clear();
    }

    function updateSearchCircle(geojson) {
      const sourceId = 'nearby-radius-circle';
      const fillId = 'nearby-radius-circle-fill';
      const lineId = 'nearby-radius-circle-line';

      if (!geojson) {
        if (map.getLayer(lineId)) map.removeLayer(lineId);
        if (map.getLayer(fillId)) map.removeLayer(fillId);
        if (map.getSource(sourceId)) map.removeSource(sourceId);
        return;
      }

      if (map.getSource(sourceId)) {
        map.getSource(sourceId).setData(geojson);
      } else {
        map.addSource(sourceId, { type: 'geojson', data: geojson });
        map.addLayer({
          id: fillId,
          type: 'fill',
          source: sourceId,
          paint: { 'fill-color': '#0284c7', 'fill-opacity': 0.12 },
        });
        map.addLayer({
          id: lineId,
          type: 'line',
          source: sourceId,
          paint: { 'line-color': '#0284c7', 'line-width': 2, 'line-dasharray': [4, 2] },
        });
      }
    }

    async function handleToggleLayer(layer, checked, options = {}) {
      if (checked) {
        if (loadedLayerIds.has(layer.id)) return;
        await pmtilesAdapter.load(layer, { fitBounds: options.fitBounds ?? false });
        loadedLayerIds.add(layer.id);
      } else {
        if (!loadedLayerIds.has(layer.id)) return;
        pmtilesAdapter.hide(layer.id);
        loadedLayerIds.delete(layer.id);
      }
    }

    const ui = new CitizenUI({
      municipalities,
      msabOnly: true,
      includeEmptyMunicipalities: true,
      onSelectMuni: async (code) => {
        updateSearchCircle(null);
        clearLoadedLayers();

        const info = municipalities[code];
        const title = info?.fullName
          ? `${info.prefectureName || ''} ${info.fullName} (MSAB-PD)`
          : `自治体コード: ${code} (MSAB-PD)`;

        if (Array.isArray(info?.bbox) && info.bbox.length >= 4) {
          map.fitBounds(
            [
              [info.bbox[0], info.bbox[1]],
              [info.bbox[2], info.bbox[3]],
            ],
            { padding: 40, maxZoom: 14 },
          );
        }

        const rawList = await loadMunicipalityDatasets(code);
        const msabOnlyList = rawList.filter(isMsabDataset);
        const muniDatasetsMap = new Map(msabOnlyList.length > 0 ? [[code, msabOnlyList]] : []);
        await ui.renderMunicipalityLayers(muniDatasetsMap, title);
      },
      onToggleLayer: handleToggleLayer,
      onZoomLayer: (layer) => {
        pmtilesAdapter.zoomToLayer(layer.id);
      },
    });

    ui.initDropdowns();
    initMsabReleaseDownloadsModal(allDatasets);

    ui.btnNearby.addEventListener('click', () => {
      ui.setNearbyLoading(true);

      requestCurrentPositionWithDemoFallback({
        onResolved: async ({ lat, lng: lon, isDemo }) => {
          try {
            const circleGeoJSON = createCircleGeoJSON(lon, lat, 500);
            updateSearchCircle(circleGeoJSON);
            clearLoadedLayers();

            const circleBBox = getCircleBBox(circleGeoJSON);
            const matchedCodes = Object.entries(municipalities)
              .filter(([, info]) => intersectsBBox(circleBBox, info.bbox))
              .map(([code]) => code)
              .sort();

            const fetchedLists = await Promise.all(
              matchedCodes.map(async (code) => {
                const items = await loadMunicipalityDatasets(code);
                return [code, items.filter(isMsabDataset)];
              }),
            );
            const muniDatasetsMap = new Map(fetchedLists.filter(([, list]) => list.length > 0));

            map.flyTo({ center: [lon, lat], zoom: 15 });
            await ui.renderMunicipalityLayers(
              muniDatasetsMap,
              isDemo
                ? `${DEMO_LOCATION.name}（半径500m）の MSAB-PD`
                : '現在地周辺（半径500m）の MSAB-PD',
            );
            if (isDemo) {
              ui.statusText.textContent = `ℹ️ 位置情報が未許可のため、デモ地点（${DEMO_LOCATION.name}）の MSAB-PD を表示しています。`;
            }
          } finally {
            ui.setNearbyLoading(false);
          }
        },
      });
    });

    setupMapPopup(map, dictionaryManager);
  } catch (err) {
    console.error('[msab-app] Initialization failed:', err);
    const statusEl = document.getElementById('status-text');
    if (statusEl) statusEl.textContent = `初期化エラー: ${err.message}`;
  }
}

init();
