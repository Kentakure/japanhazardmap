// public/viewer/msab/msab-release-data.js

import { isLocalViewerHost } from '../catalog/catalog.js';
import { isKentakureMirrorHost } from '../catalog/mirror-url-resolver.js';

const RAW_GITHUB_ORIGIN = ['https://raw', 'githubusercontent', 'com'].join('.');
const JHM_MANIFEST_URL = `${RAW_GITHUB_ORIGIN}/JapanHazardMap/common_sources/main/products/MSAB_PD_all_releases.json`;
const KTK_MANIFEST_URL = `${RAW_GITHUB_ORIGIN}/Kentakure/common_sources/main/products/MSAB_PD_all_releases.json`;
const JHM_CLI_URL = `${RAW_GITHUB_ORIGIN}/JapanHazardMap/common_sources/main/products/download-msab-pd.mjs`;
const KTK_CLI_URL = `${RAW_GITHUB_ORIGIN}/Kentakure/common_sources/main/products/download-msab-pd.mjs`;

const ORDERED_REMOTE_MANIFESTS = isKentakureMirrorHost()
  ? [KTK_MANIFEST_URL, JHM_MANIFEST_URL]
  : [JHM_MANIFEST_URL, KTK_MANIFEST_URL];

export const MANIFEST_URLS = isLocalViewerHost()
  ? ['/common_sources/products/MSAB_PD_all_releases.json', ...ORDERED_REMOTE_MANIFESTS]
  : ORDERED_REMOTE_MANIFESTS;

export const CLI_SCRIPT_URL = isLocalViewerHost()
  ? '/common_sources/products/download-msab-pd.mjs'
  : isKentakureMirrorHost()
    ? KTK_CLI_URL
    : JHM_CLI_URL;

export const FORMAT_META = [
  { id: 'pmtiles', label: 'PMTiles' },
  { id: 'topojson', label: 'TopoJSON' },
  { id: 'parquet', label: 'GeoParquet' },
  { id: 'gpkg', label: 'GeoPackage' },
  { id: 'metadata', label: 'Metadata' },
];

export const REGION_BLOCKS = [
  { id: 'all', label: '全国（47都道府県）', prefs: null },
  { id: 'hokkaido', label: '北海道地方 (01)', prefs: ['01'] },
  { id: 'tohoku', label: '東北地方 (02-07)', prefs: ['02', '03', '04', '05', '06', '07'] },
  { id: 'kanto', label: '関東地方 (08-14)', prefs: ['08', '09', '10', '11', '12', '13', '14'] },
  {
    id: 'chubu',
    label: '中部地方 (15-24)',
    prefs: ['15', '16', '17', '18', '19', '20', '21', '22', '23', '24'],
  },
  { id: 'kansai', label: '関西地方 (25-30)', prefs: ['25', '26', '27', '28', '29', '30'] },
  { id: 'chugoku', label: '中国地方 (31-35)', prefs: ['31', '32', '33', '34', '35'] },
  { id: 'shikoku', label: '四国地方 (36-39)', prefs: ['36', '37', '38', '39'] },
  {
    id: 'kyushu',
    label: '九州・沖縄地方 (40-47)',
    prefs: ['40', '41', '42', '43', '44', '45', '46', '47'],
  },
];

export function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '';
  if (bytes >= 1024 ** 3) return `${(bytes / 1024 ** 3).toFixed(2)} GiB`;
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MiB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KiB`;
}

export async function fetchAllReleasesManifest() {
  for (const url of MANIFEST_URLS) {
    try {
      const res = await fetch(url, { cache: 'no-store' });
      if (res.ok) return await res.json();
    } catch {
      // 次の候補URLへフォールバック
    }
  }
  return null;
}

export function parseManifestEntries(manifest) {
  const entries = [];
  if (!manifest || typeof manifest !== 'object') return entries;

  for (const [repoName, releases] of Object.entries(manifest)) {
    const fmt = repoName.replace(/^MSAB_PD_raw_/, '').replace(/_(east|west)_japan$/, '');
    for (const [fileName, info] of Object.entries(releases || {})) {
      if (!info?.url) continue;
      const m = fileName.match(/^MSAB_PD_((\d{2})\d{3})\./);
      const muniCode = m ? m[1] : null;
      const prefCode = m ? m[2] : null;
      const region = prefCode ? REGION_BLOCKS.find((r) => r.prefs?.includes(prefCode)) : null;

      entries.push({
        repoName,
        format: fmt,
        fileName,
        muniCode,
        prefCode,
        blockId: region?.id || 'other',
        url: info.url,
        bytes: info.bytes || 0,
      });
    }
  }
  return entries.sort((a, b) => a.fileName.localeCompare(b.fileName));
}

export function buildFallbackEntries(catalogLayers = []) {
  return catalogLayers
    .filter((l) => l?.releaseUrl)
    .map((l) => ({
      repoName: l.repoName || 'MSAB_PD_raw_pmtiles',
      format: 'pmtiles',
      fileName: l.fileName || l.id,
      muniCode: l.municipalityCode || null,
      prefCode: l.municipalityCode ? l.municipalityCode.slice(0, 2) : null,
      blockId: 'all',
      url: l.releaseUrl,
      bytes: l.sizeBytes || 0,
    }));
}
