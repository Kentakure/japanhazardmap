// public/viewer/adapters/pmtiles-layer-priority.js

import {
  classifyLayerCategory,
  inferCategoryFromMapLayerId,
  resolveLayerZPriority,
} from '../map/layer-z-order.js';

export const PMTILES_LAYER_SUFFIXES = [
  'poly-label',
  'label',
  'symbol',
  'point',
  'line',
  'poly-outline',
  'poly-outline-halo',
  'fill',
];

export function isMsabLayer(layer) {
  return classifyLayerCategory(layer) === 'msab';
}

export function getLayerCategory(layer) {
  return classifyLayerCategory(layer);
}

export function addLayerWithPriority(map, layerDef, category = 'hazard') {
  const targetPriority = resolveLayerZPriority(layerDef.id, category);
  const existingLayers = map.getStyle()?.layers || [];

  let beforeId = undefined;
  for (const existing of existingLayers) {
    if (!existing.id.startsWith('pmtiles-') && !existing.id.startsWith('nearby-radius-circle')) {
      continue;
    }
    const existingCategory = inferCategoryFromMapLayerId(map, existing.id);
    const existingPriority = resolveLayerZPriority(existing.id, existingCategory);
    if (existingPriority > targetPriority) {
      beforeId = existing.id;
      break;
    }
  }

  map.addLayer(layerDef, beforeId);
}

export function buildGeometryFilter(geomType, muniFilterCode, isMsab) {
  const base = ['==', ['geometry-type'], geomType];
  if (!muniFilterCode || isMsab) {
    return base;
  }
  return [
    'all',
    base,
    [
      'any',
      ['==', ['get', 'municipalityCode'], muniFilterCode],
      ['==', ['get', 'JCODE'], muniFilterCode],
      ['==', ['get', 'N03_007'], muniFilterCode],
      ['==', ['get', 'CITY_CODE'], muniFilterCode],
      ['==', ['get', 'code'], muniFilterCode],
      [
        'all',
        ['!', ['has', 'municipalityCode']],
        ['!', ['has', 'JCODE']],
        ['!', ['has', 'N03_007']],
        ['!', ['has', 'CITY_CODE']],
      ],
    ],
  ];
}
