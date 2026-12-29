// public/viewer/print/dl-share-ui.js

import { getJSTCptTs } from '../catalog/getJST.js';
import { triggerDownload } from './print-pdf.js';
import { buildReDownloadMeta, resolveApiPaperSpec } from './print-api-params.js';
import {
  mountInAppBrowserBanner,
  syncHistoryToReDownloadState,
  renderQrDataUrl,
} from './dl-share-helpers.js';
import { buildManualParamsDetails } from './dl-manual-form.js';

export { syncHistoryToReDownloadState, renderQrDataUrl };

export function mountShareAndManualControls(cardEl, linksEl, { onManualSubmit = null } = {}) {
  mountInAppBrowserBanner(cardEl);

  const shareBox = document.createElement('div');
  shareBox.className = 'dl-share-box hidden';
  shareBox.innerHTML = `
    <div class="dl-share-title">🔗 再ダウンロード用QRコード・URLの共有</div>
    <div class="dl-qr-center-wrap">
      <div class="dl-qr-card">
        <img id="dl-share-qr-img" width="156" height="156" alt="再ダウンロード用QRコード (PDF版)" />
      </div>
      <p class="dl-qr-caption">📱 スマホカメラやQRリーダーで読み取ると同じPDFを保存できます（長押し保存可）</p>
      <button id="btn-save-qr-png" type="button">🖼️ QRコード画像を保存 (.png)</button>
    </div>
    <div class="dl-share-controls">
      <select id="share-fmt-select" aria-label="共有URLの保存形式">
        <option value="pdf" selected>PDF (.pdf)（印刷推奨）</option>
        <option value="png">PNG (.png)（高精細画像）</option>
        <option value="jpg">JPEG (.jpg)（軽量画像）</option>
      </select>
      <button id="btn-copy-share-url" type="button">📋 URLをコピー</button>
    </div>
    <input id="share-url-preview" type="text" readonly aria-label="共有URLプレビュー" />
    <p class="dl-share-note">
      ※URLには中心座標（緯度・経度）が含まれます。SNS等での公開時はご注意ください。<br />
      QR Code is a registered trademark of DENSO WAVE INC. Aichi, Japan.
    </p>
  `;

  const manualCtrl = buildManualParamsDetails({ prefix: 'manual', openByDefault: true });

  cardEl.insertBefore(shareBox, linksEl);
  cardEl.insertBefore(manualCtrl.details, linksEl);

  const qrImg = shareBox.querySelector('#dl-share-qr-img');
  const saveQrBtn = shareBox.querySelector('#btn-save-qr-png');
  const fmtSelect = shareBox.querySelector('#share-fmt-select');
  const copyBtn = shareBox.querySelector('#btn-copy-share-url');
  const previewInput = shareBox.querySelector('#share-url-preview');

  let currentCoords = null;
  let currentQrCanvas = null;

  const refreshShareUrl = () => {
    if (!currentCoords) return;
    const meta = buildReDownloadMeta({ ...currentCoords, fmt: fmtSelect.value, auto: true });
    previewInput.value = meta.fullUrl;
  };

  fmtSelect.addEventListener('change', refreshShareUrl);
  previewInput.addEventListener('focus', () => previewInput.select());

  saveQrBtn.addEventListener('click', () => {
    if (!currentCoords || !currentQrCanvas) return;
    const paperSpec = resolveApiPaperSpec(currentCoords.S);
    const paperKey = paperSpec ? paperSpec.key : String(currentCoords.S).toUpperCase();
    const qrFileName = `JapanHazardMap_QR_${paperKey}_${getJSTCptTs()}.png`;
    currentQrCanvas.toBlob((blob) => {
      if (blob) triggerDownload(blob, qrFileName);
    }, 'image/png');
  });

  copyBtn.addEventListener('click', async () => {
    if (!previewInput.value) return;
    try {
      await navigator.clipboard.writeText(previewInput.value);
      copyBtn.textContent = '✅ コピー完了';
      setTimeout(() => {
        copyBtn.textContent = '📋 URLをコピー';
      }, 2000);
    } catch {
      previewInput.select();
      document.execCommand('copy');
    }
  });

  manualCtrl.form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const vals = manualCtrl.readValues();
    const meta = buildReDownloadMeta({ ...vals, auto: true });
    if (typeof onManualSubmit === 'function') {
      await onManualSubmit(vals, meta);
    } else {
      window.location.assign(`${window.location.pathname}?${meta.query}`);
    }
  });

  return {
    async showSharePanel({ lat, lng, S, R, fmt = 'pdf', datasets = null, pin = true }) {
      currentCoords = { lat, lng, S, R, datasets, pin: pin !== false };
      fmtSelect.value = ['pdf', 'png', 'jpg'].includes(fmt) ? fmt : 'pdf';
      refreshShareUrl();
      manualCtrl.writeValues({
        lat,
        lng,
        S,
        R,
        fmt: fmtSelect.value,
        datasets,
        pin: pin !== false,
      });

      const pdfMeta = buildReDownloadMeta({
        lat,
        lng,
        S,
        R,
        fmt: 'pdf',
        datasets,
        pin: pin !== false,
        auto: true,
        utmSource: 'qr',
        utmMedium: 'modal',
        utmCampaign: 'redownload',
      });
      const rendered = await renderQrDataUrl(pdfMeta.fullUrl, 360, 28);

      if (rendered) {
        currentQrCanvas = rendered.canvas;
        await new Promise((resolve) => {
          qrImg.onload = resolve;
          qrImg.onerror = resolve;
          qrImg.src = rendered.dataUrl;
          if (qrImg.complete && qrImg.naturalWidth > 0) resolve();
        });
      }

      shareBox.classList.remove('hidden');
    },
  };
}
