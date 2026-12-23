// public/viewer/app.js

import * as maplibregl from './vendor/maplibre-gl.mjs';
import { ViewerMap } from './map/map.js';
import { loadCatalog, loadAllDatasets } from './catalog/catalog.js';
import { createLayerTree } from './map/layer-tree.js';
import { FieldDictionaryManager } from './catalog/i18n-dictionary.js';
import { PMTilesAdapter } from './adapters/PMTilesAdapter.js';
import { TopoJSONAdapter } from './adapters/TopoJSONAdapter.js';
import { GeoJSONAdapter } from './adapters/GeoJSONAdapter.js';
import { ServerVectorAdapter } from './adapters/ServerVectorAdapter.js';
import { buildFeaturePopupHTML } from './map/app-popup.js';
import { CitizenPanelController } from './citizen/citizen-ui-panels.js';

const SERVER_ONLY_TYPES = new Set(['gpkg', 'parquet']);

async function checkServerAvailable() {
  const isLocalHost =
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1' ||
    window.location.hostname === '[::1]';

  if (!isLocalHost) {
    return false;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1500);
    const res = await fetch('/healthz', {
      signal: controller.signal,
      cache: 'no-store',
    });
    clearTimeout(timer);
    if (!res.ok) return false;
    const body = await res.json().catch(() => null);
    return body?.status === 'ok';
  } catch {
    return false;
  }
}

async function bootstrap() {
  const status = document.getElementById('viewerStatus');
  try {
    new CitizenPanelController();

    const viewerMap = new ViewerMap('map');
    await viewerMap.initialize();

    const map = viewerMap.getMap();

    const [serverAvailable, { dictionary, municipalities }, catalog] = await Promise.all([
      checkServerAvailable(),
      loadCatalog(),
      loadAllDatasets(),
    ]);

    const dictionaryManager = new FieldDictionaryManager(dictionary);
    const pmtilesAdapter = new PMTilesAdapter(map, dictionaryManager, municipalities);

    const geojsonAdapter = new GeoJSONAdapter(viewerMap);
    const topojsonAdapter = new TopoJSONAdapter(viewerMap);
    const serverVectorAdapter = new ServerVectorAdapter(viewerMap, (message) => {
      status.textContent = message;
    });
    const layerMetaMap = new Map(catalog.map((item) => [item.id, item]));

    if (catalog.length === 0) {
      status.textContent = 'public/data 内に表示可能なGISファイルがありません。';
    } else if (!serverAvailable) {
      const hasServerLayers = catalog.some((layer) => SERVER_ONLY_TYPES.has(layer.type));
      if (hasServerLayers) {
        status.textContent =
          '静的配信モード: gpkg / parquet はローカルサーバー起動時のみ表示できます。';
      }
    }

    let activePopup = null;
    let lastClickedState = null;

    const renderPopupAt = (lngLat, features) => {
      if (activePopup) {
        activePopup.remove();
        activePopup = null;
      }
      if (!features || features.length === 0) return;

      const html = buildFeaturePopupHTML(features, layerMetaMap, dictionaryManager);
      activePopup = new maplibregl.Popup({ maxWidth: '360px' })
        .setLngLat(lngLat)
        .setHTML(html)
        .addTo(map);
    };

    map.on('click', (e) => {
      const interactiveLayers = map
        .getStyle()
        .layers.filter((l) => l.id !== 'background' && !l.id.startsWith('basemap-layer-'))
        .map((l) => l.id);

      if (interactiveLayers.length === 0) return;
      const features = map.queryRenderedFeatures(e.point, { layers: interactiveLayers });
      if (features.length === 0) return;

      lastClickedState = { lngLat: e.lngLat, features };
      renderPopupAt(e.lngLat, features);
    });

    async function toggleLayer(layer, visible) {
      if (visible) {
        switch (layer.type) {
          case 'pmtiles':
            return pmtilesAdapter.load(layer);
          case 'topojson':
            return topojsonAdapter.load(layer);
          case 'geojson':
            return geojsonAdapter.load(layer);
          case 'gpkg':
          case 'parquet':
            if (!serverAvailable) {
              throw new Error('ローカルサーバー（ViewerServer）起動時のみ表示できます。');
            }
            return serverVectorAdapter.load(layer);
          default:
            throw new Error(`Unsupported GIS format: ${layer.type}`);
        }
      }

      switch (layer.type) {
        case 'pmtiles':
          return pmtilesAdapter.hide(layer.id);
        case 'topojson':
          return topojsonAdapter.hide(layer.id);
        case 'geojson':
          return geojsonAdapter.hide(layer.id);
        case 'gpkg':
        case 'parquet':
          return serverVectorAdapter.hide(layer.id);
      }
    }

    createLayerTree(catalog, toggleLayer, {
      serverAvailable,
      dictionaryManager,
      onDisplayModeChange: () => {
        if (activePopup?.isOpen() && lastClickedState) {
          renderPopupAt(lastClickedState.lngLat, lastClickedState.features);
        }
      },
      onZoomLayer: (layer) => {
        pmtilesAdapter.zoomToLayer(layer.id);
      },
    });

    const sidebar = document.getElementById('sidebar');
    const btnClose = document.getElementById('btn-layers-close');
    const btnOpen = document.getElementById('btn-layers-open');

    if (sidebar && btnClose && btnOpen) {
      btnClose.addEventListener('click', () => {
        sidebar.classList.add('collapsed');
        btnOpen.classList.remove('hidden');
        map?.resize();
      });
      btnOpen.addEventListener('click', () => {
        sidebar.classList.remove('collapsed');
        btnOpen.classList.add('hidden');
        map?.resize();
      });
    }
  } catch (error) {
    status.textContent = `地図ビュワーを初期化できませんでした: ${error.message}`;
    console.error(error);
  }
}

bootstrap();
