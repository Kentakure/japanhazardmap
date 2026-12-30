// public/viewer/print/print-manual-panel.js

import {
  normalizeCoord6,
  normalizeRadiusMeters,
  resolveApiPaperSpec,
  buildReDownloadMeta,
  normalizeDatasetList,
} from './print-api-params.js';
import { buildManualParamsDetails } from './dl-manual-form.js';
import { applyParamsToPrintFrame } from './print-manual-apply.js';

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

  const sharedContext = {
    map,
    frameEl,
    formatSelect,
    statusEl,
    layerController,
    manualCtrl,
  };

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
    const parsedDs = normalizeDatasetList(raw.datasets);

    return applyParamsToPrintFrame({
      ...sharedContext,
      lat,
      lng,
      paperSpec,
      radiusMeters,
      rawFmt: raw.fmt,
      parsedDs,
      shouldPin: raw.pin !== false,
    });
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
    async applyApiParamsToFrame(apiParams) {
      const parsedDs = apiParams.allowedDatasets ? Array.from(apiParams.allowedDatasets) : [];
      return applyParamsToPrintFrame({
        ...sharedContext,
        lat: apiParams.lat,
        lng: apiParams.lng,
        paperSpec: apiParams.paperSpec,
        radiusMeters: apiParams.radiusMeters,
        rawFmt: apiParams.format,
        parsedDs,
        shouldPin: apiParams.drawCenterPin !== false,
        scaleMultiplier: apiParams.multiplier,
        shouldLegend: apiParams.drawLegend,
      });
    },
  };
}
