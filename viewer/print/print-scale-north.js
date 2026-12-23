// public/viewer/print/print-scale-north.js

/**
 * 縮尺バーのすぐ上に方角（北矢印・N）を描画する（スマホ縦長対応サイズ）
 */
export function drawNorthArrow(ctx, outW, outH, safeMargin, anchorTopY) {
  const refDim = Math.max(outW, outH);
  const fontSize = Math.max(14, Math.round(refDim * 0.0098));
  const boxSize = Math.max(44, Math.round(fontSize * 3.1));
  const gapBetween = Math.max(8, Math.round(fontSize * 0.6));

  const boxX = safeMargin;
  const boxY = Math.max(safeMargin, anchorTopY - boxSize - gapBetween);

  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.fillRect(boxX, boxY, boxSize, boxSize);
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = Math.max(1.2, Math.round(refDim * 0.0009));
  ctx.strokeRect(boxX, boxY, boxSize, boxSize);

  const cx = boxX + boxSize / 2;
  const labelY = boxY + Math.round(boxSize * 0.31);
  ctx.fillStyle = '#0f172a';
  ctx.font = `bold ${Math.max(12, Math.round(boxSize * 0.28))}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('N', cx, labelY);

  const arrowTopY = boxY + Math.round(boxSize * 0.45);
  const arrowBottomY = boxY + Math.round(boxSize * 0.86);
  const arrowNotchY = boxY + Math.round(boxSize * 0.75);
  const halfW = Math.round(boxSize * 0.17);

  ctx.beginPath();
  ctx.moveTo(cx, arrowTopY);
  ctx.lineTo(cx - halfW, arrowBottomY);
  ctx.lineTo(cx, arrowNotchY);
  ctx.closePath();
  ctx.fillStyle = '#0f172a';
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(cx, arrowTopY);
  ctx.lineTo(cx + halfW, arrowBottomY);
  ctx.lineTo(cx, arrowNotchY);
  ctx.closePath();
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = Math.max(1.2, Math.round(refDim * 0.0008));
  ctx.stroke();

  ctx.restore();
}

/**
 * 出力画像の1ピクセルあたりの地上距離（m/px）からキリの良い縮尺バーとその上の方角を描画する
 */
export function drawPrintScaleBar(ctx, outW, outH, safeMargin, metersPerPixel, legendBounds) {
  if (!Number.isFinite(metersPerPixel) || metersPerPixel <= 0) {
    const fallbackTopY = legendBounds ? legendBounds.topY : outH - safeMargin;
    drawNorthArrow(ctx, outW, outH, safeMargin, fallbackTopY);
    return;
  }

  const refDim = Math.max(outW, outH);
  const targetBarPx = Math.max(100, Math.round(Math.min(outW, outH) * 0.16));
  const rawMeters = metersPerPixel * targetBarPx;

  const niceSteps = [
    10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 2500, 5000, 10000, 20000, 50000,
  ];
  let bestMeters = niceSteps[0];
  for (const step of niceSteps) {
    if (step <= rawMeters * 1.25) {
      bestMeters = step;
    } else {
      break;
    }
  }

  const barWidthPx = Math.round(bestMeters / metersPerPixel);
  const label = bestMeters >= 1000 ? `${bestMeters / 1000} km` : `${bestMeters} m`;

  const fontSize = Math.max(14, Math.round(refDim * 0.0098));
  const padX = Math.round(fontSize * 0.75);
  const padY = Math.round(fontSize * 0.55);
  const tickH = Math.max(7, Math.round(fontSize * 0.55));
  const gapBetween = Math.max(8, Math.round(fontSize * 0.6));

  const boxW = barWidthPx + padX * 2;
  const boxH = padY * 2 + fontSize + Math.round(fontSize * 0.35) + tickH;
  const boxX = safeMargin;
  const boxY = legendBounds
    ? Math.max(safeMargin, legendBounds.topY - boxH - gapBetween)
    : Math.max(safeMargin, outH - boxH - safeMargin);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = Math.max(1.2, Math.round(refDim * 0.0009));
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  ctx.fillStyle = '#0f172a';
  ctx.font = `bold ${fontSize}px sans-serif`;
  const textY = boxY + padY + fontSize;
  ctx.fillText('0', boxX + padX, textY);
  const labelW = ctx.measureText(label).width;
  ctx.fillText(label, boxX + padX + barWidthPx - labelW, textY);

  const barX = boxX + padX;
  const barBottomY = boxY + boxH - padY;
  const barTopY = barBottomY - tickH;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = Math.max(2, Math.round(refDim * 0.0012));
  ctx.beginPath();
  ctx.moveTo(barX, barTopY);
  ctx.lineTo(barX, barBottomY);
  ctx.lineTo(barX + barWidthPx, barBottomY);
  ctx.lineTo(barX + barWidthPx, barTopY);
  ctx.stroke();

  drawNorthArrow(ctx, outW, outH, safeMargin, boxY);
}
