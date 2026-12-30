// public/viewer/print/print-share-modal-dom.js

export function setImageSrcAndWait(imgEl, dataUrl) {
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

export function createPrintShareModalDom() {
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
        <button type="button" id="psm-redownload-file-btn" class="psm-primary-btn" style="width:100%;margin-bottom:10px;padding:7px 12px;">
          📥 生成されたファイルを開く・再保存する
        </button>
        <div class="psm-qr-wrap">
          <div class="psm-qr-box">
            <img id="psm-qr-img" width="148" height="148" alt="再ダウンロード用QRコード (PDF版)" />
          </div>
          <p class="psm-qr-caption">📱 スマホカメラで読み取ると同じ範囲の地図表示＆PDF保存ができます（長押し保存可）</p>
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

  return {
    overlay,
    closeBtn: overlay.querySelector('#psm-close-btn'),
    fileInfoEl: overlay.querySelector('#psm-file-info'),
    reDownloadFileBtn: overlay.querySelector('#psm-redownload-file-btn'),
    qrImg: overlay.querySelector('#psm-qr-img'),
    saveQrBtn: overlay.querySelector('#psm-save-qr-btn'),
    fmtSelect: overlay.querySelector('#psm-fmt-select'),
    copyBtn: overlay.querySelector('#psm-copy-btn'),
    urlInput: overlay.querySelector('#psm-url-input'),
    dsNoteEl: overlay.querySelector('#psm-ds-note'),
  };
}
