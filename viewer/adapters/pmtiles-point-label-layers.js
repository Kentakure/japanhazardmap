// public/viewer/adapters/pmtiles-point-label-layers.js

import { addLayerWithPriority } from './pmtiles-layer-priority.js';
import { FACILITY_NAME_EXPRESSION, MSAB_NAME_EXPRESSION } from './pmtiles-fields-codes.js';

export function addPmtilesPointAndLabelLayers({
  map,
  sourceId,
  sourceLayer,
  stylePreset,
  filterFor,
  category,
  spriteSpec,
}) {
  const isMsab = category === 'msab';
  const isEventHighlight = category === 'event_highlight';

  if (spriteSpec) {
    addLayerWithPriority(
      map,
      {
        id: `${sourceId}-symbol`,
        source: sourceId,
        'source-layer': sourceLayer,
        type: 'symbol',
        filter: filterFor('Point'),
        layout: {
          'icon-image': spriteSpec.iconImage,
          'icon-size': [
            'interpolate',
            ['linear'],
            ['zoom'],
            9,
            Number((spriteSpec.baseSize1x * 0.72).toFixed(3)),
            13,
            spriteSpec.baseSize1x,
            16,
            Number((spriteSpec.baseSize1x * 1.45).toFixed(3)),
          ],
          'icon-anchor': 'center',
          'icon-allow-overlap': true,
          'icon-ignore-placement': false,
        },
      },
      category,
    );
  } else {
    addLayerWithPriority(
      map,
      {
        id: `${sourceId}-point`,
        source: sourceId,
        'source-layer': sourceLayer,
        type: 'circle',
        filter: filterFor('Point'),
        paint: {
          'circle-color': stylePreset.circleColor,
          'circle-radius': isEventHighlight
            ? ['interpolate', ['linear'], ['zoom'], 9, 6, 13, 8.5, 16, 11]
            : ['interpolate', ['linear'], ['zoom'], 10, 4, 15, 6.5],
          'circle-stroke-color': '#ffffff',
          'circle-stroke-width': isEventHighlight ? 2.4 : 1.4,
        },
      },
      category,
    );
  }

  if (isMsab) {
    addLayerWithPriority(
      map,
      {
        id: `${sourceId}-poly-label`,
        source: sourceId,
        'source-layer': sourceLayer,
        type: 'symbol',
        minzoom: 13,
        filter: ['all', filterFor('Polygon'), ['!=', MSAB_NAME_EXPRESSION, '']],
        layout: {
          'symbol-placement': 'point',
          'text-field': ['to-string', MSAB_NAME_EXPRESSION],
          'text-font': ['NotoSansCJKjp-Regular'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 13, 10.5, 16, 13.5],
          'text-max-width': 10,
          'text-allow-overlap': false,
          'text-ignore-placement': false,
        },
        paint: {
          'text-color': stylePreset.textColor || '#0c4a6e',
          'text-halo-color': 'rgba(255, 255, 255, 0.92)',
          'text-halo-width': 1.8,
          'text-halo-blur': 0.3,
        },
      },
      category,
    );
  } else {
    addLayerWithPriority(
      map,
      {
        id: `${sourceId}-label`,
        source: sourceId,
        'source-layer': sourceLayer,
        type: 'symbol',
        minzoom: 13,
        filter: ['all', filterFor('Point'), ['!=', FACILITY_NAME_EXPRESSION, '']],
        layout: {
          'text-field': ['to-string', FACILITY_NAME_EXPRESSION],
          'text-font': ['NotoSansCJKjp-Regular'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 13, 10.5, 16, 13],
          'text-variable-anchor': ['top', 'bottom', 'left', 'right'],
          'text-radial-offset': spriteSpec ? 1.35 : 0.9,
          'text-justify': 'auto',
          'text-max-width': 12,
          'text-allow-overlap': false,
          'text-ignore-placement': false,
        },
        paint: {
          'text-color': stylePreset.textColor || '#1e293b',
          'text-halo-color': 'rgba(255, 255, 255, 0.94)',
          'text-halo-width': 1.8,
          'text-halo-blur': 0.4,
        },
      },
      category,
    );
  }
}
