// public/viewer/print/print-legend-draw.js

import { resolveHazardStyle, resolveHazardJapaneseName } from '../map/hazard-styles.js';
import { resolveCodeListStyleSpec } from '../adapters/ksj-codelist-styles.js';
import { resolvePictogramSpriteSpec } from '../adapters/pictogram-sprite-expressions.js';
import { SPRITE_LEGEND_LABELS } from './print-legend-icons.js';
import { drawRoundPushpinU1F4CD } from './print-center-pin.js';

function collectLegendEntries(
  ctx,
  activeLayers,
  visibleSpriteIds,
  visibleCodeListRanks,
  swatchSize,
  gap,
  initialMaxW,
  drawCenterPin = true,
) {
  let maxTextW = initialMaxW;
  const uniqueEntriesMap = new Map();
  const activeCodeListPalettes = new Map();
  let hasAnyPictogramLayer = false;

  for (const layer of activeLayers.values()) {
    if (resolvePictogramSpriteSpec(layer)) {
      hasAnyPictogramLayer = true;
      continue;
    }

    const spec = resolveCodeListStyleSpec(layer);
    if (spec) {
      const primary = spec.entries[0];
      if (primary && !activeCodeListPalettes.has(primary.palette.groupKey)) {
        activeCodeListPalettes.set(primary.palette.groupKey, primary.palette.legendItems);
      }
      continue;
    }

    const preset = resolveHazardStyle(layer);
    const label = resolveHazardJapaneseName(layer);
    const dedupKey = `${label}__${preset.fillColor}__${preset.lineColor}`;
    if (!uniqueEntriesMap.has(dedupKey)) {
      const textW = swatchSize + gap + ctx.measureText(label).width;
      if (textW > maxTextW) maxTextW = textW;
      uniqueEntriesMap.set(dedupKey, {
        kind: 'swatch',
        label,
        fillColor: preset.fillColor,
        lineColor: preset.lineColor,
      });
    }
  }

  const entries = [];

  if (drawCenterPin) {
    const pinLabel = '中心地点（指定座標）';
    const textW = swatchSize + gap + ctx.measureText(pinLabel).width;
    if (textW > maxTextW) maxTextW = textW;
    entries.push({ kind: 'centerPin', label: pinLabel });
  }

  // 1. 最上部: 指定緊急避難場所・指定避難所・自然災害伝承碑などのピクトグラム
  if (hasAnyPictogramLayer && visibleSpriteIds && visibleSpriteIds.size > 0) {
    for (const spriteId of visibleSpriteIds) {
      const label = SPRITE_LEGEND_LABELS[spriteId];
      if (!label) continue;
      const textW = swatchSize + gap + ctx.measureText(label).width;
      if (textW > maxTextW) maxTextW = textW;
      entries.push({ kind: 'sprite', spriteId, label });
    }
  }

  // 2. 中段: 緊急輸送道路・個別ハザードポリゴン等
  for (const entry of uniqueEntriesMap.values()) {
    entries.push(entry);
  }

  // 3. 下段: 浸水深ランク（6段階）・土砂災害警戒区域カラーランク
  for (const [groupKey, legendItems] of activeCodeListPalettes.entries()) {
    const visibleRanks =
      visibleCodeListRanks instanceof Map ? visibleCodeListRanks.get(groupKey) : null;

    for (const item of legendItems) {
      if (visibleRanks instanceof Set && !visibleRanks.has(item.rank)) {
        continue;
      }
      const textW = swatchSize + gap + ctx.measureText(item.label).width;
      if (textW > maxTextW) maxTextW = textW;
      entries.push({
        kind: 'swatch',
        label: item.label,
        fillColor: item.color,
        lineColor: item.lineColor || '#64748b',
      });
    }
  }

  return { entries, maxTextW };
}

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
