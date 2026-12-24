// public/viewer/print/print-overlays.js

import { drawNorthArrow, drawPrintScaleBar } from './print-scale-north.js';
import {
  preloadPrintQrImage,
  getCachedPrintQrImage,
  drawLabeledQrCard,
  drawReDownloadParamAndQr,
} from './print-qr-cards.js';

export { drawNorthArrow, drawPrintScaleBar, preloadPrintQrImage };

const ATTRIBUTION_LINES = [
  'Sources: Map tiles by GSI; Data by MLIT, GSI, e-Stat, and Geolonia',
  '(processed by Japan Hazard Map / Developed by Kentakure)',
  'QR Code is a registered trademark of DENSO WAVE INC. Aichi, Japan.',
];

/**
 * 右下に「出典クレジット」とその上段に「[再DL用QR] [パラメータ枠] [トップ用QR]」を描画する
 */
export async function drawQrAndAttribution(
  ctx,
  outW,
  outH,
  safeMargin,
  qrImage = getCachedPrintQrImage(),
  reDownloadMeta = null,
) {
  const refDim = Math.max(outW, outH);
  let fontSize = Math.max(12, Math.round(refDim * 0.009));

  ctx.font = `${fontSize}px sans-serif`;
  let maxTextW = Math.max(...ATTRIBUTION_LINES.map((line) => ctx.measureText(line).width));
  const maxAllowedBoxW = Math.round(outW * 0.62);
  if (maxTextW + fontSize * 1.4 > maxAllowedBoxW && fontSize > 11) {
    fontSize = Math.max(11, Math.floor(fontSize * ((maxAllowedBoxW - fontSize * 1.2) / maxTextW)));
    ctx.font = `${fontSize}px sans-serif`;
    maxTextW = Math.max(...ATTRIBUTION_LINES.map((line) => ctx.measureText(line).width));
  }

  const lineHeight = Math.round(fontSize * 1.38);
  const pad = Math.round(fontSize * 0.65);

  const creditBoxW = maxTextW + pad * 2;
  const creditBoxH = lineHeight * ATTRIBUTION_LINES.length + pad * 1.6;
  const creditBoxX = Math.max(safeMargin, outW - creditBoxW - safeMargin);
  const creditBoxY = Math.max(safeMargin, outH - creditBoxH - safeMargin);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.fillRect(creditBoxX, creditBoxY, creditBoxW, creditBoxH);
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = Math.max(1.2, Math.round(refDim * 0.0009));
  ctx.strokeRect(creditBoxX, creditBoxY, creditBoxW, creditBoxH);

  ctx.fillStyle = '#0f172a';
  ATTRIBUTION_LINES.forEach((line, i) => {
    const textY = creditBoxY + pad * 0.7 + fontSize + i * lineHeight;
    ctx.fillText(line, creditBoxX + pad, textY);
  });

  const gapBetween = Math.max(8, Math.round(fontSize * 0.6));
  const qrSize = Math.max(72, Math.round(refDim * 0.064));
  const qrPad = Math.max(5, Math.round(qrSize * 0.08));
  const labelFontSize = Math.max(9, Math.round(fontSize * 0.78));
  const qrCardW = qrSize + qrPad * 2;
  const qrCardH = qrSize + qrPad * 2 + labelFontSize + 4;
  const rowBottomY = creditBoxY - gapBetween;
  const rowTopY = Math.max(safeMargin, rowBottomY - qrCardH);

  let cursorRightX = outW - safeMargin;

  // 1. 右端: トップページ用QRコード（既存画像）
  if (qrImage) {
    const topQrX = cursorRightX - qrCardW;
    drawLabeledQrCard(ctx, {
      x: topQrX,
      y: rowTopY,
      boxW: qrCardW,
      boxH: qrCardH,
      qrSize,
      qrPad,
      label: 'トップページ',
      labelFontSize,
      drawFn: (dx, dy, dSize) => ctx.drawImage(qrImage, dx, dy, dSize, dSize),
    });
    cursorRightX = topQrX - gapBetween;
  }

  // 2. 中央: パラメータ表記枠 ＋ 3. 左端: 再DL用QRコード
  if (reDownloadMeta?.fullUrl) {
    await drawReDownloadParamAndQr(ctx, {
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
    });
  }
}
