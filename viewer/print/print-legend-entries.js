// public/viewer/print/print-legend-entries.js

import { resolveHazardStyle, resolveHazardJapaneseName } from '../map/hazard-styles.js';
import { resolveCodeListStyleSpec } from '../adapters/ksj-codelist-styles.js';
import { resolvePictogramSpriteSpec } from '../adapters/pictogram-sprite-expressions.js';
import { resolveJshisFaultPaint, JSHIS_FAULT_PALETTES } from '../adapters/jshis-fault-styles.js';
import { SPRITE_LEGEND_LABELS } from './print-legend-icons.js';
import { formatSourceTagsSuffix } from './print-legend-source.js';

export function collectLegendEntries(
  ctx,
  activeLayers,
  visibleSpriteIds,
  visibleCodeListRanks,
  swatchSize,
  gap,
  initialMaxW,
  drawCenterPin = true,
  isDemoLocation = false,
) {
  let maxTextW = initialMaxW;
  const uniqueEntriesMap = new Map();
  const activeCodeListPalettes = new Map();
  const pictogramLayers = [];
  const faultTraceLayers = [];
  const faultPlaneLayers = [];

  for (const layer of activeLayers.values()) {
    if (resolvePictogramSpriteSpec(layer)) {
      pictogramLayers.push(layer);
      continue;
    }

    const faultPaint = resolveJshisFaultPaint(layer);
    if (faultPaint) {
      if (faultPaint.subType === 'AF01') {
        faultTraceLayers.push(layer);
      } else if (faultPaint.subType === 'AF02') {
        faultPlaneLayers.push(layer);
      }
      continue;
    }

    const spec = resolveCodeListStyleSpec(layer);
    if (spec) {
      const primary = spec.entries[0];
      if (primary) {
        const gKey = primary.palette.groupKey;
        if (!activeCodeListPalettes.has(gKey)) {
          activeCodeListPalettes.set(gKey, {
            legendItems: primary.palette.legendItems,
            layers: [],
          });
        }
        activeCodeListPalettes.get(gKey).layers.push(layer);
      }
      continue;
    }

    const preset = resolveHazardStyle(layer);
    const baseName = resolveHazardJapaneseName(layer);
    const sourceSuffix = formatSourceTagsSuffix([layer]);
    const label = `${baseName}${sourceSuffix}`;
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
    const pinLabel = isDemoLocation
      ? '中心地点（デモ地点・柏原市安堂駅周辺）'
      : '中心地点（指定座標）';
    const textW = swatchSize + gap + ctx.measureText(pinLabel).width;
    if (textW > maxTextW) maxTextW = textW;
    entries.push({ kind: 'centerPin', label: pinLabel });
  }

  if (pictogramLayers.length > 0 && visibleSpriteIds && visibleSpriteIds.size > 0) {
    const pictoSourceSuffix = formatSourceTagsSuffix(pictogramLayers);
    let addedPictoCount = 0;
    for (const spriteId of visibleSpriteIds) {
      const baseLabel = SPRITE_LEGEND_LABELS[spriteId];
      if (!baseLabel) continue;
      const label =
        addedPictoCount === 0 && pictoSourceSuffix ? `${baseLabel}${pictoSourceSuffix}` : baseLabel;
      const textW = swatchSize + gap + ctx.measureText(label).width;
      if (textW > maxTextW) maxTextW = textW;
      entries.push({ kind: 'sprite', spriteId, label });
      addedPictoCount++;
    }
  }

  // 活断層トレース線（AF01）
  if (faultTraceLayers.length > 0) {
    const sourceSuffix = formatSourceTagsSuffix(faultTraceLayers);
    const groupHeaderLabel = `▼ 活断層トレース線${sourceSuffix}`;
    const headerTextW = ctx.measureText(groupHeaderLabel).width;
    if (headerTextW > maxTextW) maxTextW = headerTextW;
    entries.push({ kind: 'groupHeader', label: groupHeaderLabel });

    for (const item of JSHIS_FAULT_PALETTES.faultTrace.legendItems) {
      const textW = swatchSize + gap + ctx.measureText(item.label).width;
      if (textW > maxTextW) maxTextW = textW;
      entries.push({
        kind: 'line',
        label: item.label,
        lineColor: item.color,
      });
    }
  }

  // 震源断層面ポリゴン（AF02）
  if (faultPlaneLayers.length > 0) {
    const p = JSHIS_FAULT_PALETTES.faultPlane;
    const sourceSuffix = formatSourceTagsSuffix(faultPlaneLayers);
    for (const item of p.legendItems) {
      const label = `${item.label}${sourceSuffix}`;
      const textW = swatchSize + gap + ctx.measureText(label).width;
      if (textW > maxTextW) maxTextW = textW;
      entries.push({
        kind: 'dashedSwatch',
        label,
        fillColor: item.color,
        fillOpacity: p.fillOpacity,
        lineColor: item.lineColor || p.polyLineColor,
      });
    }
  }

  for (const entry of uniqueEntriesMap.values()) {
    entries.push(entry);
  }

  for (const [groupKey, { legendItems, layers }] of activeCodeListPalettes.entries()) {
    const visibleRanks =
      visibleCodeListRanks instanceof Map ? visibleCodeListRanks.get(groupKey) : null;

    const visibleItems = legendItems.filter(
      (item) => !(visibleRanks instanceof Set && !visibleRanks.has(item.rank)),
    );
    if (visibleItems.length === 0) continue;

    // パレット群の対象レイヤー名と出典・年度を見出し行として1行追加
    const uniqueNames = [
      ...new Set(layers.map((l) => resolveHazardJapaneseName(l)).filter(Boolean)),
    ];
    const sourceSuffix = formatSourceTagsSuffix(layers);
    const groupHeaderLabel = `▼ ${uniqueNames.join('・')}${sourceSuffix}`;
    const headerTextW = ctx.measureText(groupHeaderLabel).width;
    if (headerTextW > maxTextW) maxTextW = headerTextW;
    entries.push({
      kind: 'groupHeader',
      label: groupHeaderLabel,
    });

    for (const item of visibleItems) {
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
