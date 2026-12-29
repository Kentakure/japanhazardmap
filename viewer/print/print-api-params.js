// public/viewer/print/print-api-params.js

import { BASEMAPS } from '../map/basemaps.js';
import { resolvePreferredDlBaseUrl } from '../catalog/primary-origin-health.js';

export const API_PAPER_SPECS = {
  A3P: { key: 'A3_P', label: 'A3 縦長 (297mm × 420mm)', wMm: 297, hMm: 420 },
  A3L: { key: 'A3_L', label: 'A3 横長 (420mm × 297mm)', wMm: 420, hMm: 297 },
  A4P: { key: 'A4_P', label: 'A4 縦長 (210mm × 297mm)', wMm: 210, hMm: 297 },
  A4L: { key: 'A4_L', label: 'A4 横長 (297mm × 210mm)', wMm: 297, hMm: 210 },
  B5P: { key: 'B5_P', label: 'B5 縦長 (182mm × 257mm)', wMm: 182, hMm: 257 },
  B5L: { key: 'B5_L', label: 'B5 横長 (257mm × 182mm)', wMm: 257, hMm: 182 },
};

const EARTH_RADIUS_M = 6378137;
const BASE_SHORT_SIDE_CSS_PX = 1400;

export function normalizeCoord6(rawVal) {
  if (rawVal === null || rawVal === undefined || String(rawVal).trim() === '') {
    return NaN;
  }
  const num = Number(rawVal);
  if (!Number.isFinite(num)) return NaN;
  return Number(num.toFixed(6));
}

export function formatCoord6(rawVal) {
  const num = normalizeCoord6(rawVal);
  return Number.isFinite(num) ? num.toFixed(6) : '';
}

export function resolveApiPaperSpec(rawS) {
  const normalized = String(rawS || 'A3L')
    .trim()
    .toUpperCase()
    .replace(/[_-]/g, '');
  return API_PAPER_SPECS[normalized] || null;
}

export function normalizeRadiusMeters(rawR, defaultR = 500) {
  const num = Number(rawR);
  if (!Number.isFinite(num) || num <= 0) return defaultR;
  return Math.max(100, Math.round(num / 100) * 100);
}

export function normalizeOutputFormat(rawFmt) {
  const val = String(rawFmt || 'pdf')
    .trim()
    .toLowerCase();
  if (val === 'png') return 'png';
  if (val === 'jpg' || val === 'jpeg') return 'jpg';
  return 'pdf';
}

export function normalizeDatasetList(rawDatasets) {
  if (!rawDatasets) return [];
  const items = Array.isArray(rawDatasets)
    ? rawDatasets
    : rawDatasets instanceof Set
      ? Array.from(rawDatasets)
      : String(rawDatasets).split(',');
  return [
    ...new Set(
      items
        .map((s) =>
          String(s || '')
            .trim()
            .toUpperCase(),
        )
        .filter(Boolean),
    ),
  ];
}

export function buildReDownloadMeta({
  lat,
  lng,
  S = 'A3L',
  R = 500,
  fmt = 'pdf',
  datasets = null,
  pin = true,
  auto = true,
  utmSource = 'share',
  utmMedium = 'url',
  utmCampaign = 'redownload',
}) {
  const latStr = formatCoord6(lat);
  const lngStr = formatCoord6(lng);
  const sCode = String(S || 'A3L')
    .trim()
    .toUpperCase()
    .replace(/[_-]/g, '');
  const rNum = normalizeRadiusMeters(R, 500);
  const fmtCode = normalizeOutputFormat(fmt);
  const dsList = normalizeDatasetList(datasets);

  const fullBase = resolvePreferredDlBaseUrl();
  const basePath = fullBase.replace(/^https?:\/\//, '');
  const dsSuffix = dsList.length > 0 ? `&datasets=${encodeURIComponent(dsList.join(','))}` : '';
  const pinSuffix = pin === false ? '&pin=0' : '';
  const autoSuffix = auto ? '' : '&auto=0';

  const utmParts = [];
  if (utmSource) utmParts.push(`utm_source=${encodeURIComponent(utmSource)}`);
  if (utmMedium) utmParts.push(`utm_medium=${encodeURIComponent(utmMedium)}`);
  if (utmCampaign) utmParts.push(`utm_campaign=${encodeURIComponent(utmCampaign)}`);
  const utmSuffix = utmParts.length > 0 ? `&${utmParts.join('&')}` : '';

  const query = `lat=${latStr}&lng=${lngStr}&S=${sCode}&R=${rNum}&fmt=${fmtCode}${dsSuffix}${pinSuffix}${autoSuffix}${utmSuffix}`;

  return {
    lat: latStr,
    lng: lngStr,
    S: sCode,
    R: rNum,
    fmt: fmtCode,
    datasets: dsList,
    pin: pin !== false,
    query,
    shortUrl: `${basePath}?${query}`,
    fullUrl: `${fullBase}?${query}`,
  };
}

export function computePaperViewportMetrics(lat, lng, radiusMeters, paperSpec) {
  const isPortrait = paperSpec.hMm >= paperSpec.wMm;
  const aspect = paperSpec.wMm / paperSpec.hMm;

  const cssWidth = isPortrait
    ? BASE_SHORT_SIDE_CSS_PX
    : Math.round(BASE_SHORT_SIDE_CSS_PX * aspect);
  const cssHeight = isPortrait
    ? Math.round(BASE_SHORT_SIDE_CSS_PX / aspect)
    : BASE_SHORT_SIDE_CSS_PX;

  const shortSidePx = Math.min(cssWidth, cssHeight);
  const latRad = (lat * Math.PI) / 180;
  const metersPerCssPx = (2 * radiusMeters) / shortSidePx;
  const zoom = Math.log2((156543.03392 * Math.cos(latRad)) / metersPerCssPx);

  const halfWidthMeters = (cssWidth * metersPerCssPx) / 2;
  const halfHeightMeters = (cssHeight * metersPerCssPx) / 2;
  const dLat = (halfHeightMeters / EARTH_RADIUS_M) * (180 / Math.PI);
  const dLng = (halfWidthMeters / (EARTH_RADIUS_M * Math.cos(latRad))) * (180 / Math.PI);

  return {
    cssWidth,
    cssHeight,
    zoom,
    metersPerCssPx,
    extendedBBox: [lng - dLng, lat - dLat, lng + dLng, lat + dLat],
  };
}

export function parseHazardMapApiParams(searchParams) {
  const rawLat = searchParams.get('lat');
  const rawLng = searchParams.get('lng');
  if (rawLat === null || rawLng === null || rawLat === '' || rawLng === '') {
    return null;
  }

  const lat = normalizeCoord6(rawLat);
  const lng = normalizeCoord6(rawLng);
  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
  ) {
    throw new Error('緯度(lat)・経度(lng)の指定が不正です。');
  }

  const rawS = searchParams.get('S') || searchParams.get('s') || 'A3L';
  const paperSpec = resolveApiPaperSpec(rawS);
  if (!paperSpec) {
    throw new Error(
      `用紙サイズ S="${rawS}" は無効です（A3P, A3L, A4P, A4L, B5P, B5L のいずれかを指定してください）。`,
    );
  }

  const rawR = searchParams.get('R') ?? searchParams.get('r') ?? '500';
  const radiusMeters = normalizeRadiusMeters(rawR, 500);

  const formatRaw = searchParams.get('fmt') || searchParams.get('format') || 'pdf';
  const format = normalizeOutputFormat(formatRaw);
  const autoStart = searchParams.get('auto') !== '0';
  const multiplier = Math.min(3, Math.max(0.5, Number(searchParams.get('scale')) || 1.5));
  const drawLegend = searchParams.get('legend') !== '0';
  const drawCenterPin = searchParams.get('pin') !== '0';
  const basemapId = BASEMAPS[searchParams.get('basemap')] ? searchParams.get('basemap') : 'pale';
  const layerFilterParam = searchParams.get('datasets');
  const dsList = normalizeDatasetList(layerFilterParam);
  const allowedDatasets = dsList.length > 0 ? new Set(dsList) : null;

  return {
    lat,
    lng,
    radiusMeters,
    paperSpec,
    format,
    autoStart,
    multiplier,
    drawLegend,
    drawCenterPin,
    basemapId,
    allowedDatasets,
  };
}
