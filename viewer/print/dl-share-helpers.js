// public/viewer/print/dl-share-helpers.js

import { buildReDownloadMeta, formatCoord6, normalizeDatasetList } from './print-api-params.js';
import { generateQrMatrix, drawQrMatrixOnCanvas } from './qr-encoder.js';

export function isInAppBrowser() {
  if (typeof navigator === 'undefined') return false;
  return /\b(Line|FBAN|FBAV|Instagram|Twitter|MicroMessenger|TikTok)\b/i.test(
    navigator.userAgent || '',
  );
}

export function mountInAppBrowserBanner(cardEl) {
  if (!cardEl || !isInAppBrowser() || cardEl.querySelector('.dl-inapp-warning')) return;
  const warn = document.createElement('div');
  warn.className = 'dl-inapp-warning';
  warn.innerHTML =
    '⚠️ <strong>LINE等のアプリ内ブラウザをご利用中です：</strong><br />' +
    'アプリ内ブラウザではPDF・画像の自動保存が制限されます。画面右下のメニューから<strong>「デフォルトのブラウザ（Safari / Chrome）で開く」</strong>をお選びください（QRコード画像は長押しでも保存できます）。';
  cardEl.insertBefore(warn, cardEl.firstChild);
}

export function syncHistoryToReDownloadState({ lat, lng, S, R, fmt, datasets = null, pin = true }) {
  try {
    const stateMeta = buildReDownloadMeta({
      lat,
      lng,
      S,
      R,
      fmt,
      datasets,
      pin: pin !== false,
      auto: false,
      utmSource: null,
      utmMedium: null,
      utmCampaign: null,
    });
    const nextUrl = `${window.location.pathname}?${stateMeta.query}`;
    if (window.location.search !== `?${stateMeta.query}`) {
      window.history.pushState(null, '', nextUrl);
    }
  } catch {
    // history API 制限環境は無視
  }
}

export async function renderQrDataUrl(urlText, totalPx = 360, marginPx = 28) {
  const matrix = await generateQrMatrix(urlText);
  if (!matrix) return null;
  const canvas = document.createElement('canvas');
  canvas.width = totalPx;
  canvas.height = totalPx;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, totalPx, totalPx);
  drawQrMatrixOnCanvas(ctx, matrix, marginPx, marginPx, totalPx - marginPx * 2);
  return { canvas, dataUrl: canvas.toDataURL('image/png') };
}

export function parseReDownloadTextPairs(rawText) {
  const pairs = {};
  for (const m of String(rawText || '').matchAll(
    /\b(lat|lng|S|R|fmt|datasets|pin)\s*=\s*([^\s/&,]+(?:,[^\s/&,]+)*)/gi,
  )) {
    pairs[m[1].toLowerCase()] = m[2].trim();
  }
  return pairs;
}

export function applyPastedReDownloadText(rawText, prefix = 'manual') {
  const pairs = parseReDownloadTextPairs(rawText);
  if (pairs.lat) {
    const roundedLat = formatCoord6(pairs.lat);
    const el = document.getElementById(`${prefix}-lat`);
    if (roundedLat && el) el.value = roundedLat;
  }
  if (pairs.lng) {
    const roundedLng = formatCoord6(pairs.lng);
    const el = document.getElementById(`${prefix}-lng`);
    if (roundedLng && el) el.value = roundedLng;
  }
  if (pairs.s) {
    const normS = pairs.s.toUpperCase().replace(/[_-]/g, '');
    const sEl = document.getElementById(`${prefix}-s`);
    if (sEl && [...sEl.options].some((o) => o.value === normS)) sEl.value = normS;
  }
  if (pairs.r) {
    const rEl = document.getElementById(`${prefix}-r`);
    if (rEl) rEl.value = pairs.r;
  }
  if (pairs.fmt) {
    const normFmt = pairs.fmt.toLowerCase() === 'jpeg' ? 'jpg' : pairs.fmt.toLowerCase();
    const fEl = document.getElementById(`${prefix}-fmt`);
    if (fEl && [...fEl.options].some((o) => o.value === normFmt)) fEl.value = normFmt;
  }
  const dsEl = document.getElementById(`${prefix}-datasets`);
  if (dsEl && pairs.datasets !== undefined) {
    dsEl.value = normalizeDatasetList(pairs.datasets).join(',');
  }
  const pinEl = document.getElementById(`${prefix}-pin`);
  if (pinEl && pairs.pin !== undefined) {
    pinEl.checked = pairs.pin !== '0';
  }
}
