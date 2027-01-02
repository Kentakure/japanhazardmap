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

  const promptDemoLocationExport = (reasonText) => {
    cachedCoords = { lat: DEMO_LOCATION.lat, lng: DEMO_LOCATION.lng, isDemo: true };
    titleEl.textContent = '位置情報を取得できませんでした';
    descEl.textContent = reasonText;
    updateProgress(
      0,
      '誤認防止のため自動保存を停止しています。下のボタンからサンプル生成が可能です。',
    );
    btnEl.disabled = false;
    btnEl.textContent = '🧪 デモ地点（柏原市・安堂駅周辺）のサンプルPDFを作成する';
    btnEl.onclick = () => {
      btnEl.onclick = null;
      executeLocationExport(DEMO_LOCATION.lat, DEMO_LOCATION.lng, true);
    };
  };

  return function runCurrentLocationExport({ reuseCachedCoords = false } = {}) {
    if (reuseCachedCoords && cachedCoords) {
      executeLocationExport(cachedCoords.lat, cachedCoords.lng, cachedCoords.isDemo);
      return;
    }

    if (!navigator.geolocation) {
      promptDemoLocationExport(
        'お使いのブラウザは位置情報取得に対応していません。現在地との誤認を防ぐため自動保存は行いませんが、下のボタンからデモ地点（大阪府柏原市・安堂駅周辺）のサンプルPDFを作成できます。',
      );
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
          promptDemoLocationExport(
            '有効な座標を取得できませんでした。下のボタンからデモ地点（大阪府柏原市・安堂駅周辺）のサンプルPDFを作成できます。',
          );
          return;
        }
        cachedCoords = { lat, lng, isDemo: false };
        executeLocationExport(lat, lng, false);
      },
      () => {
        promptDemoLocationExport(
          '位置情報の取得が許可されなかったかタイムアウトしました。ご自身の現在地と誤認しないよう自動保存は停止しています。下のボタンからデモ地点（大阪府柏原市・安堂駅周辺）のサンプルPDFを作成できます。',
        );
      },
      { enableHighAccuracy: true, timeout: 12000 },
    );
  };
}
