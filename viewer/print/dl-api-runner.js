// public/viewer/print/dl-api-runner.js

import { generateHazardMapDocument } from './print-api-engine.js';
import { formatCoord6 } from './print-api-params.js';
import { syncHistoryToReDownloadState } from './dl-share-ui.js';

const GROUP_DISPLAY_LABELS = {
  ALL: 'ALL（全代表ハザード・防災情報一括）',
  FLOOD: 'FLOOD（水害全般: 洪水・津波・高潮・内水）',
  LANDSLIDE: 'LANDSLIDE（土砂災害全般）',
  RIVER: 'RIVER（河川洪水・内水）',
  TORNADO: 'TORNADO（竜巻等の突風）',
  VOLCANO: 'VOLCANO（火山避難関連施設）',
};

export function updateDlBadge(badgeEl, { radiusMeters, paperSpec, isFixed = false }) {
  if (!badgeEl) return;
  const sCode = paperSpec.key.replace('_', '');
  const shortLabel = String(paperSpec.label || '').split(' (')[0];
  const suffix = isFixed ? '固定' : '指定';
  badgeEl.textContent = `R = ${radiusMeters}m / S = ${sCode}（${shortLabel}）${suffix}`;
}

export async function runApiParamsMode({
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
}) {
  updateDlBadge(badgeEl, {
    radiusMeters: apiParams.radiusMeters,
    paperSpec: apiParams.paperSpec,
    isFixed: false,
  });

  const dsLabels =
    apiParams.allowedDatasets && apiParams.allowedDatasets.size > 0
      ? Array.from(apiParams.allowedDatasets).map((id) => GROUP_DISPLAY_LABELS[id] || id)
      : [];

  const dsNote =
    dsLabels.length > 0
      ? `<br />• 対象カテゴリ: ${dsLabels.join(', ')}（＋避難施設・伝承碑・緊急輸送道路を自動重ね合わせ）`
      : '';

  const pinNote = apiParams.drawCenterPin === false ? '<br />• 中心押しピン: 非表示（pin=0）' : '';

  specBoxEl.innerHTML =
    `• 中心座標: lat=${formatCoord6(apiParams.lat)}, lng=${formatCoord6(apiParams.lng)}<br />` +
    `• 保証範囲: 東西南北 ${apiParams.radiusMeters}m（4R² = ${(4 * apiParams.radiusMeters ** 2).toLocaleString()}㎡）<br />` +
    `• 用紙・形式: ${apiParams.paperSpec.label} / ${apiParams.format.toUpperCase()}${dsNote}${pinNote}`;

  const dsArray = apiParams.allowedDatasets ? Array.from(apiParams.allowedDatasets) : null;

  shareCtrl.showSharePanel({
    lat: apiParams.lat,
    lng: apiParams.lng,
    S: apiParams.paperSpec.key,
    R: apiParams.radiusMeters,
    fmt: apiParams.format,
    datasets: dsArray,
    pin: apiParams.drawCenterPin,
  });

  const runApiGeneration = async () => {
    titleEl.textContent = 'ハザードマップを自動生成中';
    descEl.textContent =
      '指定された座標・範囲・用紙サイズで印刷用データを生成し、端末へ保存します。';
    btnEl.disabled = true;
    btnEl.textContent = '⏳ ハザードマップを生成中...';

    try {
      const result = await generateHazardMapDocument({
        lat: apiParams.lat,
        lng: apiParams.lng,
        R: apiParams.radiusMeters,
        S: apiParams.paperSpec,
        format: apiParams.format,
        multiplier: apiParams.multiplier,
        drawLegend: apiParams.drawLegend,
        drawCenterPin: apiParams.drawCenterPin,
        basemapId: apiParams.basemapId,
        allowedDatasets: apiParams.allowedDatasets,
        autoDownload: false,
        onProgress: updateProgress,
      });

      syncHistoryToReDownloadState({
        lat: apiParams.lat,
        lng: apiParams.lng,
        S: apiParams.paperSpec.key,
        R: apiParams.radiusMeters,
        fmt: apiParams.format,
        datasets: dsArray,
        pin: apiParams.drawCenterPin,
      });
      applyCompletedState(result, apiParams.format);
    } catch (err) {
      console.error('[dl-app] API generation failed:', err);
      statusEl.textContent = `❌ 生成エラー: ${err.message}`;
      btnEl.disabled = false;
      btnEl.textContent = '🔄 再試行する';
      btnEl.onclick = runApiGeneration;
    }
  };

  if (!apiParams.autoStart) {
    titleEl.textContent = '指定地点の再ダウンロード・共有';
    descEl.textContent =
      '下の「再ダウンロード用URLの共有」からリンクをコピーするか、ボタンを押して地図を保存できます。';
    btnEl.disabled = false;
    btnEl.textContent = `📥 この条件で保存する (${apiParams.format.toUpperCase()})`;
    btnEl.onclick = runApiGeneration;
    return;
  }

  await runApiGeneration();
}
