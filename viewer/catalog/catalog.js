// public/viewer/catalog/catalog.js

import { setWorkspaceViewerConfig } from './ws-paths-client.js';
import { buildCatalogBaseCandidates, fetchWithMirrorFallback } from './mirror-url-resolver.js';

export function isLocalViewerHost() {
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1' || host === '[::1]';
}

function getCatalogBaseUrls() {
  if (isLocalViewerHost()) {
    return [new URL('/catalog/', window.location.origin).href, ...buildCatalogBaseCandidates()];
  }
  return buildCatalogBaseCandidates();
}

export async function loadCatalog() {
  const urls = getCatalogBaseUrls().map((base) => new URL('catalog.json', base).href);
  const response = await fetchWithMirrorFallback(urls, { cache: 'no-store' });
  const data = await response.json();

  if (data?.workspace) {
    setWorkspaceViewerConfig(data.workspace);
  }

  const rawMunis = data?.municipalities || {};
  const municipalities = {};
  for (const [code, m] of Object.entries(rawMunis)) {
    municipalities[code] = {
      municipalityCode: m.c || code,
      prefectureCode: m.pc || code.slice(0, 2),
      prefectureName: m.pn || '',
      fullName: m.fn || '',
      bbox: m.bbox || null,
      datasetIds: Array.isArray(m.ds) ? m.ds : [],
    };
  }

  return {
    version: data?.version || 1,
    datasets: Array.isArray(data?.datasets) ? data.datasets : [],
    dictionary: data?.dictionary && typeof data.dictionary === 'object' ? data.dictionary : {},
    municipalities,
    workspace: data?.workspace || null,
    sources: data?.sources || null,
    repositories: Array.isArray(data?.repositories) ? data.repositories : [],
  };
}

export async function loadMunicipalityDatasets(muniCode) {
  const code = String(muniCode).padStart(5, '0');
  const prefCode = code.slice(0, 2);
  const urls = getCatalogBaseUrls().map(
    (base) => new URL(`muni/${prefCode}/${code}.json`, base).href,
  );

  try {
    const response = await fetchWithMirrorFallback(urls, { cache: 'no-store' });
    const items = await response.json();
    if (!Array.isArray(items)) return [];

    const isLocal = isLocalViewerHost();
    return isLocal ? items : items.filter((item) => !item?.excludeViewerData);
  } catch {
    return [];
  }
}

export async function loadAllDatasets() {
  const urls = getCatalogBaseUrls().map((base) => new URL('all-datasets.json', base).href);

  try {
    const response = await fetchWithMirrorFallback(urls, { cache: 'no-store' });
    const tuples = await response.json();
    if (!Array.isArray(tuples)) return [];

    const isLocal = isLocalViewerHost();

    return tuples
      .filter((tuple) => {
        const excludeViewerData = Boolean(tuple[7]);
        return isLocal || !excludeViewerData;
      })
      .map(
        ([
          id,
          name,
          layerUrl,
          datasetId,
          fileName,
          municipalityCode,
          releaseUrl,
          excludeFlag,
          publicUrl,
        ]) => ({
          id,
          name,
          url: layerUrl,
          ...(publicUrl ? { publicUrl } : {}),
          path: layerUrl,
          ...(releaseUrl ? { releaseUrl } : {}),
          type: 'pmtiles',
          datasetId,
          fileName,
          municipalityCode,
          excludeViewerData: Boolean(excludeFlag),
        }),
      );
  } catch {
    return [];
  }
}
