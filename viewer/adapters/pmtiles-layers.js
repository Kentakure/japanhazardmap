// public/viewer/adapters/pmtiles-layers.js

import { resolveHazardStyle } from '../map/hazard-styles.js';
import {
  PMTILES_LAYER_SUFFIXES,
  isMsabLayer,
  getLayerCategory,
  addLayerWithPriority,
  buildGeometryFilter,
} from './pmtiles-layer-priority.js';
import { resolveDataDrivenFillPaint } from './ksj-codelist-styles.js';
import { resolvePictogramSpriteSpec } from './pictogram-sprite-expressions.js';
import { addPmtilesPointAndLabelLayers } from './pmtiles-point-label-layers.js';
import { resolveJshisFaultPaint } from './jshis-fault-styles.js';

export { PMTILES_LAYER_SUFFIXES, isMsabLayer, buildGeometryFilter };

export function addPmtilesMapLayers({ map, sourceId, sourceLayer, layer, muniFilterCode }) {
  const category = getLayerCategory(layer);
  const isMsab = category === 'msab';
  const isEvacAgg = category === 'evacuation_agg';
  const stylePreset = resolveHazardStyle(layer);
  const filterFor = (geom) => buildGeometryFilter(geom, muniFilterCode, isMsab);
  const spriteSpec = !isMsab ? resolvePictogramSpriteSpec(layer) : null;

  const faultPaint = !isMsab ? resolveJshisFaultPaint(layer) : null;
  const { fillColor, fillOpacity, polyLineColor } =
    faultPaint ?? resolveDataDrivenFillPaint(layer, stylePreset);

  const linePaintColor = faultPaint?.lineColor ?? stylePreset.lineColor;
  const linePaintWidth = faultPaint?.lineWidth ?? stylePreset.lineWidth;

  // _agg系は浸水深の視認性を妨げないよう非常に薄い透過率に抑える
  const effectiveFillOpacity = isEvacAgg ? Math.min(0.06, fillOpacity) : fillOpacity;

  addLayerWithPriority(
    map,
    {
      id: `${sourceId}-fill`,
      source: sourceId,
      'source-layer': sourceLayer,
      type: 'fill',
      filter: filterFor('Polygon'),
      paint: { 'fill-color': fillColor, 'fill-opacity': effectiveFillOpacity },
    },
    category,
  );

  if (isMsab) {
    addLayerWithPriority(
      map,
      {
        id: `${sourceId}-poly-outline`,
        source: sourceId,
        'source-layer': sourceLayer,
        type: 'line',
        filter: filterFor('Polygon'),
        paint: {
          'line-color': stylePreset.lineColor || '#047857',
          'line-width': ['interpolate', ['linear'], ['zoom'], 9, 1.2, 13, 2.0, 16, 2.8],
          'line-opacity': 0.9,
        },
      },
      category,
    );
  } else if (isEvacAgg) {
    // 避難所集計ポリゴンは破線（点線）にして MSAB-PD の実線境界と区別する
    addLayerWithPriority(
      map,
      {
        id: `${sourceId}-poly-outline`,
        source: sourceId,
        'source-layer': sourceLayer,
        type: 'line',
        filter: filterFor('Polygon'),
        paint: {
          'line-color': stylePreset.lineColor || '#16a34a',
          'line-width': ['interpolate', ['linear'], ['zoom'], 9, 0.9, 13, 1.3, 16, 1.8],
          'line-opacity': 0.65,
          'line-dasharray': new Array(4, 2),
        },
      },
      category,
    );
  } else if (category === 'event_highlight') {
    addLayerWithPriority(
      map,
      {
        id: `${sourceId}-poly-outline-halo`,
        source: sourceId,
        'source-layer': sourceLayer,
        type: 'line',
        filter: filterFor('Polygon'),
        paint: {
          'line-color': '#ffffff',
          'line-width': ['interpolate', ['linear'], ['zoom'], 9, 3.2, 13, 4.6, 16, 6.0],
          'line-opacity': 0.92,
        },
      },
      category,
    );
    addLayerWithPriority(
      map,
      {
        id: `${sourceId}-poly-outline`,
        source: sourceId,
        'source-layer': sourceLayer,
        type: 'line',
        filter: filterFor('Polygon'),
        paint: {
          'line-color': stylePreset.lineColor || '#a21caf',
          'line-width': ['interpolate', ['linear'], ['zoom'], 9, 1.8, 13, 2.6, 16, 3.4],
          'line-opacity': 0.95,
        },
      },
      category,
    );
  } else {
    // 各種被害想定区域および震源断層面ポリゴンの外枠を描画
    addLayerWithPriority(
      map,
      {
        id: `${sourceId}-poly-outline`,
        source: sourceId,
        'source-layer': sourceLayer,
        type: 'line',
        filter: filterFor('Polygon'),
        paint: {
          'line-color': polyLineColor || stylePreset.lineColor || '#0369a1',
          'line-width': ['interpolate', ['linear'], ['zoom'], 9, 1.1, 13, 1.55, 16, 2.1],
          'line-opacity': 0.9,
          ...(faultPaint?.lineDasharray ? { 'line-dasharray': faultPaint.lineDasharray } : {}),
        },
      },
      category,
    );
  }

  addLayerWithPriority(
    map,
    {
      id: `${sourceId}-line`,
      source: sourceId,
      'source-layer': sourceLayer,
      type: 'line',
      filter: filterFor('LineString'),
      paint: {
        'line-color': linePaintColor,
        'line-width': linePaintWidth,
        ...(faultPaint?.lineDasharray ? { 'line-dasharray': faultPaint.lineDasharray } : {}),
      },
    },
    category,
  );

  addPmtilesPointAndLabelLayers({
    map,
    sourceId,
    sourceLayer,
    stylePreset,
    filterFor,
    category,
    spriteSpec,
  });
}
