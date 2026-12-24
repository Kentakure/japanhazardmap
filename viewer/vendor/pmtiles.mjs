// public/viewer/vendor/pmtiles.mjs

import { getVendorBaseCandidates } from './vendor-origins.js';

if (!window.__jhmPmtilesBoundsWarnFiltered) {
  window.__jhmPmtilesBoundsWarnFiltered = true;
  const shouldSuppress = (args) =>
    args.some((a) => typeof a === 'string' && a.includes('Bounds of PMTiles archive'));

  const origWarn = console.warn.bind(console);
  console.warn = (...args) => {
    if (shouldSuppress(args)) return;
    origWarn(...args);
  };

  const origError = console.error.bind(console);
  console.error = (...args) => {
    if (shouldSuppress(args)) return;
    origError(...args);
  };
}

if (!window.pmtiles) {
  let loaded = false;
  let lastErr = null;

  for (const base of getVendorBaseCandidates()) {
    try {
      await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = `${base}/pmtiles.js`;
        script.onload = resolve;
        script.onerror = () => reject(new Error(`pmtiles.js load failed: ${script.src}`));
        document.head.appendChild(script);
      });
      loaded = true;
      break;
    } catch (err) {
      lastErr = err;
    }
  }

  if (!loaded || !window.pmtiles) {
    throw lastErr || new Error('Failed to load pmtiles.js from all vendor mirrors');
  }
}

export const { Protocol, PMTiles } = window.pmtiles;
