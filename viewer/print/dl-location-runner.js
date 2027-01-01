// public/viewer/print/dl-location-runner.js

import { DEMO_LOCATION } from '../citizen/citizen-geo.js';
import { generateHazardMapDocument } from './print-api-engine.js';
import { formatCoord6, normalizeRadiusMeters } from './print-api-params.js';
import { syncHistoryToReDownloadState } from './dl-share-ui.js';

export function createCurrentLocationRunner({
  titleEl,
  descEl,
  specBoxEl,
  btnEl,
  statusEl,
  shareCtrl,
  updateProgress,
  applyCompletedState,
  getSelectedRadius = () => 500,
  onRadiusSynced = null,
}) {
  let cachedCoords = null;

  const executeLocationExport = async (lat, lng, isDemo = false) => {
    const radiusMeters = normalizeRadiusMeters(getSelectedRadius(), 500);
    const areaSqm = (4 * radiusMeters * radiusMeters).toLocaleString();
    onRadiusSynced?.(radiusMeters);

    const coordLabel = isDemo
      ? `${DEMO_LOCATION.name} / lat=${formatCoord6(lat)}, lng=${formatCoord6(lng)}`
      : `lat=${formatCoord6(lat)}, lng=${formatCoord6(lng)}`;

    specBoxEl.innerHTML =
      `• 取得座標: ${coordLabel}<br />` +
      `• 出力範囲: 中心から東西南北 ${radiusMeters}m（4R² = ${areaSqm}㎡ 保証）<br />` +
      `• 用紙設定: A3 横長（420mm × 297mm / コンビニ印刷実寸PDF）<br />` +
      `• 対象カテゴリ: ALL（全代表ハザード・防災情報一括）（＋避難施設・伝承碑・緊急輸送道路を自動重ね合わせ）`;

    btnEl.disabled = true;
    btnEl.textContent = `⏳ 半径${radiusMeters}mのハザードマップを生成中...`;

    try {
      const result = await generateHazardMapDocument({
        lat,
        lng,
        R: radiusMeters,
        S: 'A3L',
        format: 'pdf',
        multiplier: 1.5,
        drawLegend: true,
        isDemoLocation: isDemo,
        allowedDatasets: new Set(['ALL']),
        autoDownload: false,
        onProgress: updateProgress,
      });

      syncHistoryToReDownloadState({
        lat,
        lng,
        S: 'A3L',
        R: radiusMeters,
        fmt: 'pdf',
        datasets: ['ALL'],
      });
      shareCtrl.showSharePanel({
        lat,
        lng,
        S: 'A3L',
        R: radiusMeters,
        fmt: 'pdf',
        datasets: ['ALL'],
      });
      applyCompletedState(result, 'pdf', { isDemo });
    } catch (err) {
      console.error('[dl-app] Geolocation export failed:', err);
      statusEl.textContent = `❌ 生成エラー: ${err.message}`;
      btnEl.disabled = false;
      btnEl.textContent = '📍 再試行する';
    }
  };

  return function runCurrentLocationExport({ reuseCachedCoords = false } = {}) {
    if (reuseCachedCoords && cachedCoords) {
      executeLocationExport(cachedCoords.lat, cachedCoords.lng, cachedCoords.isDemo);
      return;
    }

    if (!navigator.geolocation) {
      cachedCoords = { lat: DEMO_LOCATION.lat, lng: DEMO_LOCATION.lng, isDemo: true };
      updateProgress(
        5,
        `位置情報に非対応のため、${DEMO_LOCATION.name} のハザードマップを生成します...`,
      );
      executeLocationExport(DEMO_LOCATION.lat, DEMO_LOCATION.lng, true);
      return;
    }

    btnEl.disabled = true;
    btnEl.textContent = '📡 現在地の位置情報を取得中...';
    updateProgress(3, 'ブラウザから現在地を取得しています（位置情報の許可が必要です）...');

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos?.coords?.latitude);
        const lng = Number(pos?.coords?.longitude);
        if (
          !Number.isFinite(lat) ||
          !Number.isFinite(lng) ||
          (Math.abs(lat) < 0.001 && Math.abs(lng) < 0.001)
        ) {
          cachedCoords = { lat: DEMO_LOCATION.lat, lng: DEMO_LOCATION.lng, isDemo: true };
          executeLocationExport(DEMO_LOCATION.lat, DEMO_LOCATION.lng, true);
          return;
        }
        cachedCoords = { lat, lng, isDemo: false };
        executeLocationExport(lat, lng, false);
      },
      () => {
        cachedCoords = { lat: DEMO_LOCATION.lat, lng: DEMO_LOCATION.lng, isDemo: true };
        titleEl.textContent = 'デモ地点（安堂駅周辺）のハザードマップを生成中';
        descEl.textContent =
          '位置情報の取得が許可されなかったか失敗したため、デモ地点として大阪府柏原市・安堂駅周辺のハザードマップを作成します。';
        updateProgress(
          5,
          `位置情報を取得できなかったため、デモ地点（${DEMO_LOCATION.name}）のハザードマップを生成します...`,
        );
        executeLocationExport(DEMO_LOCATION.lat, DEMO_LOCATION.lng, true);
      },
      { enableHighAccuracy: true, timeout: 12000 },
    );
  };
}
