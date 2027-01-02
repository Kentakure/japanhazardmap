// public/viewer/print/print-legend-box.js

import { drawRoundPushpinU1F4CD } from './print-center-pin.js';

export function wrapCanvasTextLines(ctx, text, maxWidth) {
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

function drawEntryIcon(ctx, entry, itemX, iconY, swatchSize, spriteBundle) {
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
  } else if (entry.kind === 'line') {
    ctx.save();
    ctx.strokeStyle = entry.lineColor || '#dc2626';
    ctx.lineWidth = Math.max(2.5, Math.round(swatchSize * 0.24));
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(itemX + 1, iconY + swatchSize * 0.5);
    ctx.lineTo(itemX + swatchSize - 1, iconY + swatchSize * 0.5);
    ctx.stroke();
    ctx.restore();
  } else if (entry.kind === 'dashedSwatch') {
    ctx.save();
    ctx.globalAlpha = Number.isFinite(entry.fillOpacity) ? Math.max(0.25, entry.fillOpacity) : 0.3;
    ctx.fillStyle = entry.fillColor || '#fca5a5';
    ctx.fillRect(itemX, iconY, swatchSize, swatchSize);
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = entry.lineColor || '#b91c1c';
    ctx.lineWidth = Math.max(1.2, Math.round(swatchSize * 0.12));
    ctx.setLineDash([
      Math.max(2, Math.round(swatchSize * 0.24)),
      Math.max(1.5, Math.round(swatchSize * 0.16)),
    ]);
    ctx.strokeRect(itemX, iconY, swatchSize, swatchSize);
    ctx.restore();
  } else {
    ctx.fillStyle = entry.fillColor || '#6366f1';
    ctx.fillRect(itemX, iconY, swatchSize, swatchSize);
    ctx.strokeStyle = entry.lineColor || '#4338ca';
    ctx.strokeRect(itemX, iconY, swatchSize, swatchSize);
  }
}

export function renderLegendBoxOnCanvas(ctx, opts) {
  const {
    refDim,
    boxX,
    boxY,
    boxW,
    boxH,
    pad,
    fontSize,
    lineHeight,
    swatchSize,
    gap,
    colW,
    colGap,
    maxRowsPerCol,
    rowsInFirstCol,
    innerContentW,
    headerText,
    entries,
    spriteBundle,
    isDemoLocation,
    tileLoadWarning,
    disclaimerLines,
    disclaimerFontSize,
    disclaimerLineHeight,
    disclaimerTopGap,
  } = opts;

  ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = tileLoadWarning ? '#dc2626' : isDemoLocation ? '#d97706' : '#64748b';
  ctx.lineWidth = Math.max(tileLoadWarning ? 2 : 1, Math.round(refDim * 0.0007));
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  ctx.fillStyle = tileLoadWarning ? '#dc2626' : isDemoLocation ? '#b45309' : '#0f172a';
  ctx.font = `bold ${fontSize}px sans-serif`;
  ctx.fillText(headerText, boxX + pad, boxY + pad + fontSize, innerContentW);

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
    drawEntryIcon(ctx, entry, itemX, iconY, swatchSize, spriteBundle);

    ctx.fillStyle = entry.kind === 'centerPin' && isDemoLocation ? '#b45309' : '#1e293b';
    ctx.fillText(entry.label, itemX + swatchSize + gap, rowY + fontSize, colW - swatchSize - gap);
  });

  const disclaimerStartY = boxY + pad + lineHeight * (rowsInFirstCol + 1) + disclaimerTopGap;
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = Math.max(0.8, Math.round(refDim * 0.0005));
  ctx.beginPath();
  ctx.moveTo(boxX + pad, disclaimerStartY - Math.round(disclaimerTopGap * 0.45));
  ctx.lineTo(boxX + boxW - pad, disclaimerStartY - Math.round(disclaimerTopGap * 0.45));
  ctx.stroke();

  ctx.fillStyle = '#334155';
  ctx.font = `${disclaimerFontSize}px sans-serif`;
  disclaimerLines.forEach((line, i) => {
    const ty = disclaimerStartY + disclaimerFontSize + i * disclaimerLineHeight;
    ctx.fillText(line, boxX + pad, ty, innerContentW);
  });
}
