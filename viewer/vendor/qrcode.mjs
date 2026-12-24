// public/viewer/vendor/qrcode.mjs

import { getVendorBaseCandidates } from './vendor-origins.js';

let cachedQrcode = null;
let loadingPromise = null;

export async function loadQrCodeLib() {
  if (cachedQrcode) return cachedQrcode;
  if (loadingPromise) return loadingPromise;

  const isLocal =
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1' ||
    window.location.hostname === '[::1]';

  const candidates = isLocal
    ? ['/lib/vendor', ...getVendorBaseCandidates()]
    : getVendorBaseCandidates();

  loadingPromise = (async () => {
    let lastErr = null;
    for (const base of candidates) {
      try {
        const mod = await import(`${base}/qrcode.mjs`);
        const lib = mod.default || mod;
        if (typeof lib === 'function') {
          cachedQrcode = lib;
          return lib;
        }
      } catch (err) {
        lastErr = err;
      }
    }
    throw lastErr || new Error('Failed to load qrcode.mjs from all vendor mirrors');
  })().finally(() => {
    loadingPromise = null;
  });

  return loadingPromise;
}

export default loadQrCodeLib;
