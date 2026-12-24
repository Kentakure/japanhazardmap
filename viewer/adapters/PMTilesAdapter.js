// public/viewer/adapters/PMTilesAdapter.js

import * as maplibregl from '../vendor/maplibre-gl.mjs';
import { Protocol, PMTiles } from '../vendor/pmtiles.mjs';
import { addPmtilesMapLayers, PMTILES_LAYER_SUFFIXES } from './pmtiles-layers.js';
import {
  resolvePmtilesUrl,
  resolvePmtilesUrlCandidates,
  MirrorFallbackPmtilesSource,
  extractPmtilesBounds,
} from './pmtiles-bounds.js';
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

    const urlCandidates = resolvePmtilesUrlCandidates(layer);
    if (urlCandidates.length === 0) {
      throw new Error(`PMTiles URL could not be resolved for ${layer.fileName || layer.id}`);
    }

    const fallbackSource = new MirrorFallbackPmtilesSource(urlCandidates);
    const archive = new PMTiles(fallbackSource);

    const origWarn = console.warn;
    console.warn = (...args) => {
      if (typeof args[0] === 'string' && args[0].startsWith('Bounds of PMTiles archive')) return;
      origWarn.apply(console, args);
    };
    let header;
    let metadata;
    try {
      [header, metadata] = await Promise.all([
        archive.getHeader(),
        archive.getMetadata().catch(() => ({})),
      ]);
    } catch (err) {
      const msg = String(err?.message || err);
      if (
        msg.includes('416') ||
        msg.includes('ETag') ||
        msg.includes('404') ||
        msg.includes('Wrong magic number')
      ) {
        throw new Error(`未公開または空データ (${layer.fileName || layer.id})`);
      }
      throw err;
    } finally {
      console.warn = origWarn;
    }

    const resolvedKey = fallbackSource.getKey();
    const mirrorArchive = new PMTiles(new MirrorFallbackPmtilesSource(urlCandidates));
    this.protocol.add(mirrorArchive);

    if (this.dictionaryManager && metadata?.description) {
      try {
        const descObj =
          typeof metadata.description === 'string'
            ? JSON.parse(metadata.description)
            : metadata.description;
        if (descObj?.fieldLabels) {
          this.dictionaryManager.registerEmbeddedFieldLabels(layer.id, descObj.fieldLabels);
        }
      } catch {}
    }

    const sourceLayer =
      layer.sourceLayer ?? metadata?.vector_layers?.[0]?.id ?? header?.json?.vector_layers?.[0]?.id;

    if (!sourceLayer) {
      throw new Error(`PMTiles has no vector layer metadata: ${resolvedKey}`);
    }

    this.map.addSource(sourceId, { type: 'vector', url: `pmtiles://${resolvedKey}` });
    addPmtilesMapLayers({ map: this.map, sourceId, sourceLayer, layer, muniFilterCode });
    this.sources.set(layer.id, sourceId);

    const rawBounds = extractPmtilesBounds(header, metadata, layer, this.municipalities);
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
