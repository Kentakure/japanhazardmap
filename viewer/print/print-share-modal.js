// public/viewer/print/print-share-modal.js

import { getJSTCptTs } from '../catalog/getJST.js';
import { triggerDownload } from './print-pdf.js';
import { buildReDownloadMeta, resolveApiPaperSpec } from './print-api-params.js';
import { renderQrDataUrl } from './dl-share-helpers.js';
import { createPrintShareModalDom, setImageSrcAndWait } from './print-share-modal-dom.js';

export function createPrintShareModalController() {
  const {
    overlay,
    closeBtn,
    fileInfoEl,
    reDownloadFileBtn,
    qrImg,
    saveQrBtn,
    fmtSelect,
    copyBtn,
    urlInput,
    dsNoteEl,
  } = createPrintShareModalDom();

  let currentParams = null;
  let currentQrCanvas = null;
  let currentOutputBlob = null;
  let currentOutputFileName = null;

  const close = () => overlay.classList.add('hidden');
  closeBtn.addEventListener('click', close);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });

  reDownloadFileBtn.addEventListener('click', () => {
    if (currentOutputBlob && currentOutputFileName) {
      triggerDownload(currentOutputBlob, currentOutputFileName);
    }
  });

  const refreshUrl = () => {
    if (!currentParams) return;
    const meta = buildReDownloadMeta({ ...currentParams, fmt: fmtSelect.value, auto: true });
    urlInput.value = meta.fullUrl;
  };

  fmtSelect.addEventListener('change', refreshUrl);
  urlInput.addEventListener('focus', () => urlInput.select());

  saveQrBtn.addEventListener('click', () => {
    if (!currentParams || !currentQrCanvas) return;
    const paperSpec = resolveApiPaperSpec(currentParams.S);
    const paperKey = paperSpec ? paperSpec.key : String(currentParams.S).toUpperCase();
    const qrName = `JapanHazardMap_QR_${paperKey}_${getJSTCptTs()}.png`;
    currentQrCanvas.toBlob((blob) => {
      if (blob) triggerDownload(blob, qrName);
    }, 'image/png');
  });

  copyBtn.addEventListener('click', async () => {
    if (!urlInput.value) return;
    try {
      await navigator.clipboard.writeText(urlInput.value);
      copyBtn.textContent = '✅ コピー完了';
      setTimeout(() => {
        copyBtn.textContent = '📋 URLをコピー';
      }, 2000);
    } catch {
      urlInput.select();
      document.execCommand('copy');
    }
  });

  return {
    async open({
      blob = null,
      fileName,
      outW,
      outH,
      lat,
      lng,
      S,
      R,
      fmt = 'pdf',
      datasets = null,
      pin = true,
    }) {
      currentParams = { lat, lng, S, R, datasets, pin: pin !== false };
      currentOutputBlob = blob;
      currentOutputFileName = fileName;
      reDownloadFileBtn.style.display = blob ? 'block' : 'none';

      fileInfoEl.textContent = `保存ファイル: ${fileName} (${outW}×${outH}px)`;
      fmtSelect.value = ['pdf', 'png', 'jpg'].includes(fmt) ? fmt : 'pdf';
      refreshUrl();

      const pinNote = pin === false ? '・中心押しピン非表示(pin=0)' : '';
      dsNoteEl.textContent =
        Array.isArray(datasets) && datasets.length > 0
          ? `※選択カテゴリ (${datasets.join(', ')}) ＋避難施設・伝承碑・緊急輸送道路の自動重ね合わせ条件${pinNote}でリンクを生成しています。`
          : `※指定範囲内の代表ハザードレイヤーを自動重ね合わせする標準リンク${pinNote}を生成しています。`;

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
      const rendered = await renderQrDataUrl(pdfMeta.fullUrl, 340, 24);

      if (rendered) {
        currentQrCanvas = rendered.canvas;
        await setImageSrcAndWait(qrImg, rendered.dataUrl);
      }

      overlay.classList.remove('hidden');
    },
    close,
  };
}
