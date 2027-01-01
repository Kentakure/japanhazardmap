// public/viewer/print/print-legend-draw.js

import { drawRoundPushpinU1F4CD } from './print-center-pin.js';
import { collectLegendEntries } from './print-legend-entries.js';

const LEGEND_DISCLAIMER_TEXT =
  '※公開時点の情報です。地震の揺れ・液状化等は対象外です。未整備地域があるため白抜き＝安全とは限りません。各自治体の公式ハザードマップもご確認ください。';

function wrapCanvasTextLines(ctx, text, maxWidth) {
  const chars = Array.from(text);
  const lines = [];
  let current = '';
  for (const ch of chars) {
    const next = current + ch;
    if (current && ctx.measureText(next).width > maxWidth) {
      lines.push(current);
      current = ch;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * 出力Canvasの左下に重ね合わせ済みレイヤーの凡例ボックスを描画する（地図の視認性を妨げないコンパクト設計）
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
    isDemoLocation = false,
  } = {},
) {
  if (!drawCenterPin && (!activeLayers || activeLayers.size === 0)) return null;

  const refDim = Math.max(outW, outH);
  const fontSize = Math.max(11, Math.round(refDim * 0.0074));
  const lineHeight = Math.round(fontSize * 1.36);
  const pad = Math.round(fontSize * 0.55);
  const swatchSize = Math.round(fontSize * 1.05);
  const gap = Math.round(fontSize * 0.45);

  ctx.font = `bold ${fontSize}px sans-serif`;
  const headerText = isDemoLocation
    ? '【凡例・データ出典（※デモ地点表示中）】'
    : '【凡例・データ出典】';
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
    isDemoLocation,
  );

  if (entries.length === 0) return null;

  const disclaimerFontSize = Math.max(9, Math.round(fontSize * 0.78));
  const disclaimerLineHeight = Math.round(disclaimerFontSize * 1.3);
  const disclaimerTopGap = Math.round(fontSize * 0.35);

  const scaleReserveH = Math.round(fontSize * 6.5);
  const maxAllowedH = Math.max(lineHeight * 4, outH - safeMargin * 2 - scaleReserveH);
  const reservedDisclaimerH = disclaimerTopGap + disclaimerLineHeight * 3;
  const maxRowsPerCol = Math.max(
    1,
    Math.floor((maxAllowedH - pad * 2 - reservedDisclaimerH) / lineHeight) - 1,
  );

  const numCols = Math.max(1, Math.ceil(entries.length / maxRowsPerCol));
  const rowsInFirstCol = Math.min(entries.length, maxRowsPerCol);

  const maxAllowedTotalW = Math.round(outW * 0.46);
  const colGap = Math.round(fontSize * 0.85);
  const rawColW = maxTextW;
  const colW = Math.min(
    rawColW,
    Math.max(100, Math.floor((maxAllowedTotalW - pad * 2 - colGap * (numCols - 1)) / numCols)),
  );

  const innerContentW = colW * numCols + colGap * (numCols - 1);
  ctx.font = `${disclaimerFontSize}px sans-serif`;
  const disclaimerLines = wrapCanvasTextLines(
    ctx,
    LEGEND_DISCLAIMER_TEXT,
    Math.max(180, innerContentW),
  );
  const actualDisclaimerH = disclaimerTopGap + disclaimerLines.length * disclaimerLineHeight;

  const boxW = pad * 2 + innerContentW;
  const boxH = pad * 2 + lineHeight * (rowsInFirstCol + 1) + actualDisclaimerH;
  const boxX = safeMargin;
  const boxY = Math.max(safeMargin + scaleReserveH, outH - boxH - safeMargin);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = isDemoLocation ? '#d97706' : '#64748b';
  ctx.lineWidth = Math.max(1, Math.round(refDim * 0.0007));
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  ctx.fillStyle = isDemoLocation ? '#b45309' : '#0f172a';
  ctx.font = `bold ${fontSize}px sans-serif`;
  ctx.fillText(headerText, boxX + pad, boxY + pad + fontSize);

  entries.forEach((entry, idx) => {
    const colIdx = Math.floor(idx / maxRowsPerCol);
    const rowIdx = idx % maxRowsPerCol;

    const itemX = boxX + pad + colIdx * (colW + colGap);
    const rowY = boxY + pad + lineHeight * (rowIdx + 1);
    const iconY = rowY + Math.round((fontSize - swatchSize) * 0.35);

    if (entry.kind === 'groupHeader') {
      ctx.fillStyle = '#0f172a';
      ctx.font = `bold ${Math.max(10, Math.round(fontSize * 0.94))}px sans-serif`;
      ctx.fillText(entry.label, itemX, rowY + fontSize, colW);
      return;
    }

    ctx.font = `${fontSize}px sans-serif`;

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

    ctx.fillStyle = entry.kind === 'centerPin' && isDemoLocation ? '#b45309' : '#1e293b';
    ctx.fillText(entry.label, itemX + swatchSize + gap, rowY + fontSize, colW - swatchSize - gap);
  });

  // 凡例ボックス最下部に免責事項を描画
  const disclaimerStartY = boxY + pad + lineHeight * (rowsInFirstCol + 1) + disclaimerTopGap;
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = Math.max(0.8, Math.round(refDim * 0.0005));
  ctx.beginPath();
  ctx.moveTo(boxX + pad, disclaimerStartY - Math.round(disclaimerTopGap * 0.45));
  ctx.lineTo(boxX + boxW - pad, disclaimerStartY - Math.round(disclaimerTopGap * 0.45));
  ctx.stroke();

  ctx.fillStyle = '#475569';
  ctx.font = `${disclaimerFontSize}px sans-serif`;
  disclaimerLines.forEach((line, i) => {
    const ty = disclaimerStartY + disclaimerFontSize + i * disclaimerLineHeight;
    ctx.fillText(line, boxX + pad, ty, innerContentW);
  });

  return { topY: boxY, width: boxW };
}
