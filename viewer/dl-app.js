// public/viewer/dl-app.js

import { CitizenPanelController } from './citizen/citizen-ui-panels.js';
import { checkPrimaryOriginReachable } from './catalog/primary-origin-health.js';
import { DEMO_LOCATION } from './citizen/citizen-geo.js';
import { triggerDownload, isAppleTouchDevice } from './print/print-pdf.js';
import { parseHazardMapApiParams } from './print/print-api-engine.js';
import { buildReDownloadMeta, normalizeRadiusMeters } from './print/print-api-params.js';
import { mountShareAndManualControls } from './print/dl-share-ui.js';
import { runApiParamsMode } from './print/dl-api-runner.js';
import { createCurrentLocationRunner } from './print/dl-location-runner.js';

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
  const presetBtns = Array.from(document.querySelectorAll('#dl-radius-presets .dl-preset-btn'));

  const urlParams = new URLSearchParams(window.location.search);
  const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  const rawQueryR =
    hashParams.get('R') ?? hashParams.get('r') ?? urlParams.get('R') ?? urlParams.get('r');
  let selectedRadius = rawQueryR ? normalizeRadiusMeters(rawQueryR, 500) : 500;

  const syncPresetUi = (radiusMeters, paperLabel = 'A3L（A3横長）') => {
    selectedRadius = normalizeRadiusMeters(radiusMeters, 500);
    if (badgeEl) {
      badgeEl.textContent = `R = ${selectedRadius}m / S = ${paperLabel}`;
    }
    for (const btn of presetBtns) {
      const btnR = Number(btn.dataset.radius);
      btn.classList.toggle('active', btnR === selectedRadius);
    }
  };

  syncPresetUi(selectedRadius);

  const viewMapTopBtn = document.createElement('button');
  viewMapTopBtn.id = 'btn-dl-view-map';
  viewMapTopBtn.type = 'button';
  viewMapTopBtn.className = 'btn-dl-view-map hidden';
  viewMapTopBtn.textContent = '🗺️ 上記の設定で地図画面を見る';
  btnEl.insertAdjacentElement('afterend', viewMapTopBtn);

  let currentViewMapUrl = null;
  const syncTopViewMapButton = (metaParams) => {
    if (!metaParams) return;
    const meta = buildReDownloadMeta({
      ...metaParams,
      auto: false,
      utmSource: null,
      utmMedium: null,
      utmCampaign: null,
    });
    currentViewMapUrl = meta.fullUrl;
    viewMapTopBtn.classList.remove('hidden');
  };

  viewMapTopBtn.addEventListener('click', () => {
    if (currentViewMapUrl) {
      window.location.assign(currentViewMapUrl);
    }
  });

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

    if (result?.reDownloadMeta) {
      syncTopViewMapButton({
        lat: result.reDownloadMeta.lat,
        lng: result.reDownloadMeta.lng,
        S: result.reDownloadMeta.S,
        R: result.reDownloadMeta.R,
        fmt,
        datasets: result.reDownloadMeta.datasets,
        pin: result.reDownloadMeta.pin,
      });
    }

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

  const shareCtrl = mountShareAndManualControls(cardEl, linksEl);

  let apiParams = null;
  try {
    apiParams = parseHazardMapApiParams(urlParams, window.location.hash);
  } catch (err) {
    progressWrap.classList.add('active');
    statusEl.textContent = `パラメータエラー: ${err.message}`;
    return;
  }

  if (apiParams) {
    syncPresetUi(
      apiParams.radiusMeters,
      `${apiParams.paperSpec.key.replace('_', '')}（${String(apiParams.paperSpec.label || '').split(' (')[0]}）`,
    );

    const dsArray = apiParams.allowedDatasets ? Array.from(apiParams.allowedDatasets) : null;

    for (const btn of presetBtns) {
      btn.addEventListener('click', () => {
        const nextR = Number(btn.dataset.radius);
        if (!Number.isFinite(nextR)) return;
        const nextMeta = buildReDownloadMeta({
          lat: apiParams.lat,
          lng: apiParams.lng,
          S: apiParams.paperSpec.key,
          R: nextR,
          fmt: apiParams.format,
          datasets: dsArray,
          pin: apiParams.drawCenterPin,
          auto: true,
          utmSource: null,
          utmMedium: null,
          utmCampaign: null,
        });
        window.location.hash = nextMeta.query;
        window.location.reload();
      });
    }

    syncTopViewMapButton({
      lat: apiParams.lat,
      lng: apiParams.lng,
      S: apiParams.paperSpec.key,
      R: apiParams.radiusMeters,
      fmt: apiParams.format,
      datasets: dsArray,
      pin: apiParams.drawCenterPin,
    });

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

  const runCurrentLocationExport = createCurrentLocationRunner({
    titleEl,
    descEl,
    specBoxEl,
    btnEl,
    statusEl,
    shareCtrl,
    updateProgress,
    applyCompletedState,
    getSelectedRadius: () => selectedRadius,
    onRadiusSynced: (r) => syncPresetUi(r),
  });

  for (const btn of presetBtns) {
    btn.addEventListener('click', () => {
      const nextR = Number(btn.dataset.radius);
      if (!Number.isFinite(nextR)) return;
      syncPresetUi(nextR);
      runCurrentLocationExport({ reuseCachedCoords: true });
    });
  }

  btnEl.addEventListener('click', () => runCurrentLocationExport({ reuseCachedCoords: false }));
  runCurrentLocationExport({ reuseCachedCoords: false });
}

init();
