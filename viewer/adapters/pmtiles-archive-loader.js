// public/viewer/adapters/pmtiles-archive-loader.js

import { PMTiles } from '../vendor/pmtiles.mjs';
import {
  resolvePmtilesUrlCandidates,
  MirrorFallbackPmtilesSource,
  extractPmtilesBounds,
} from './pmtiles-bounds.js';

export async function openPmtilesArchive(layer, protocol, dictionaryManager, municipalities) {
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
  protocol.add(mirrorArchive);

  if (dictionaryManager && metadata?.description) {
    try {
      const descObj =
        typeof metadata.description === 'string'
          ? JSON.parse(metadata.description)
          : metadata.description;
      if (descObj?.fieldLabels) {
        dictionaryManager.registerEmbeddedFieldLabels(layer.id, descObj.fieldLabels);
      }
    } catch {}
  }

  const sourceLayer =
    layer.sourceLayer ?? metadata?.vector_layers?.[0]?.id ?? header?.json?.vector_layers?.[0]?.id;

  if (!sourceLayer) {
    throw new Error(`PMTiles has no vector layer metadata: ${resolvedKey}`);
  }

  const rawBounds = extractPmtilesBounds(header, metadata, layer, municipalities);
  return { resolvedKey, sourceLayer, rawBounds };
}
