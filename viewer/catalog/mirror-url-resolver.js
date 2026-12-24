// public/viewer/catalog/mirror-url-resolver.js

const JHM_ORIGIN = ['https://', 'japanhazardmap', '.github.io'].join('');
const KTK_ORIGIN = ['https://', 'kentakure', '.github.io'].join('');
const JHM_SITE_ROOT = JHM_ORIGIN;
const KTK_SITE_ROOT = `${KTK_ORIGIN}/japanhazardmap`;

const RAW_HOST = ['https://', 'raw.', 'githubusercontent', '.com'].join('');
const GH_HOST = ['https://', 'github', '.com'].join('');

const VIEWER_SUBPATHS = [
  '/japanhazardmap/viewer/',
  '/japanhazardmap/dl/',
  '/japanhazardmap/print/',
  '/japanhazardmap/MSAB-PD/',
  '/japanhazardmap/layers/',
  '/japanhazardmap/none/',
  '/japanhazardmap/app-icons/',
  '/japanhazardmap/disaster_pictograms/',
  '/japanhazardmap/favicon.ico',
  '/japanhazardmap/apple-touch-icon.png',
  '/japanhazardmap/browserconfig.xml',
];

function isViewerAppPath(pathname) {
  if (!pathname || pathname === '/') return true;
  return VIEWER_SUBPATHS.some((prefix) => pathname.startsWith(prefix));
}

export function isKentakureMirrorHost() {
  if (typeof window === 'undefined') return false;
  return window.location.hostname === 'kentakure.github.io';
}

export function buildMirrorUrlCandidates(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return [];

  let jhmUrl = rawUrl;
  let ktkUrl = rawUrl;

  if (rawUrl.startsWith(KTK_SITE_ROOT)) {
    jhmUrl = JHM_SITE_ROOT + rawUrl.slice(KTK_SITE_ROOT.length);
  } else if (rawUrl.startsWith(`${KTK_ORIGIN}/`)) {
    jhmUrl = JHM_ORIGIN + rawUrl.slice(KTK_ORIGIN.length);
  } else if (rawUrl.startsWith(JHM_SITE_ROOT)) {
    const tail = rawUrl.slice(JHM_SITE_ROOT.length);
    ktkUrl = isViewerAppPath(tail) ? `${KTK_SITE_ROOT}${tail}` : `${KTK_ORIGIN}${tail}`;
  } else if (rawUrl.startsWith(`${RAW_HOST}/JapanHazardMap/`)) {
    ktkUrl = rawUrl.replace(`${RAW_HOST}/JapanHazardMap/`, `${RAW_HOST}/Kentakure/`);
  } else if (rawUrl.startsWith(`${RAW_HOST}/Kentakure/`)) {
    jhmUrl = rawUrl.replace(`${RAW_HOST}/Kentakure/`, `${RAW_HOST}/JapanHazardMap/`);
  } else if (rawUrl.startsWith(`${GH_HOST}/JapanHazardMap/`)) {
    ktkUrl = rawUrl.replace(`${GH_HOST}/JapanHazardMap/`, `${GH_HOST}/Kentakure/`);
  } else if (rawUrl.startsWith(`${GH_HOST}/Kentakure/`)) {
    jhmUrl = rawUrl.replace(`${GH_HOST}/Kentakure/`, `${GH_HOST}/JapanHazardMap/`);
  }

  const ordered = isKentakureMirrorHost() ? [ktkUrl, jhmUrl] : [jhmUrl, ktkUrl];
  return [...new Set(ordered.filter(Boolean))];
}

export function buildCatalogBaseCandidates() {
  const jhmCatalog = `${JHM_ORIGIN}/catalog/`;
  const ktkCatalog = `${KTK_ORIGIN}/catalog/`;
  return isKentakureMirrorHost() ? [ktkCatalog, jhmCatalog] : [jhmCatalog, ktkCatalog];
}

export async function fetchWithMirrorFallback(urls, options = { cache: 'no-store' }) {
  const candidates = Array.isArray(urls) ? urls : buildMirrorUrlCandidates(urls);
  let lastError = null;

  for (const url of candidates) {
    try {
      const res = await fetch(url, options);
      if (res.ok) return res;
      lastError = new Error(`HTTP ${res.status} (${url})`);
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError || new Error('All mirror URL candidates failed');
}
