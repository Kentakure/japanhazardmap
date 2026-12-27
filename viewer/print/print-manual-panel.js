// public/viewer/print/print-manual-panel.js

import {
  normalizeCoord6,
  normalizeRadiusMeters,
  resolveApiPaperSpec,
  buildReDownloadMeta,
  normalizeDatasetList,
} from './print-api-params.js';
import { buildManualParamsDetails } from './dl-manual-form.js';
import { getPrintFrameBBox } from './print-frame-geo.js';

export function mountPrintManualParamsPanel({
  map,
  frameEl,
  formatSelect,
  statusEl,
  layerController,
  onTriggerExport,
}) {
  const coordsBox = document.getElementById('frame-center-coords-box');
  const legendLabel = document.getElementById('chk-draw-legend')?.closest('label');
  const printTabPanel = document.getElementById('tab-panel-print');
  const hostSection = coordsBox?.parentElement || legendLabel?.parentElement || printTabPanel;
  if (!hostSection) return null;

  const manualCtrl = buildManualParamsDetails({
    prefix: 'print-manual',
    summaryText: '⌨️ 【manual download parameters】を入力してプレビュー・保存',
    descriptionHtml:
      '紙面右下の <strong>【re-download parameters】</strong> を入力・貼り付けし、「赤枠にプレビュー反映」で地図位置と用紙枠を同期、またはそのまま保存できます（緯度経度は小数点第6位まで対応）。',
    submitLabel: '📥 パラメータ指定でダウンロード',
    includePreviewBtn: true,
    openByDefault: false,
  });

  manualCtrl.details.classList.add('print-manual-box');
  hostSection.appendChild(manualCtrl.details);

  const applyPreviewFromInputs = async () => {
    const raw = manualCtrl.readValues();
    const lat = normalizeCoord6(raw.lat);
    const lng = normalizeCoord6(raw.lng);
    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lng) ||
      lat < -90 ||
      lat > 90 ||
      lng < -180 ||
      lng > 180
    ) {
      if (statusEl) statusEl.textContent = '緯度(lat)・経度(lng)を正しく入力してください。';
      return null;
    }

    const paperSpec = resolveApiPaperSpec(raw.S) || resolveApiPaperSpec('A3L');
    const radiusMeters = normalizeRadiusMeters(raw.R, 500);
    const fmt = raw.fmt === 'jpg' ? 'jpeg' : raw.fmt;
    const parsedDs = normalizeDatasetList(raw.datasets);
    const dsList = parsedDs.length > 0 ? parsedDs : ['ALL'];
    const shouldPin = raw.pin !== false;

    // 1. 用紙ラジオボタン・保存形式・押しピンチェックボックスを同期
    const radio = document.querySelector(`input[name="paper"][value="${paperSpec.key}"]`);
    if (radio && !radio.checked) {
      radio.checked = true;
      radio.dispatchEvent(new Event('change', { bubbles: true }));
    }
    if (formatSelect && [...formatSelect.options].some((o) => o.value === fmt)) {
      formatSelect.value = fmt;
    }
    const drawPinChk = document.getElementById('chk-draw-center-pin');
    if (drawPinChk && drawPinChk.checked !== shouldPin) {
      drawPinChk.checked = shouldPin;
      drawPinChk.dispatchEvent(new Event('change', { bubbles: true }));
    }

    manualCtrl.writeValues({
      lat,
      lng,
      S: paperSpec.key,
      R: radiusMeters,
      fmt: raw.fmt,
      datasets: parsedDs,
      pin: shouldPin,
    });

    // 2. 赤枠サイズに合わせてズームレベルを逆算し地図中心を移動（URL遷移なし）
    await new Promise((r) => requestAnimationFrame(r));
    const frameRect = frameEl.getBoundingClientRect();
    const shortSidePx = Math.max(120, Math.min(frameRect.width, frameRect.height));
    const latRad = (lat * Math.PI) / 180;
    const metersPerCssPx = (2 * radiusMeters) / shortSidePx;
    const targetZoom = Math.max(
      11,
      Math.min(18, Math.log2((156543.03392 * Math.cos(latRad)) / metersPerCssPx)),
    );

    map.jumpTo({ center: [lng, lat], zoom: targetZoom });

    // 3. 赤枠内のレイヤーを自動検索（datasets指定時は該当カテゴリ＋支援レイヤーを自動チェック）
    if (layerController) {
      layerController.requestedDatasets = dsList.length > 0 ? dsList : null;
      await new Promise((r) => map.once('idle', r));
      const frameBBox = getPrintFrameBBox(map, frameEl);
      await layerController._loadLayersForBBox(
        frameBBox,
        () => `プレビュー範囲 (lat=${lat.toFixed(6)}, lng=${lng.toFixed(6)} / R=${radiusMeters}m)`,
        { autoSelectDatasets: dsList.length > 0 ? new Set(dsList) : null },
      );
    }

    if (statusEl) {
      statusEl.textContent = `プレビュー反映完了: lat=${lat.toFixed(6)}, lng=${lng.toFixed(6)} / ${paperSpec.label} / R=${radiusMeters}m`;
    }
    return { lat, lng, paperSpec, radiusMeters, dsList };
  };

  manualCtrl.previewBtn?.addEventListener('click', () => {
    applyPreviewFromInputs();
  });

  manualCtrl.form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const applied = await applyPreviewFromInputs();
    if (!applied) return;
    if (typeof onTriggerExport === 'function') {
      await onTriggerExport();
    } else {
      const meta = buildReDownloadMeta({ ...manualCtrl.readValues(), auto: true });
      window.location.assign(`${window.location.pathname}?${meta.query}`);
    }
  });

  return {
    syncFromCurrentFrame(lat, lng, paperKey, radiusMeters, fmt, datasets = null, pin = true) {
      manualCtrl.writeValues({ lat, lng, S: paperKey, R: radiusMeters, fmt, datasets, pin });
    },
  };
}
