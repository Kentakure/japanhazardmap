// public/viewer/citizen/citizen-popup.js

import * as maplibregl from '../vendor/maplibre-gl.mjs';
import { renderFeaturesHtml, getFeatureCenterLngLat } from './citizen-popup-render.js';
import {
  resolveBestPopupAnchor,
  syncResponsivePopupBounds,
  enablePopupTouchScrollAndMapPan,
} from './citizen-popup-layout.js';

const mapPopupState = new WeakMap();

export function showPopupForFeatures(map, dictionaryManager, features, lngLat) {
  if (!map || !Array.isArray(features) || features.length === 0) return;

  const prevPopup = mapPopupState.get(map);
  if (prevPopup) prevPopup.remove();

  const html = renderFeaturesHtml(features, dictionaryManager);
  const anchor = resolveBestPopupAnchor(map, lngLat);
  const popup = new maplibregl.Popup({
    closeButton: true,
    closeOnClick: true,
    maxWidth: 'none',
    anchor,
  })
    .setLngLat(lngLat)
    .setHTML(html)
    .addTo(map);

  mapPopupState.set(map, popup);
  const popupEl = popup.getElement();
  if (popupEl) {
    const reposition = () => syncResponsivePopupBounds(popupEl, map);
    reposition();
    requestAnimationFrame(reposition);
    enablePopupTouchScrollAndMapPan(popupEl, map);

    window.addEventListener('resize', reposition);
    map.on('move', reposition);
    popup.on('close', () => {
      window.removeEventListener('resize', reposition);
      map.off('move', reposition);
    });
  }
}

const PMTILES_SUBLAYERS = [
  'symbol',
  'point',
  'line',
  'fill',
  'poly-outline',
  'label',
  'poly-label',
];

export function showPopupForLayer(map, dictionaryManager, layerId) {
  const prefix = `pmtiles-${layerId}`;
  const targetMapLayers = PMTILES_SUBLAYERS.map((s) => `${prefix}-${s}`).filter((id) =>
    Boolean(map.getLayer(id)),
  );
  if (targetMapLayers.length === 0) return false;

  const features = map.queryRenderedFeatures(undefined, { layers: targetMapLayers });
  if (!features || features.length === 0) return false;

  const first = features[0];
  const center = map.getCenter();
  const lngLat = getFeatureCenterLngLat(first, [center.lng, center.lat]);
  showPopupForFeatures(map, dictionaryManager, [first], lngLat);
  return true;
}

export function setupMapPopup(map, dictionaryManager) {
  const excludedLayers = new Set([
    'background',
    'nearby-radius-circle-fill',
    'nearby-radius-circle-line',
  ]);

  map.on('click', (e) => {
    const style = map.getStyle();
    if (!style || !Array.isArray(style.layers)) return;

    const interactiveLayers = style.layers
      .filter((l) => !excludedLayers.has(l.id) && !l.id.startsWith('basemap-layer-'))
      .map((l) => l.id);

    if (interactiveLayers.length === 0) return;

    const features = map.queryRenderedFeatures(e.point, { layers: interactiveLayers });
    if (!features.length) return;

    showPopupForFeatures(map, dictionaryManager, features, e.lngLat);
  });
}
