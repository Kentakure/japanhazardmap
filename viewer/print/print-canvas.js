// public/viewer/print/print-canvas.js

import { preloadPrintSpriteBundle } from './print-legend-icons.js';
import {
  collectVisiblePictogramIdsInFrame,
  collectVisibleLayerIdsInFrame,
  collectVisibleCodeListRanksInFrame,
} from './print-legend-scan.js';
import { drawActiveLayersLegend } from './print-legend-draw.js';
import { preloadPrintQrImage, drawPrintScaleBar, drawQrAndAttribution } from './print-overlays.js';
import { drawCenterPushpinOverlay } from './print-center-pin.js';

export {
  preloadPrintQrImage,
  preloadPrintSpriteBundle,
  collectVisiblePictogramIdsInFrame,
  collectVisibleLayerIdsInFrame,
  collectVisibleCodeListRanksInFrame,
  drawActiveLayersLegend,
};

/**
 * 地図Canvasから赤枠内の領域を指定倍率で切り出し、縮尺・凡例・QRコード・出典を描画する
 */
export async function renderPrintFrameToCanvas({
  mapCanvas,
  frameEl,
  multiplier,
  drawLegend,
  drawCenterPin = true,
  isDemoLocation = false,
  tileLoadWarning = false,
  activeLayers,
  qrImage = null,
  visibleSpriteIds = null,
  visibleLayerIds = null,
  visibleCodeListRanks = null,
  spriteBundle = null,
  metersPerOutputPixel = null,
  reDownloadMeta = null,
}) {
  const mapRect = mapCanvas.getBoundingClientRect();
  const frameRect = frameEl.getBoundingClientRect();

  const scaleX = mapCanvas.width / mapRect.width;
  const scaleY = mapCanvas.height / mapRect.height;

  const sx = Math.max(0, (frameRect.left - mapRect.left) * scaleX);
  const sy = Math.max(0, (frameRect.top - mapRect.top) * scaleY);
  const sw = Math.min(mapCanvas.width - sx, frameRect.width * scaleX);
  const sh = Math.min(mapCanvas.height - sy, frameRect.height * scaleY);

  const outW = Math.max(1, Math.round(sw * multiplier));
  const outH = Math.max(1, Math.round(sh * multiplier));

  const outCanvas = document.createElement('canvas');
  outCanvas.width = outW;
  outCanvas.height = outH;
  const ctx = outCanvas.getContext('2d');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, outW, outH);
  ctx.drawImage(mapCanvas, sx, sy, sw, sh, 0, 0, outW, outH);

  if (drawCenterPin) {
    drawCenterPushpinOverlay(ctx, outW, outH);
  }

  const safeMargin = Math.max(28, Math.round(Math.min(outW, outH) * 0.028));

  const layersForLegend =
    visibleLayerIds instanceof Set
      ? new Map(Array.from(activeLayers.entries()).filter(([id]) => visibleLayerIds.has(id)))
      : activeLayers;

  const legendBounds =
    (drawLegend || tileLoadWarning) &&
    (layersForLegend.size > 0 || drawCenterPin || tileLoadWarning)
      ? drawActiveLayersLegend(ctx, outW, outH, layersForLegend, safeMargin, {
          visibleSpriteIds,
          visibleCodeListRanks,
          spriteBundle,
          drawCenterPin,
          isDemoLocation,
          tileLoadWarning,
        })
      : null;

  drawPrintScaleBar(ctx, outW, outH, safeMargin, metersPerOutputPixel, legendBounds);
  await drawQrAndAttribution(ctx, outW, outH, safeMargin, qrImage, reDownloadMeta);

  return { outCanvas, outW, outH };
}
