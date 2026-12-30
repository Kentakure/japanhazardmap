// public/viewer/print/dl-share-dom.js

export function createDlShareBoxDom() {
  const shareBox = document.createElement('div');
  shareBox.className = 'dl-share-box hidden';
  shareBox.innerHTML = `
    <div class="dl-share-title">🔗 再ダウンロード用QRコード・URLの共有</div>
    <div class="dl-qr-center-wrap">
      <div class="dl-qr-card">
        <img id="dl-share-qr-img" width="156" height="156" alt="再ダウンロード用QRコード (PDF版)" />
      </div>
      <p class="dl-qr-caption">📱 スマホカメラやQRリーダーで読み取ると同じ範囲の地図表示＆PDF保存ができます（長押し保存可）</p>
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

  return {
    shareBox,
    qrImg: shareBox.querySelector('#dl-share-qr-img'),
    saveQrBtn: shareBox.querySelector('#btn-save-qr-png'),
    fmtSelect: shareBox.querySelector('#share-fmt-select'),
    copyBtn: shareBox.querySelector('#btn-copy-share-url'),
    previewInput: shareBox.querySelector('#share-url-preview'),
  };
}
