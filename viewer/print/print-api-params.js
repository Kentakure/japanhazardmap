// public/viewer/print/print-api-params.js

import { BASEMAPS } from '../map/basemaps.js';
import { resolvePreferredDlBaseUrl } from '../catalog/primary-origin-health.js';
import {
  API_PAPER_SPECS,
  normalizeCoord6,
  formatCoord6,
  resolveApiPaperSpec,
  normalizeRadiusMeters,
  normalizeOutputFormat,
  normalizeDatasetList,
} from './print-param-normalize.js';

export {
  API_PAPER_SPECS,
  normalizeCoord6,
  formatCoord6,
  resolveApiPaperSpec,
  normalizeRadiusMeters,
  normalizeOutputFormat,
  normalizeDatasetList,
};

const EARTH_RADIUS_M = 6378137;
const BASE_SHORT_SIDE_CSS_PX = 1400;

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
    shortUrl: `${basePath}#${query}`,
    fullUrl: `${fullBase}#${query}`,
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

export function parseHazardMapApiParams(searchParams, hashString = null) {
  const merged = new URLSearchParams();
  if (searchParams) {
    for (const [k, v] of searchParams.entries()) merged.set(k, v);
  }
  const rawHash =
    hashString !== null ? hashString : typeof window !== 'undefined' ? window.location.hash : '';
  if (rawHash) {
    const cleanHash = String(rawHash).replace(/^#/, '');
    const hashParams = new URLSearchParams(cleanHash);
    for (const [k, v] of hashParams.entries()) merged.set(k, v);
  }

  const rawLat = merged.get('lat');
  const rawLng = merged.get('lng');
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

  const rawS = merged.get('S') || merged.get('s') || 'A3L';
  const paperSpec = resolveApiPaperSpec(rawS);
  if (!paperSpec) {
    throw new Error(
      `用紙サイズ S="${rawS}" は無効です（A3P, A3L, A4P, A4L, B5P, B5L のいずれかを指定してください）。`,
    );
  }

  const rawR = merged.get('R') ?? merged.get('r') ?? '500';
  const radiusMeters = normalizeRadiusMeters(rawR, 500);

  const formatRaw = merged.get('fmt') || merged.get('format') || 'pdf';
  const format = normalizeOutputFormat(formatRaw);
  const autoStart = merged.get('auto') !== '0';
  const multiplier = Math.min(3, Math.max(0.5, Number(merged.get('scale')) || 1.5));
  const drawLegend = merged.get('legend') !== '0';
  const drawCenterPin = merged.get('pin') !== '0';
  const basemapId = BASEMAPS[merged.get('basemap')] ? merged.get('basemap') : 'pale';
  const layerFilterParam = merged.get('datasets');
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
