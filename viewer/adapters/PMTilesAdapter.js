// public/viewer/adapters/PMTilesAdapter.js

import * as maplibregl from '../vendor/maplibre-gl.mjs';
import { Protocol } from '../vendor/pmtiles.mjs';
import { addPmtilesMapLayers, PMTILES_LAYER_SUFFIXES } from './pmtiles-layers.js';
import { resolvePmtilesUrl } from './pmtiles-bounds.js';
import { openPmtilesArchive } from './pmtiles-archive-loader.js';
import { showPopupForLayer } from '../citizen/citizen-popup.js';

export { resolvePmtilesUrl };

let sharedProtocol = null;

function getSharedPmtilesProtocol() {
  if (!sharedProtocol) {
    sharedProtocol = new Protocol();
    maplibregl.addProtocol('pmtiles', sharedProtocol.tile);
  }
  return sharedProtocol;
}

export class PMTilesAdapter {
  constructor(map, dictionaryManager = null, municipalities = null) {
    this.map = map;
    this.dictionaryManager = dictionaryManager;
    this.municipalities = municipalities;
    this.sources = new Map();
    this.boundsMap = new Map();
    this.protocol = getSharedPmtilesProtocol();
  }

  async load(layer, { fitBounds = true, muniFilterCode = null } = {}) {
    const sourceId = `pmtiles-${layer.id}`;
    if (this.sources.has(layer.id)) return;

    const { resolvedKey, sourceLayer, rawBounds } = await openPmtilesArchive(
      layer,
      this.protocol,
      this.dictionaryManager,
      this.municipalities,
    );

    this.map.addSource(sourceId, { type: 'vector', url: `pmtiles://${resolvedKey}` });
    addPmtilesMapLayers({ map: this.map, sourceId, sourceLayer, layer, muniFilterCode });
    this.sources.set(layer.id, sourceId);

    if (rawBounds) {
      this.boundsMap.set(layer.id, rawBounds);
    }

    if (!fitBounds) return;

    if (rawBounds) {
      this.zoomToLayer(layer.id);
    } else if (this.map.getZoom() < 9) {
      this.map.zoomTo(10);
    }
  }

  zoomToLayer(layerId, padding = 40, { openPopup = true } = {}) {
    const rawBounds = this.boundsMap.get(layerId);
    if (!rawBounds) return false;

    if (openPopup) {
      this.map.once('idle', () => {
        showPopupForLayer(this.map, this.dictionaryManager, layerId);
      });
    }

    const [minLon, minLat, maxLon, maxLat] = rawBounds;
    if (minLon === maxLon && minLat === maxLat) {
      this.map.flyTo({ center: [minLon, minLat], zoom: 15, padding });
    } else {
      this.map.fitBounds(
        [
          [minLon, minLat],
          [maxLon, maxLat],
        ],
        { padding, maxZoom: 15 },
      );
    }
    return true;
  }

  hide(layerId) {
    const sourceId = this.sources.get(layerId);
    if (!sourceId) return;

    for (const suffix of PMTILES_LAYER_SUFFIXES) {
      const layerName = `${sourceId}-${suffix}`;
      if (this.map.getLayer(layerName)) {
        this.map.removeLayer(layerName);
      }
    }

    if (this.map.getSource(sourceId)) {
      this.map.removeSource(sourceId);
    }

    this.sources.delete(layerId);
    this.boundsMap.delete(layerId);
  }
}
