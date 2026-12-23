// public/viewer/print/print-export-handler.js

import { getJSTCptTs } from '../catalog/getJST.js';
import { triggerDownload, buildSinglePagePdfFromJpeg } from './print-pdf.js';
import { buildReDownloadMeta } from './print-api-params.js';
import { extractShareDatasetsFromLayers } from './hazard-dataset-filter.js';
import {
  renderPrintFrameToCanvas,
  preloadPrintQrImage,
  preloadPrintSpriteBundle,
  collectVisiblePictogramIdsInFrame,
  collectVisibleLayerIdsInFrame,
  collectVisibleCodeListRanksInFrame,
} from './print-canvas.js';

export function createFrameExportHandler({
  map,
  frameEl,
  scaleInput,
  formatSelect,
  drawLegendChk,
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

    try {
      await progressCtrl.start('QRコード・ピクトグラム素材を読み込んでいます...');

      const paperKey = frameCtrl.getCurrentPaperKey();
      const spec = frameCtrl.getCurrentPaperSpec();
      const multiplier = Math.min(4, Math.max(0.5, Number(scaleInput.value) || 1));
      const format = formatSelect.value;
      const shouldDrawLegend = Boolean(drawLegendChk?.checked);
      const compactDatasets = extractShareDatasetsFromLayers(
        layerController.activeLayers,
        layerController.requestedDatasets,
      );

      const [qrImage, spriteBundle] = await Promise.all([
        preloadPrintQrImage(),
        shouldDrawLegend ? preloadPrintSpriteBundle() : Promise.resolve(null),
      ]);

      await progressCtrl.update(25, '地図タイルと全ハザードレイヤーの描画完了を待機しています...');

      if (!map.loaded() || map.isMoving()) {
        await new Promise((resolve) => map.once('idle', resolve));
      }

      await progressCtrl.update(45, '赤枠内の地物・凡例項目を解析しています...');

      const visibleSpriteIds = shouldDrawLegend
        ? collectVisiblePictogramIdsInFrame(map, frameEl, layerController.activeLayers)
        : null;
      const visibleLayerIds = shouldDrawLegend
        ? collectVisibleLayerIdsInFrame(map, frameEl, layerController.activeLayers)
        : null;
      const visibleCodeListRanks = shouldDrawLegend
        ? collectVisibleCodeListRanksInFrame(map, frameEl, layerController.activeLayers)
        : null;

      await progressCtrl.update(60, '指定倍率で高精細キャンバスを生成・合成しています...');

      let exportMeta = null;

      const { outCanvas, outW, outH } = await new Promise((resolve) => {
        map.once('render', () => {
          const mapCanvas = map.getCanvas();
          const mapRect = mapCanvas.getBoundingClientRect();
          const frameRect = frameEl.getBoundingClientRect();
          const cssToCanvasRatio = mapCanvas.width / mapRect.width;

          const frameCenter = map.unproject([
            frameRect.left + frameRect.width / 2 - mapRect.left,
            frameRect.top + frameRect.height / 2 - mapRect.top,
          ]);
          const centerLatRad = (frameCenter.lat * Math.PI) / 180;
          const metersPerCssPx =
            (156543.03392 * Math.cos(centerLatRad)) / Math.pow(2, map.getZoom());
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
          });
          exportMeta = reDownloadMeta;

          resolve(
            renderPrintFrameToCanvas({
              mapCanvas,
              frameEl,
              multiplier,
              drawLegend: shouldDrawLegend,
              activeLayers: layerController.activeLayers,
              qrImage,
              visibleSpriteIds,
              visibleLayerIds,
              visibleCodeListRanks,
              spriteBundle,
              metersPerOutputPixel,
              reDownloadMeta,
            }),
          );
        });
        map.triggerRepaint();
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
      triggerDownload(outputBlob, outputFileName);

      finalMessage = `出力完了: ${spec.label} (${outW}×${outH}px / ${format.toUpperCase()} / レイヤー${layerController.activeLayers.size}件)`;

      if (exportMeta && typeof onExportCompleted === 'function') {
        onExportCompleted({
          fileName: outputFileName,
          outW,
          outH,
          lat: exportMeta.lat,
          lng: exportMeta.lng,
          S: exportMeta.S,
          R: exportMeta.R,
          fmt: format === 'jpeg' ? 'jpg' : format,
          datasets: compactDatasets,
        });
      }
    } catch (err) {
      console.error('[print-app] Export failed:', err);
      finalMessage = `出力エラー: ${err.message}`;
    } finally {
      progressCtrl.finish(finalMessage);
      isExporting = false;
    }
  };
}
