// public/viewer/print/print-share-modal.js

import { getJSTCptTs } from '../catalog/getJST.js';
import { triggerDownload } from './print-pdf.js';
import { buildReDownloadMeta, resolveApiPaperSpec } from './print-api-params.js';
import { renderQrDataUrl } from './dl-share-helpers.js';

function setImageSrcAndWait(imgEl, dataUrl) {
  return new Promise((resolve) => {
    if (!dataUrl) {
      resolve(false);
      return;
    }
    imgEl.onload = () => resolve(true);
    imgEl.onerror = () => resolve(false);
    imgEl.src = dataUrl;
    if (imgEl.complete && imgEl.naturalWidth > 0) {
      resolve(true);
    }
  });
}

export function createPrintShareModalController() {
  const overlay = document.createElement('div');
  overlay.id = 'print-share-modal-overlay';
  overlay.className = 'print-share-modal-overlay hidden';
  overlay.innerHTML = `
    <div class="print-share-modal-card" role="dialog" aria-modal="true" aria-labelledby="psm-title">
      <div class="psm-header">
        <strong id="psm-title">✅ ダウンロード完了・この地点の共有QR / URL</strong>
        <button type="button" id="psm-close-btn" class="psm-close-btn">✕ 閉じる</button>
      </div>
      <div class="psm-body">
        <div id="psm-file-info" class="psm-file-info"></div>
        <div class="psm-qr-wrap">
          <div class="psm-qr-box">
            <img id="psm-qr-img" width="148" height="148" alt="再ダウンロード用QRコード (PDF版)" />
          </div>
          <p class="psm-qr-caption">📱 スマホカメラで読み取ると同じ範囲のPDFを再保存できます（長押し保存可）</p>
          <button type="button" id="psm-save-qr-btn" class="psm-secondary-btn">🖼️ QRコード画像を保存 (.png)</button>
        </div>
        <div class="psm-url-row">
          <select id="psm-fmt-select" aria-label="共有URLの保存形式">
            <option value="pdf" selected>PDF (.pdf)</option>
            <option value="png">PNG (.png)</option>
            <option value="jpg">JPEG (.jpg)</option>
          </select>
          <button type="button" id="psm-copy-btn" class="psm-primary-btn">📋 URLをコピー</button>
        </div>
        <input id="psm-url-input" type="text" readonly aria-label="共有URLプレビュー" />
        <p id="psm-ds-note" class="psm-note"></p>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);

  const closeBtn = overlay.querySelector('#psm-close-btn');
  const fileInfoEl = overlay.querySelector('#psm-file-info');
  const qrImg = overlay.querySelector('#psm-qr-img');
  const saveQrBtn = overlay.querySelector('#psm-save-qr-btn');
  const fmtSelect = overlay.querySelector('#psm-fmt-select');
  const copyBtn = overlay.querySelector('#psm-copy-btn');
  const urlInput = overlay.querySelector('#psm-url-input');
  const dsNoteEl = overlay.querySelector('#psm-ds-note');

  let currentParams = null;
  let currentQrCanvas = null;

  const close = () => overlay.classList.add('hidden');
  closeBtn.addEventListener('click', close);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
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
    async open({ fileName, outW, outH, lat, lng, S, R, fmt = 'pdf', datasets = null, pin = true }) {
      currentParams = { lat, lng, S, R, datasets, pin: pin !== false };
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
