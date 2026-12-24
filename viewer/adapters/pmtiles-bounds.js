// public/viewer/adapters/pmtiles-bounds.js

import { buildMirrorUrlCandidates } from '../catalog/mirror-url-resolver.js';

export function resolvePmtilesUrlCandidates(layer) {
  const isLocalHost =
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1' ||
    window.location.hostname === '[::1]';

  const primary = isLocalHost
    ? layer.url || layer.publicUrl || layer.path || layer.releaseUrl
    : layer.publicUrl || layer.url || layer.path || layer.releaseUrl;

  if (!primary) return [];
  if (isLocalHost && primary.startsWith('/')) {
    const candidates = [primary];
    if (layer.publicUrl) {
      candidates.push(...buildMirrorUrlCandidates(layer.publicUrl));
    }
    return [...new Set(candidates)];
  }
  return buildMirrorUrlCandidates(primary);
}

export function resolvePmtilesUrl(layer) {
  return resolvePmtilesUrlCandidates(layer)[0] || null;
}

export class MirrorFallbackPmtilesSource {
  constructor(urls) {
    this.urls = Array.isArray(urls) && urls.length > 0 ? urls : [];
    this.activeIndex = 0;
  }

  getKey() {
    return this.urls[this.activeIndex] || '';
  }

  async getBytes(offset, length, signal, _etag) {
    let lastErr = null;
    for (let step = 0; step < this.urls.length; step++) {
      const idx = (this.activeIndex + step) % this.urls.length;
      const targetUrl = this.urls[idx];
      try {
        const headers = new Headers();
        headers.set('Range', `bytes=${offset}-${offset + length - 1}`);
        // GitHub Pages CDN は Range リクエスト時の If-Match (ETag) で HTTP 412 を返すため送出しない

        const res = await fetch(targetUrl, { signal, headers, cache: 'no-store' });

        if (res.status === 206 || res.status === 200) {
          this.activeIndex = idx;
          const data = await res.arrayBuffer();
          return {
            data,
            etag: res.headers.get('ETag') || undefined,
            cacheControl: res.headers.get('Cache-Control') || undefined,
            expires: res.headers.get('Expires') || undefined,
          };
        }
        lastErr = new Error(`HTTP ${res.status} (${targetUrl})`);
      } catch (err) {
        if (err?.name === 'AbortError') throw err;
        lastErr = err;
      }
    }
    throw lastErr || new Error('All PMTiles mirror sources failed');
  }
}

export function isValidCoordinateRange(minLon, minLat, maxLon, maxLat) {
  return (
    Number.isFinite(minLon) &&
    Number.isFinite(minLat) &&
    Number.isFinite(maxLon) &&
    Number.isFinite(maxLat) &&
    minLon >= -180 &&
    maxLon <= 180 &&
    minLat >= -90 &&
    maxLat <= 90 &&
    minLon <= maxLon &&
    minLat <= maxLat &&
    !(minLon === 0 && minLat === 0 && maxLon === 0 && maxLat === 0)
  );
}

export function extractPmtilesBounds(header, metadata, layer, municipalities) {
  if (isValidCoordinateRange(header?.minLon, header?.minLat, header?.maxLon, header?.maxLat)) {
    return [header.minLon, header.minLat, header.maxLon, header.maxLat];
  }
  if (
    Array.isArray(metadata?.bounds) &&
    metadata.bounds.length === 4 &&
    isValidCoordinateRange(
      metadata.bounds[0],
      metadata.bounds[1],
      metadata.bounds[2],
      metadata.bounds[3],
    )
  ) {
    return metadata.bounds;
  }
  if (layer?.municipalityCode && municipalities?.[layer.municipalityCode]?.bbox) {
    const mb = municipalities[layer.municipalityCode].bbox;
    if (Array.isArray(mb) && mb.length >= 4) {
      return mb.slice(0, 4);
    }
  }
  return null;
}
