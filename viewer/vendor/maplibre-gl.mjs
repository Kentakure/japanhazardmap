// public/viewer/vendor/maplibre-gl.mjs

import { getVendorBaseCandidates, loadCssWithFallback } from './vendor-origins.js';

await loadCssWithFallback('maplibre-gl.css').catch((err) => {
  console.warn('[vendor] maplibre-gl.css fallback warning:', err);
});

let mod = null;
let lastErr = null;

for (const base of getVendorBaseCandidates()) {
  try {
    mod = await import(`${base}/maplibre-gl.mjs`);
    break;
  } catch (err) {
    lastErr = err;
  }
}

if (!mod) {
  throw lastErr || new Error('Failed to load maplibre-gl.mjs from all vendor mirrors');
}

export const {
  Map,
  NavigationControl,
  ScaleControl,
  Popup,
  Marker,
  GeolocateControl,
  AttributionControl,
  FullscreenControl,
  LngLat,
  LngLatBounds,
  Point,
  MercatorCoordinate,
  Evented,
  AJAXError,
  config,
  addProtocol,
  removeProtocol,
  setWorkerUrl,
  getWorkerUrl,
  setWorkerCount,
  getWorkerCount,
  setMaxParallelImageRequests,
  getMaxParallelImageRequests,
  prewarm,
  clearPrewarmedResources,
  version,
} = mod;

export default mod.default || mod;
