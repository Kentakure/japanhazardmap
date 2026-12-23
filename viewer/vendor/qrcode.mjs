// public/viewer/vendor/qrcode.mjs

import { getVendorBaseCandidates } from './vendor-origins.js';

const candidates =
  window.location.hostname === 'localhost' ||
  window.location.hostname === '127.0.0.1' ||
  window.location.hostname === '[::1]'
    ? ['/lib/vendor', ...getVendorBaseCandidates()]
    : getVendorBaseCandidates();

let mod = null;
let lastErr = null;

for (const base of candidates) {
  try {
    mod = await import(`${base}/qrcode.mjs`);
    break;
  } catch (err) {
    lastErr = err;
  }
}

if (!mod) {
  throw lastErr || new Error('Failed to load qrcode.mjs from all vendor mirrors');
}

const qrcode = mod.default || mod;
export default qrcode;
