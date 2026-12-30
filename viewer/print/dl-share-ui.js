// public/viewer/print/dl-share-ui.js

import { getJSTCptTs } from '../catalog/getJST.js';
import { triggerDownload } from './print-pdf.js';
import { buildReDownloadMeta, resolveApiPaperSpec, normalizeCoord6 } from './print-api-params.js';
import {
  mountInAppBrowserBanner,
  syncHistoryToReDownloadState,
  renderQrDataUrl,
} from './dl-share-helpers.js';
import { buildManualParamsDetails } from './dl-manual-form.js';
import { createDlShareBoxDom } from './dl-share-dom.js';

export { syncHistoryToReDownloadState, renderQrDataUrl };

export function mountShareAndManualControls(cardEl, linksEl, { onManualSubmit = null } = {}) {
  mountInAppBrowserBanner(cardEl);

  const { shareBox, qrImg, saveQrBtn, fmtSelect, copyBtn, previewInput } = createDlShareBoxDom();
  const manualCtrl = buildManualParamsDetails({ prefix: 'manual', openByDefault: true });

  cardEl.insertBefore(shareBox, linksEl);
  cardEl.insertBefore(manualCtrl.details, linksEl);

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
    const meta = buildReDownloadMeta({
      ...vals,
      auto: true,
      utmSource: null,
      utmMedium: null,
      utmCampaign: null,
    });
    if (typeof onManualSubmit === 'function') {
      await onManualSubmit(vals, meta);
    } else {
      window.location.assign(`${window.location.pathname}?${meta.query}`);
    }
  });

  manualCtrl.viewMapBtn?.addEventListener('click', () => {
    const vals = manualCtrl.readValues();
    const lat = normalizeCoord6(vals.lat);
    const lng = normalizeCoord6(vals.lng);
    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lng) ||
      lat < -90 ||
      lat > 90 ||
      lng < -180 ||
      lng > 180
    ) {
      manualCtrl.form.reportValidity();
      return;
    }
    const meta = buildReDownloadMeta({
      ...vals,
      auto: false,
      utmSource: null,
      utmMedium: null,
      utmCampaign: null,
    });
    window.location.assign(meta.fullUrl);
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
