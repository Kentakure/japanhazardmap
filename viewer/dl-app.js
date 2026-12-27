// public/viewer/dl-app.js

import { CitizenPanelController } from './citizen/citizen-ui-panels.js';
import { checkPrimaryOriginReachable } from './catalog/primary-origin-health.js';
import { triggerDownload, isAppleTouchDevice } from './print/print-pdf.js';
import { parseHazardMapApiParams, generateHazardMapDocument } from './print/print-api-engine.js';
import { formatCoord6 } from './print/print-api-params.js';
import { syncHistoryToReDownloadState, mountShareAndManualControls } from './print/dl-share-ui.js';
import { runApiParamsMode } from './print/dl-api-runner.js';

const DEMO_LOCATION = {
  name: '大阪府柏原市・安堂駅周辺（デモ地点）',
  lat: 34.581217,
  lng: 135.626024,
};

async function init() {
  await checkPrimaryOriginReachable();
  new CitizenPanelController();

  const cardEl = document.querySelector('.dl-card');
  const badgeEl = cardEl?.querySelector('.dl-badge');
  const linksEl = document.querySelector('.dl-links');
  const titleEl = document.getElementById('dl-title');
  const descEl = document.getElementById('dl-desc');
  const specBoxEl = document.getElementById('dl-spec-box');
  const btnEl = document.getElementById('btn-dl-now');
  const progressWrap = document.getElementById('progress-wrap');
  const progressBar = document.getElementById('progress-bar');
  const statusEl = document.getElementById('dl-status');

  const isIosSafariPdf = (fmt) => isAppleTouchDevice() && fmt === 'pdf';

  const updateProgress = (pct, msg) => {
    progressWrap.classList.add('active');
    progressBar.style.width = `${Math.max(0, Math.min(100, pct))}%`;
    statusEl.textContent = `[${Math.round(pct)}%] ${msg}`;
  };

  let lastBlob = null;
  let lastFileName = null;

  const reDownload = () => {
    if (lastBlob && lastFileName) {
      triggerDownload(lastBlob, lastFileName);
    }
  };

  const applyCompletedState = (result, fmt, { isDemo = false } = {}) => {
    lastBlob = result.blob;
    lastFileName = result.fileName;
    titleEl.textContent = isDemo ? 'デモ地点のハザードマップ作成完了' : 'ハザードマップの作成完了';
    btnEl.disabled = false;
    btnEl.onclick = reDownload;

    const demoNote = isDemo
      ? `（※位置情報が未許可のため ${DEMO_LOCATION.name} で作成しました）`
      : '';

    if (isIosSafariPdf(fmt)) {
      statusEl.textContent = `✅ 準備完了: ${result.fileName} (${result.outW}×${result.outH}px / レイヤー${result.activeLayerCount}件) — 上の赤いボタンを押すとPDFが開きます。${demoNote}`;
      btnEl.textContent = '📄 生成されたPDFを開く・保存する';
    } else {
      triggerDownload(result.blob, result.fileName);
      statusEl.textContent = `✅ 端末に保存しました: ${result.fileName} (${result.outW}×${result.outH}px / レイヤー${result.activeLayerCount}件)${demoNote}`;
      btnEl.textContent = '📥 もう一度ダウンロードする';
    }
  };

  const shareCtrl = mountShareAndManualControls(cardEl, linksEl, {
    onManualSubmit: async (_vals, meta) => {
      try {
        const nextParams = parseHazardMapApiParams(new URLSearchParams(meta.query));
        if (!nextParams) return;
        cardEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        await runApiParamsMode({
          apiParams: nextParams,
          badgeEl,
          titleEl,
          descEl,
          specBoxEl,
          btnEl,
          statusEl,
          shareCtrl,
          updateProgress,
          applyCompletedState,
        });
      } catch (err) {
        progressWrap.classList.add('active');
        statusEl.textContent = `パラメータエラー: ${err.message}`;
      }
    },
  });

  let apiParams = null;
  try {
    apiParams = parseHazardMapApiParams(new URLSearchParams(window.location.search));
  } catch (err) {
    progressWrap.classList.add('active');
    statusEl.textContent = `パラメータエラー: ${err.message}`;
    return;
  }

  if (apiParams) {
    await runApiParamsMode({
      apiParams,
      badgeEl,
      titleEl,
      descEl,
      specBoxEl,
      btnEl,
      statusEl,
      shareCtrl,
      updateProgress,
      applyCompletedState,
    });
    return;
  }

  const executeLocationExport = async (lat, lng, isDemo = false) => {
    const coordLabel = isDemo
      ? `${DEMO_LOCATION.name} / lat=${formatCoord6(lat)}, lng=${formatCoord6(lng)}`
      : `lat=${formatCoord6(lat)}, lng=${formatCoord6(lng)}`;

    specBoxEl.innerHTML =
      `• 取得座標: ${coordLabel}<br />` +
      `• 出力範囲: 中心から東西南北 500m（4R² = 1,000,000㎡ 保証）<br />` +
      `• 用紙設定: A3 横長（420mm × 297mm / コンビニ印刷実寸PDF）`;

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
        autoDownload: false,
        onProgress: updateProgress,
      });

      syncHistoryToReDownloadState({ lat, lng, S: 'A3L', R: 500, fmt: 'pdf' });
      shareCtrl.showSharePanel({ lat, lng, S: 'A3L', R: 500, fmt: 'pdf' });
      applyCompletedState(result, 'pdf', { isDemo });
    } catch (err) {
      console.error('[dl-app] Geolocation export failed:', err);
      statusEl.textContent = `❌ 生成エラー: ${err.message}`;
      btnEl.disabled = false;
      btnEl.textContent = '📍 再試行する';
    }
  };

  const runCurrentLocationExport = () => {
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

  btnEl.addEventListener('click', runCurrentLocationExport);
  runCurrentLocationExport();
}

init();
