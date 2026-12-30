// public/viewer/print/print-legend-draw.js

import { drawRoundPushpinU1F4CD } from './print-center-pin.js';
import { collectLegendEntries } from './print-legend-entries.js';

/**
 * 出力Canvasの左下に重ね合わせ済みレイヤーの凡例ボックスを描画する（スマホ縦長対応サイズ）
 */
export function drawActiveLayersLegend(
  ctx,
  outW,
  outH,
  activeLayers,
  safeMargin,
  {
    visibleSpriteIds = null,
    visibleCodeListRanks = null,
    spriteBundle = null,
    drawCenterPin = true,
  } = {},
) {
  if (!drawCenterPin && (!activeLayers || activeLayers.size === 0)) return null;

  const refDim = Math.max(outW, outH);
  const fontSize = Math.max(15, Math.round(refDim * 0.0105));
  const lineHeight = Math.round(fontSize * 1.55);
  const pad = Math.round(fontSize * 0.65);
  const swatchSize = Math.round(fontSize * 1.15);
  const gap = Math.round(fontSize * 0.55);

  ctx.font = `bold ${fontSize}px sans-serif`;
  const headerText = '【表示レイヤー凡例】';
  const headerW = ctx.measureText(headerText).width;

  ctx.font = `${fontSize}px sans-serif`;
  const { entries, maxTextW } = collectLegendEntries(
    ctx,
    activeLayers,
    visibleSpriteIds,
    visibleCodeListRanks,
    swatchSize,
    gap,
    headerW,
    drawCenterPin,
  );

  if (entries.length === 0) return null;

  const scaleReserveH = Math.round(fontSize * 6.8);
  const maxAllowedH = Math.max(lineHeight * 3, outH - safeMargin * 2 - scaleReserveH);
  const maxRowsPerCol = Math.max(1, Math.floor((maxAllowedH - pad * 2) / lineHeight) - 1);

  const numCols = Math.max(1, Math.ceil(entries.length / maxRowsPerCol));
  const rowsInFirstCol = Math.min(entries.length, maxRowsPerCol);

  const maxAllowedTotalW = Math.round(outW * 0.72);
  const colGap = Math.round(fontSize * 1.0);
  const rawColW = maxTextW;
  const colW = Math.min(
    rawColW,
    Math.max(96, Math.floor((maxAllowedTotalW - pad * 2 - colGap * (numCols - 1)) / numCols)),
  );

  const boxW = pad * 2 + colW * numCols + colGap * (numCols - 1);
  const boxH = pad * 2 + lineHeight * (rowsInFirstCol + 1);
  const boxX = safeMargin;
  const boxY = Math.max(safeMargin + scaleReserveH, outH - boxH - safeMargin);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = Math.max(1.2, Math.round(refDim * 0.0009));
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  ctx.fillStyle = '#0f172a';
  ctx.font = `bold ${fontSize}px sans-serif`;
  ctx.fillText(headerText, boxX + pad, boxY + pad + fontSize);

  ctx.font = `${fontSize}px sans-serif`;
  entries.forEach((entry, idx) => {
    const colIdx = Math.floor(idx / maxRowsPerCol);
    const rowIdx = idx % maxRowsPerCol;

    const itemX = boxX + pad + colIdx * (colW + colGap);
    const rowY = boxY + pad + lineHeight * (rowIdx + 1);
    const iconY = rowY + Math.round((fontSize - swatchSize) * 0.35);

    if (entry.kind === 'centerPin') {
      drawRoundPushpinU1F4CD(
        ctx,
        itemX + swatchSize * 0.52,
        iconY + swatchSize * 0.94,
        swatchSize * 0.95,
      );
    } else if (entry.kind === 'sprite' && spriteBundle?.manifest?.[entry.spriteId]) {
      const rect = spriteBundle.manifest[entry.spriteId];
      ctx.drawImage(
        spriteBundle.image,
        rect.x,
        rect.y,
        rect.width,
        rect.height,
        itemX,
        iconY,
        swatchSize,
        swatchSize,
      );
    } else {
      ctx.fillStyle = entry.fillColor || '#6366f1';
      ctx.fillRect(itemX, iconY, swatchSize, swatchSize);
      ctx.strokeStyle = entry.lineColor || '#4338ca';
      ctx.strokeRect(itemX, iconY, swatchSize, swatchSize);
    }

    ctx.fillStyle = '#1e293b';
    ctx.fillText(entry.label, itemX + swatchSize + gap, rowY + fontSize, colW - swatchSize - gap);
  });

  return { topY: boxY, width: boxW };
}
