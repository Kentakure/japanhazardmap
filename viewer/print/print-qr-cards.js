// public/viewer/print/print-qr-cards.js

import { getJSTTimestamp } from '../catalog/getJST.js';
import { buildMirrorUrlCandidates } from '../catalog/mirror-url-resolver.js';
import { buildReDownloadMeta } from './print-api-params.js';
import { generateQrMatrix, drawQrMatrixOnCanvas } from './qr-encoder.js';

const JHM_SQ_QR_SVG = [
  'https://',
  'japanhazardmap',
  '.github.io/qrcodes/japanhazardmap_s_q_qrcode.svg',
].join('');
const JHM_SQ_QR_PNG = [
  'https://',
  'japanhazardmap',
  '.github.io/qrcodes/japanhazardmap_s_q_qrcode.png',
].join('');

const QR_CANDIDATE_URLS = [
  new URL('../../qrcodes/japanhazardmap_s_q_qrcode.svg', import.meta.url).href,
  new URL('../../qrcodes/japanhazardmap_s_q_qrcode.png', import.meta.url).href,
  new URL('../../app-icons/japanhazardmap_s_q_qrcode.svg', import.meta.url).href,
  new URL('../../app-icons/japanhazardmap_s_q_qrcode.png', import.meta.url).href,
  new URL('../../qrcodes/japanhazardmap_qrcode.svg', import.meta.url).href,
  new URL('../../qrcodes/japanhazardmap_qrcode.png', import.meta.url).href,
  ...buildMirrorUrlCandidates(JHM_SQ_QR_SVG),
  ...buildMirrorUrlCandidates(JHM_SQ_QR_PNG),
];

let cachedQrImage = null;

export function getCachedPrintQrImage() {
  return cachedQrImage;
}

export async function preloadPrintQrImage() {
  if (cachedQrImage) return cachedQrImage;

  for (const src of [...new Set(QR_CANDIDATE_URLS)]) {
    try {
      const img = await new Promise((resolve, reject) => {
        const el = new Image();
        el.crossOrigin = 'anonymous';
        el.onload = () => {
          if (el.naturalWidth > 0 && el.naturalHeight > 0) {
            resolve(el);
          } else {
            reject(new Error('QR image has zero dimensions'));
          }
        };
        el.onerror = reject;
        el.src = src;
      });
      cachedQrImage = img;
      return img;
    } catch {
      // 次の候補へフォールバック
    }
  }
  return null;
}

export function drawLabeledQrCard(
  ctx,
  { x, y, boxW, boxH, qrSize, qrPad, label, labelFontSize, drawFn },
) {
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x, y, boxW, boxH);
  ctx.strokeStyle = '#64748b';
  ctx.strokeRect(x, y, boxW, boxH);

  drawFn(x + qrPad, y + qrPad, qrSize);

  ctx.fillStyle = '#0f172a';
  ctx.font = `bold ${labelFontSize}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(label, x + boxW / 2, y + qrPad + qrSize + labelFontSize + 2, boxW - 4);
  ctx.textAlign = 'left';
}

export async function drawReDownloadParamAndQr(
  ctx,
  {
    outW,
    safeMargin,
    fontSize,
    gapBetween,
    qrSize,
    qrPad,
    labelFontSize,
    qrCardW,
    qrCardH,
    rowTopY,
    cursorRightX,
    reDownloadMeta,
  },
) {
  const paramLines = [
    `Generated at ${getJSTTimestamp()}`,
    '【re-download parameters】',
    `lat=${reDownloadMeta.lat}`,
    `lng=${reDownloadMeta.lng}`,
    `S=${reDownloadMeta.S}`,
    `R=${reDownloadMeta.R}`,
    'fmt=pdf',
  ];
  if (Array.isArray(reDownloadMeta.datasets) && reDownloadMeta.datasets.length > 0) {
    paramLines.push(`datasets=${reDownloadMeta.datasets.join(',')}`);
  }
  if (reDownloadMeta.pin === false) {
    paramLines.push('pin=0');
  }

  let pFontSize = Math.max(8, Math.round(fontSize * 0.72));
  ctx.font = `${pFontSize}px monospace`;
  let pMaxW = Math.max(...paramLines.map((l) => ctx.measureText(l).width));
  const maxParamBoxW = Math.round(outW * 0.32);
  if (pMaxW + pFontSize > maxParamBoxW && pFontSize > 7) {
    pFontSize = Math.max(7, Math.floor(pFontSize * ((maxParamBoxW - pFontSize) / pMaxW)));
    ctx.font = `${pFontSize}px monospace`;
    pMaxW = Math.max(...paramLines.map((l) => ctx.measureText(l).width));
  }

  const pPad = Math.max(4, Math.round(pFontSize * 0.5));
  const paramBoxW = pMaxW + pPad * 2;
  const paramBoxX = Math.max(safeMargin, cursorRightX - paramBoxW);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.fillRect(paramBoxX, rowTopY, paramBoxW, qrCardH);
  ctx.strokeStyle = '#64748b';
  ctx.strokeRect(paramBoxX, rowTopY, paramBoxW, qrCardH);

  const pLineStep = (qrCardH - pPad * 1.2) / paramLines.length;
  paramLines.forEach((line, idx) => {
    const isHeading = idx === 1;
    ctx.fillStyle = idx <= 1 ? '#0f172a' : '#1e293b';
    ctx.font = isHeading ? `bold ${pFontSize}px sans-serif` : `${pFontSize}px monospace`;
    const ty = rowTopY + pPad * 0.5 + pFontSize * 0.85 + idx * pLineStep;
    ctx.fillText(line, paramBoxX + pPad, ty, paramBoxW - pPad * 2);
  });

  // 印刷地図上の「同じ地図を再DL」QRコードには qr / print / redownload を付与して動的生成
  const printQrMeta = buildReDownloadMeta({
    lat: reDownloadMeta.lat,
    lng: reDownloadMeta.lng,
    S: reDownloadMeta.S,
    R: reDownloadMeta.R,
    fmt: 'pdf',
    datasets: reDownloadMeta.datasets,
    pin: reDownloadMeta.pin,
    auto: true,
    utmSource: 'qr',
    utmMedium: 'print',
    utmCampaign: 'redownload',
  });

  const reDlMatrix = await generateQrMatrix(printQrMeta.fullUrl);
  if (reDlMatrix) {
    const reDlQrX = Math.max(safeMargin, paramBoxX - gapBetween - qrCardW);
    const quietPad = Math.max(4, Math.round(qrSize * 0.06));
    drawLabeledQrCard(ctx, {
      x: reDlQrX,
      y: rowTopY,
      boxW: qrCardW,
      boxH: qrCardH,
      qrSize,
      qrPad,
      label: '同じ地図を再DL',
      labelFontSize,
      drawFn: (dx, dy, dSize) =>
        drawQrMatrixOnCanvas(ctx, reDlMatrix, dx + quietPad, dy + quietPad, dSize - quietPad * 2),
    });
  }
}
