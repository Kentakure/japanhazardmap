// public/viewer/print/dl-location-runner.js

import { DEMO_LOCATION } from '../citizen/citizen-geo.js';
import { generateHazardMapDocument } from './print-api-engine.js';
import { formatCoord6 } from './print-api-params.js';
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
}) {
  const executeLocationExport = async (lat, lng, isDemo = false) => {
    const coordLabel = isDemo
      ? `${DEMO_LOCATION.name} / lat=${formatCoord6(lat)}, lng=${formatCoord6(lng)}`
      : `lat=${formatCoord6(lat)}, lng=${formatCoord6(lng)}`;

    specBoxEl.innerHTML =
      `• 取得座標: ${coordLabel}<br />` +
      `• 出力範囲: 中心から東西南北 500m（4R² = 1,000,000㎡ 保証）<br />` +
      `• 用紙設定: A3 横長（420mm × 297mm / コンビニ印刷実寸PDF）<br />` +
      `• 対象カテゴリ: ALL（全代表ハザード・防災情報一括）（＋避難施設・伝承碑・緊急輸送道路を自動重ね合わせ）`;

    btnEl.disabled = true;
    btnEl.textContent = '⏳ ハザードマップを生成中...';

    try {
      const result = await generateHazardMapDocument({
        lat,
        lng,
        R: 500,
        S: 'A3L',
        format: 'pdf',
        multiplier: 1.5,
        drawLegend: true,
        allowedDatasets: new Set(['ALL']),
        autoDownload: false,
        onProgress: updateProgress,
      });

      syncHistoryToReDownloadState({
        lat,
        lng,
        S: 'A3L',
        R: 500,
        fmt: 'pdf',
        datasets: ['ALL'],
      });
      shareCtrl.showSharePanel({
        lat,
        lng,
        S: 'A3L',
        R: 500,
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

  return function runCurrentLocationExport() {
    if (!navigator.geolocation) {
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
          executeLocationExport(DEMO_LOCATION.lat, DEMO_LOCATION.lng, true);
          return;
        }
        executeLocationExport(lat, lng, false);
      },
      () => {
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
