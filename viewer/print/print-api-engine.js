// public/viewer/print/print-api-engine.js

import { loadCatalog, loadAllDatasets } from '../catalog/catalog.js';
import { getJSTCptTs } from '../catalog/getJST.js';
import { loadQrCodeLib } from '../vendor/qrcode.mjs';
import { triggerDownload, buildSinglePagePdfFromJpeg } from './print-pdf.js';
import {
  resolveApiPaperSpec,
  normalizeRadiusMeters,
  normalizeOutputFormat,
  buildReDownloadMeta,
  computePaperViewportMetrics,
  parseHazardMapApiParams,
} from './print-api-params.js';
import {
  createOffscreenPaperMap,
  loadLayersIntoOffscreenMap,
  waitForMapIdleWithTimeout,
} from './print-api-renderer.js';
import {
  renderPrintFrameToCanvas,
  preloadPrintQrImage,
  preloadPrintSpriteBundle,
  collectVisiblePictogramIdsInFrame,
  collectVisibleLayerIdsInFrame,
  collectVisibleCodeListRanksInFrame,
} from './print-canvas.js';

export { parseHazardMapApiParams, resolveApiPaperSpec, normalizeRadiusMeters, buildReDownloadMeta };

async function encodeCanvasToOutputBlob(outCanvas, outW, outH, paperSpec, format, title) {
  const fmt = normalizeOutputFormat(format);
  if (fmt === 'png') {
    return new Promise((res) => outCanvas.toBlob(res, 'image/png'));
  }
  if (fmt === 'jpg') {
    return new Promise((res) => outCanvas.toBlob(res, 'image/jpeg', 0.92));
  }
  const jpegBlob = await new Promise((res) => outCanvas.toBlob(res, 'image/jpeg', 0.92));
  const jpegBytes = new Uint8Array(await jpegBlob.arrayBuffer());
  return buildSinglePagePdfFromJpeg(jpegBytes, outW, outH, paperSpec.wMm, paperSpec.hMm, title);
}

/**
 * 指定座標(lat, lng)・範囲R・用紙サイズSの地図データを生成し端末へ保存する
 */
export async function generateHazardMapDocument({
  lat,
  lng,
  R = 500,
  S = 'A3L',
  format = 'pdf',
  multiplier = 1.5,
  drawLegend = true,
  drawCenterPin = true,
  isDemoLocation = false,
  basemapId = 'pale',
  allowedDatasets = null,
  autoDownload = true,
  onProgress = () => {},
}) {
  const paperSpec = typeof S === 'object' && S?.wMm ? S : resolveApiPaperSpec(S);
  if (!paperSpec) {
    throw new Error(`未対応の用紙サイズです: ${S}`);
  }

  const normalizedFmt = normalizeOutputFormat(format);
  const radiusMeters = normalizeRadiusMeters(R, 500);
  const metrics = computePaperViewportMetrics(lat, lng, radiusMeters, paperSpec);
  const dsArray = allowedDatasets ? Array.from(allowedDatasets) : null;
  const reDownloadMeta = buildReDownloadMeta({
    lat,
    lng,
    S: paperSpec.key,
    R: radiusMeters,
    fmt: 'pdf',
    datasets: dsArray,
    pin: drawCenterPin,
  });

  onProgress(8, 'カタログと背景地図スタイルを準備しています...');

  const hostEl = document.createElement('div');
  hostEl.style.cssText = `position:fixed;left:-10000px;top:0;width:${metrics.cssWidth}px;height:${metrics.cssHeight}px;pointer-events:none;opacity:0;z-index:-1;`;
  document.body.appendChild(hostEl);

  let map = null;
  try {
    map = createOffscreenPaperMap({
      hostEl,
      lat,
      lng,
      zoom: metrics.zoom,
      multiplier,
      basemapId,
    });

    const [, catalogData, allDatasets, qrImage, spriteBundle] = await Promise.all([
      loadQrCodeLib().catch(() => null),
      loadCatalog().catch(() => ({ dictionary: {}, municipalities: {} })),
      loadAllDatasets().catch(() => []),
      preloadPrintQrImage(),
      drawLegend ? preloadPrintSpriteBundle() : Promise.resolve(null),
      new Promise((resolve) => map.once('load', resolve)),
    ]);

    onProgress(28, '対象エリアのハザードレイヤーを検索しています...');

    const activeLayers = await loadLayersIntoOffscreenMap({
      map,
      catalogData,
      allDatasets,
      extendedBBox: metrics.extendedBBox,
      allowedDatasets,
      onProgress,
    });

    onProgress(72, '地図タイルとハザード情報の描画完了を待機しています...');
    await waitForMapIdleWithTimeout(map, 25000);

    onProgress(84, '用紙サイズに合わせて高精細マップを合成しています...');

    const visibleSpriteIds = drawLegend
      ? collectVisiblePictogramIdsInFrame(map, hostEl, activeLayers)
      : null;
    const visibleLayerIds = drawLegend
      ? collectVisibleLayerIdsInFrame(map, hostEl, activeLayers)
      : null;
    const visibleCodeListRanks = drawLegend
      ? collectVisibleCodeListRanksInFrame(map, hostEl, activeLayers)
      : null;

    await new Promise((resolve) => {
      const timer = setTimeout(resolve, 400);
      map.once('render', () => {
        clearTimeout(timer);
        resolve();
      });
      map.triggerRepaint();
    });

    const mapCanvas = map.getCanvas();
    const metersPerOutputPixel = metrics.metersPerCssPx / multiplier;
    const { outCanvas, outW, outH } = await renderPrintFrameToCanvas({
      mapCanvas,
      frameEl: hostEl,
      multiplier: 1,
      drawLegend,
      drawCenterPin,
      isDemoLocation,
      activeLayers,
      qrImage,
      visibleSpriteIds,
      visibleLayerIds,
      visibleCodeListRanks,
      spriteBundle,
      metersPerOutputPixel,
      reDownloadMeta,
    });

    onProgress(94, `${normalizedFmt.toUpperCase()} ファイルをエンコードしています...`);

    const ts = getJSTCptTs();
    const fileName = `JapanHazardMap_${paperSpec.key}_${ts}.${normalizedFmt}`;
    const blob = await encodeCanvasToOutputBlob(
      outCanvas,
      outW,
      outH,
      paperSpec,
      normalizedFmt,
      fileName,
    );

    if (autoDownload) {
      triggerDownload(blob, fileName);
    }

    onProgress(100, 'ダウンロードを開始しました。');

    return {
      blob,
      fileName,
      outW,
      outH,
      paperSpec,
      radiusMeters,
      format: normalizedFmt,
      reDownloadMeta,
      activeLayerCount: activeLayers.size,
    };
  } finally {
    if (map) map.remove();
    hostEl.remove();
  }
}
