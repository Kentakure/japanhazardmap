// public/viewer/map.js

import * as maplibregl from '../vendor/maplibre-gl.mjs';
import { BASEMAPS } from './basemaps.js';
import { GSI_GLYPHS_URL } from './map-urls.js';
import { BasemapSwitcherControl } from './basemap-control.js';
import {
  addGeoJSONToMap,
  updateGeoJSONOnMap,
  setGeoJSONVisibility,
  removeGeoJSONFromMap,
} from './map-geojson.js';

const DEFAULT_SPRITE_URL = new URL('../../disaster_pictograms/sprite/sprite', import.meta.url).href;

export class ViewerMap {
  constructor(containerId = 'map', options = {}) {
    this.containerId = containerId;
    this.options = options;
    this.map = null;
    this.loadedLayers = new Map();
    this.currentBasemapId = options.initialBasemapId || 'pale';
  }

  async initialize() {
    if (this.map) {
      return this.map;
    }

    const sources = {};
    const layers = [
      {
        id: 'background',
        type: 'background',
        paint: { 'background-color': '#f5f5f5' },
      },
    ];

    for (const bm of Object.values(BASEMAPS)) {
      if (!bm.tiles) continue;

      sources[`basemap-${bm.id}`] = {
        type: 'raster',
        tiles: bm.tiles,
        tileSize: 256,
        attribution: bm.attribution,
        maxzoom: bm.maxzoom || 18,
      };

      layers.push({
        id: `basemap-layer-${bm.id}`,
        type: 'raster',
        source: `basemap-${bm.id}`,
        layout: {
          visibility: bm.id === this.currentBasemapId ? 'visible' : 'none',
        },
      });
    }

    this.map = new maplibregl.Map({
      container: this.containerId,
      style: {
        version: 8,
        sprite: DEFAULT_SPRITE_URL,
        glyphs: GSI_GLYPHS_URL,
        sources,
        layers,
      },

      center: this.options.center ?? [135.626024, 34.581217],
      zoom: this.options.zoom ?? 13,

      ...(typeof this.options.minZoom === 'number' ? { minZoom: this.options.minZoom } : {}),
      ...(typeof this.options.maxZoom === 'number' ? { maxZoom: this.options.maxZoom } : {}),
      preserveDrawingBuffer: Boolean(this.options.preserveDrawingBuffer),
    });

    this.map.on('styleimagemissing', (e) => {
      if (!this.map.hasImage(e.id) && this.map.hasImage('NDM_Generic')) {
        this.map.addImage(e.id, this.map.getImage('NDM_Generic').data);
      }
    });

    this.map.addControl(
      new BasemapSwitcherControl(BASEMAPS, this.currentBasemapId, (id) => {
        this.setBasemap(id);
      }),
      'top-right',
    );

    this.map.addControl(new maplibregl.NavigationControl(), 'top-right');

    this.map.addControl(
      new maplibregl.ScaleControl({ maxWidth: 120, unit: 'metric' }),
      'bottom-left',
    );

    return new Promise((resolve) => {
      this.map.on('load', () => resolve(this.map));
    });
  }

  setBasemap(basemapId) {
    if (!this.map || !BASEMAPS[basemapId]) return;
    this.currentBasemapId = basemapId;

    for (const bm of Object.values(BASEMAPS)) {
      if (!bm.tiles) continue;
      const layerId = `basemap-layer-${bm.id}`;
      if (this.map.getLayer(layerId)) {
        this.map.setLayoutProperty(layerId, 'visibility', bm.id === basemapId ? 'visible' : 'none');
      }
    }
  }

  getMap() {
    return this.map;
  }

  addGeoJSONLayer(params) {
    addGeoJSONToMap(this.map, this.loadedLayers, params);
  }

  updateGeoJSONLayer(id, data) {
    updateGeoJSONOnMap(this.map, id, data);
  }

  setVisible(layerId, visible) {
    setGeoJSONVisibility(this.map, layerId, visible);
  }

  removeLayer(layerId) {
    removeGeoJSONFromMap(this.map, this.loadedLayers, layerId);
  }

  fitBounds(bounds) {
    if (bounds && bounds.length === 4 && bounds.every(Number.isFinite)) {
      this.map.fitBounds(
        [
          [bounds[0], bounds[1]],
          [bounds[2], bounds[3]],
        ],
        { padding: 40, maxZoom: 12 },
      );
    }
  }

  getExtent4326() {
    const bounds = this.map.getBounds();
    return [bounds.getWest(), bounds.getSouth(), bounds.getEast(), bounds.getNorth()];
  }

  onMoveEnd(callback) {
    const handler = () => callback(this.getExtent4326());
    this.map.on('moveend', handler);
    return () => this.map.off('moveend', handler);
  }
}
