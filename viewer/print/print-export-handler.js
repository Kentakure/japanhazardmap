// public/viewer/print/print-export-handler.js

import { getJSTCptTs } from '../catalog/getJST.js';
import { loadQrCodeLib } from '../vendor/qrcode.mjs';
import { triggerDownload, buildSinglePagePdfFromJpeg } from './print-pdf.js';
import { buildReDownloadMeta } from './print-api-params.js';
import { extractShareDatasetsFromLayers } from './hazard-dataset-filter.js';
import { waitForMapIdleWithTimeout } from './print-api-renderer.js';
import {
  renderPrintFrameToCanvas,
  preloadPrintQrImage,
  preloadPrintSpriteBundle,
  collectVisiblePictogramIdsInFrame,
  collectVisibleLayerIdsInFrame,
  collectVisibleCodeListRanksInFrame,
} from './print-canvas.js';

function waitForNextRenderSafe(map, timeoutMs = 400) {
  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      resolve();
    };
    const timer = setTimeout(finish, timeoutMs);
    map.once('render', () => {
      clearTimeout(timer);
      finish();
    });
    map.triggerRepaint();
  });
}

export function createFrameExportHandler({
  map,
  frameEl,
  scaleInput,
  formatSelect,
  drawLegendChk,
  drawCenterPinChk,
  frameCtrl,
  progressCtrl,
  layerController,
  onExportCompleted = null,
}) {
  let isExporting = false;

  return async function handleExport() {
    if (isExporting) return;
    isExporting = true;

    let finalMessage = '';
    const mapErrors = [];
    const onMapError = (e) => {
      if (e?.error) mapErrors.push(e.error);
    };
    map.on('error', onMapError);

    try {
      await progressCtrl.start('QRコード・ピクトグラム素材を読み込んでいます...');

      const paperKey = frameCtrl.getCurrentPaperKey();
      const spec = frameCtrl.getCurrentPaperSpec();
      const multiplier = Math.min(4, Math.max(0.5, Number(scaleInput.value) || 1));
      const format = formatSelect.value;
      const shouldDrawLegend = Boolean(drawLegendChk?.checked);
      const shouldDrawCenterPin = drawCenterPinChk ? Boolean(drawCenterPinChk.checked) : true;
      const compactDatasets = extractShareDatasetsFromLayers(
        layerController.activeLayers,
        layerController.requestedDatasets,
      );

      const [, qrImage, spriteBundle] = await Promise.all([
        loadQrCodeLib().catch(() => null),
        preloadPrintQrImage(),
        shouldDrawLegend ? preloadPrintSpriteBundle() : Promise.resolve(null),
      ]);

      await progressCtrl.update(25, '地図タイルと全ハザードレイヤーの描画完了を待機しています...');

      const idleCompleted = await waitForMapIdleWithTimeout(map, 12000);
      const tileLoadWarning = !idleCompleted || mapErrors.length > 0;
      const effectiveLegend = shouldDrawLegend || tileLoadWarning;

      await progressCtrl.update(45, '赤枠内の地物・凡例項目を解析しています...');

      const visibleSpriteIds = effectiveLegend
        ? collectVisiblePictogramIdsInFrame(map, frameEl, layerController.activeLayers)
        : null;
      const visibleLayerIds = effectiveLegend
        ? collectVisibleLayerIdsInFrame(map, frameEl, layerController.activeLayers)
        : null;
      const visibleCodeListRanks = effectiveLegend
        ? collectVisibleCodeListRanksInFrame(map, frameEl, layerController.activeLayers)
        : null;

      await progressCtrl.update(60, '指定倍率で高精細キャンバスを生成・合成しています...');

      await waitForNextRenderSafe(map, 400);

      const mapCanvas = map.getCanvas();
      const mapRect = mapCanvas.getBoundingClientRect();
      const frameRect = frameEl.getBoundingClientRect();
      const cssToCanvasRatio = mapCanvas.width / mapRect.width;

      const frameCenter = map.unproject([
        frameRect.left + frameRect.width / 2 - mapRect.left,
        frameRect.top + frameRect.height / 2 - mapRect.top,
      ]);
      const centerLatRad = (frameCenter.lat * Math.PI) / 180;
      const metersPerCssPx = (156543.03392 * Math.cos(centerLatRad)) / Math.pow(2, map.getZoom());
      const metersPerOutputPixel = metersPerCssPx / (cssToCanvasRatio * multiplier);

      const shortSideCssPx = Math.min(frameRect.width, frameRect.height);
      const estimatedRadiusM = (shortSideCssPx * metersPerCssPx) / 2;
      const reDownloadMeta = buildReDownloadMeta({
        lat: frameCenter.lat,
        lng: frameCenter.lng,
        S: paperKey,
        R: estimatedRadiusM,
        fmt: 'pdf',
        datasets: compactDatasets,
        pin: shouldDrawCenterPin,
      });

      const { outCanvas, outW, outH } = await renderPrintFrameToCanvas({
        mapCanvas,
        frameEl,
        multiplier,
        drawLegend: effectiveLegend,
        drawCenterPin: shouldDrawCenterPin,
        tileLoadWarning,
        activeLayers: layerController.activeLayers,
        qrImage,
        visibleSpriteIds,
        visibleLayerIds,
        visibleCodeListRanks,
        spriteBundle,
        metersPerOutputPixel,
        reDownloadMeta,
      });

      await progressCtrl.update(82, `${format.toUpperCase()} ファイルをエンコードしています...`);

      const ts = getJSTCptTs();
      const baseName = `JapanHazardMap_${paperKey}_${ts}`;
      let outputBlob;
      let outputFileName;

      if (format === 'png') {
        outputBlob = await new Promise((res) => outCanvas.toBlob(res, 'image/png'));
        outputFileName = `${baseName}.png`;
      } else if (format === 'jpeg') {
        outputBlob = await new Promise((res) => outCanvas.toBlob(res, 'image/jpeg', 0.92));
        outputFileName = `${baseName}.jpg`;
      } else {
        outputFileName = `${baseName}.pdf`;
        const jpegBlob = await new Promise((res) => outCanvas.toBlob(res, 'image/jpeg', 0.92));
        const jpegBytes = new Uint8Array(await jpegBlob.arrayBuffer());
        outputBlob = buildSinglePagePdfFromJpeg(
          jpegBytes,
          outW,
          outH,
          spec.wMm,
          spec.hMm,
          outputFileName,
        );
      }

      await progressCtrl.update(100, '完成しました！ダウンロードを開始します...');
      finalMessage = tileLoadWarning
        ? `⚠️ 一部データの読込に失敗・タイムアウトしました（欠落の可能性があります）: ${spec.label}`
        : `出力完了: ${spec.label} (${outW}×${outH}px / ${format.toUpperCase()} / レイヤー${layerController.activeLayers.size}件)`;

      progressCtrl.finish(finalMessage);

      if (reDownloadMeta && typeof onExportCompleted === 'function') {
        await onExportCompleted({
          blob: outputBlob,
          fileName: outputFileName,
          outW,
          outH,
          lat: reDownloadMeta.lat,
          lng: reDownloadMeta.lng,
          S: reDownloadMeta.S,
          R: reDownloadMeta.R,
          fmt: format === 'jpeg' ? 'jpg' : format,
          datasets: compactDatasets,
          pin: shouldDrawCenterPin,
        });
      }

      triggerDownload(outputBlob, outputFileName);
    } catch (err) {
      console.error('[print-app] Export failed:', err);
      finalMessage = `出力エラー: ${err.message}`;
      progressCtrl.finish(finalMessage);
    } finally {
      map.off('error', onMapError);
      isExporting = false;
    }
  };
}
