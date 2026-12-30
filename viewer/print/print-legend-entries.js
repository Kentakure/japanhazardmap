// public/viewer/print/print-legend-entries.js

import { resolveHazardStyle, resolveHazardJapaneseName } from '../map/hazard-styles.js';
import { resolveCodeListStyleSpec } from '../adapters/ksj-codelist-styles.js';
import { resolvePictogramSpriteSpec } from '../adapters/pictogram-sprite-expressions.js';
import { SPRITE_LEGEND_LABELS } from './print-legend-icons.js';

export function collectLegendEntries(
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

  if (hasAnyPictogramLayer && visibleSpriteIds && visibleSpriteIds.size > 0) {
    for (const spriteId of visibleSpriteIds) {
      const label = SPRITE_LEGEND_LABELS[spriteId];
      if (!label) continue;
      const textW = swatchSize + gap + ctx.measureText(label).width;
      if (textW > maxTextW) maxTextW = textW;
      entries.push({ kind: 'sprite', spriteId, label });
    }
  }

  for (const entry of uniqueEntriesMap.values()) {
    entries.push(entry);
  }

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
