// public/viewer/print-app.js

import { ViewerMap } from './map/map.js';
import { CitizenPanelController } from './citizen/citizen-ui-panels.js';
import { checkPrimaryOriginReachable } from './catalog/primary-origin-health.js';
import { PrintLayerOverlayController } from './print/print-layers.js';
import { createPrintFrameController } from './print/print-frame-layout.js';
import { createExportProgressController } from './print/print-export-progress.js';
import { parseHazardMapApiParams } from './print/print-api-engine.js';
import { createFrameExportHandler } from './print/print-export-handler.js';
import { createPrintShareModalController } from './print/print-share-modal.js';
import { mountPrintManualParamsPanel } from './print/print-manual-panel.js';
import { createFrameCenterPinPreviewElement } from './print/print-center-pin.js';
import { formatCoord6 } from './print/print-api-params.js';

async function init() {
  await checkPrimaryOriginReachable();
  new CitizenPanelController();

  const isPrintPage =
    window.location.pathname.startsWith('/print') ||
    window.location.pathname.startsWith('/japanhazardmap/print');

  const viewerMap = new ViewerMap('map', {
    center: [135.626024, 34.581217],
    zoom: isPrintPage ? 14 : 13,
    ...(isPrintPage ? { minZoom: 11 } : {}),
    preserveDrawingBuffer: true,
  });

  const map = await viewerMap.initialize();

  const mainEl = document.getElementById('main');
  const drawerEl = document.getElementById('layer-drawer');
  const frameEl = document.getElementById('print-frame');
  const scaleInput = document.getElementById('scale-input');
  const formatSelect = document.getElementById('format-select');
  const drawLegendChk = document.getElementById('chk-draw-legend');
  const drawCenterPinChk = document.getElementById('chk-draw-center-pin');
  const previewCenterPinChk = document.getElementById('chk-preview-center-pin');
  const coordsTextEl = document.getElementById('frame-center-coords-text');
  const copyCoordsBtn = document.getElementById('btn-copy-frame-coords');
  const exportBtn = document.getElementById('btn-export');
  const statusEl = document.getElementById('status-text');

  // 赤枠中央に薄い U+1F4CD プレビューを表示（デフォルトON・チェックボックスで切替可）
  const centerPinPreviewEl = createFrameCenterPinPreviewElement();
  frameEl.appendChild(centerPinPreviewEl);
  if (previewCenterPinChk) {
    centerPinPreviewEl.classList.toggle('hidden', !previewCenterPinChk.checked);
    previewCenterPinChk.addEventListener('change', () => {
      centerPinPreviewEl.classList.toggle('hidden', !previewCenterPinChk.checked);
    });
  }

  // 赤枠の中心座標（小数点第6位）を常時リアルタイム更新
  const syncFrameCenterCoords = () => {
    if (!coordsTextEl) return;
    const mapRect = map.getCanvas().getBoundingClientRect();
    const frameRect = frameEl.getBoundingClientRect();
    if (frameRect.width <= 0 || frameRect.height <= 0) return;
    const center = map.unproject([
      frameRect.left + frameRect.width / 2 - mapRect.left,
      frameRect.top + frameRect.height / 2 - mapRect.top,
    ]);
    coordsTextEl.textContent = `中心: lat=${formatCoord6(center.lat)}, lng=${formatCoord6(center.lng)}`;
  };
  map.on('move', syncFrameCenterCoords);
  window.addEventListener('resize', syncFrameCenterCoords);
  requestAnimationFrame(syncFrameCenterCoords);

  if (copyCoordsBtn && coordsTextEl) {
    copyCoordsBtn.addEventListener('click', async () => {
      const text = coordsTextEl.textContent.replace(/^中心:\s*/, '');
      try {
        await navigator.clipboard.writeText(text);
        copyCoordsBtn.textContent = '✅ 完了';
        setTimeout(() => {
          copyCoordsBtn.textContent = '📋 コピー';
        }, 1500);
      } catch {}
    });
  }

  const layerController = new PrintLayerOverlayController({ map, frameEl, statusEl });
  await layerController.initialize();

  const floatingExportBtn = document.createElement('button');
  floatingExportBtn.id = 'btn-floating-export';
  floatingExportBtn.type = 'button';
  floatingExportBtn.className = 'hidden';
  mainEl.appendChild(floatingExportBtn);

  const frameCtrl = createPrintFrameController({
    mainEl,
    drawerEl,
    frameEl,
    exportBtn,
    floatingExportBtn,
  });

  const progressCtrl = createExportProgressController({
    mainEl,
    exportBtn,
    floatingExportBtn,
    statusEl,
  });

  const shareModalCtrl = createPrintShareModalController();

  let manualPanelCtrl = null;
  const handleExport = createFrameExportHandler({
    map,
    frameEl,
    scaleInput,
    formatSelect,
    drawLegendChk,
    drawCenterPinChk,
    frameCtrl,
    progressCtrl,
    layerController,
    onExportCompleted: async (info) => {
      manualPanelCtrl?.syncFromCurrentFrame(
        info.lat,
        info.lng,
        info.S,
        info.R,
        info.fmt,
        info.datasets,
        info.pin,
      );
      await shareModalCtrl.open(info);
    },
  });

  manualPanelCtrl = mountPrintManualParamsPanel({
    map,
    frameEl,
    formatSelect,
    statusEl,
    layerController,
    onTriggerExport: handleExport,
  });

  try {
    const apiParams = parseHazardMapApiParams(new URLSearchParams(window.location.search));
    if (apiParams && manualPanelCtrl) {
      await progressCtrl.start('指定パラメータの地図とハザードレイヤーを読み込んでいます...');
      await progressCtrl.update(20, '地図の表示範囲と対象レイヤーを画面に反映しています...');
      await manualPanelCtrl.applyApiParamsToFrame(apiParams);

      // レイヤーの非同期チェックボックス処理とタイル描画完了を待機
      await new Promise((resolve) => {
        const timer = setTimeout(resolve, 6000);
        const checkReady = () => {
          const pending = document.querySelectorAll(
            '#print-layers-list input[type="checkbox"]:disabled',
          ).length;
          if (pending === 0 && map.loaded() && map.areTilesLoaded() && !map.isMoving()) {
            clearTimeout(timer);
            clearInterval(poller);
            resolve();
          }
        };
        const poller = setInterval(checkReady, 250);
        checkReady();
      });

      if (apiParams.autoStart) {
        await handleExport();
      } else {
        progressCtrl.finish(
          `地図表示完了: ${apiParams.paperSpec.label} / R=${apiParams.radiusMeters}m（フレーム外の周辺地域も操作できます）`,
        );
      }
    }
  } catch (err) {
    progressCtrl.finish(`APIパラメータエラー: ${err.message}`);
  }

  exportBtn.addEventListener('click', handleExport);
  floatingExportBtn.addEventListener('click', handleExport);
}

init();
