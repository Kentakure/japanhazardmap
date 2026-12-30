// public/viewer/print/dl-manual-form.js

import { DEMO_LOCATION } from '../citizen/citizen-geo.js';
import { formatCoord6, normalizeDatasetList } from './print-api-params.js';
import { applyPastedReDownloadText } from './dl-share-helpers.js';

function attachEmptyCoordDemoHandler(inputEl, demoValue) {
  if (!inputEl) return;
  let wasEmptyBeforeAction = false;
  const formattedDemo = formatCoord6(demoValue);

  inputEl.addEventListener('keydown', (e) => {
    if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && inputEl.value.trim() === '') {
      e.preventDefault();
      inputEl.value = formattedDemo;
      inputEl.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });

  const recordEmptyState = () => {
    wasEmptyBeforeAction = inputEl.value.trim() === '';
  };
  inputEl.addEventListener('pointerdown', recordEmptyState);
  inputEl.addEventListener('mousedown', recordEmptyState);

  inputEl.addEventListener('input', () => {
    if (!wasEmptyBeforeAction) return;
    const raw = inputEl.value.trim();
    const num = Number(raw);
    if (raw !== '' && Number.isFinite(num) && Math.abs(num) <= 1) {
      inputEl.value = formattedDemo;
    }
    wasEmptyBeforeAction = false;
  });
}

export function buildManualParamsDetails({
  prefix = 'manual',
  summaryText = '⌨️ 【re-download parameters】を入力して再ダウンロード',
  descriptionHtml = '',
  submitLabel = '📥 【re-download parameters】で再ダウンロード',
  includePreviewBtn = false,
  openByDefault = true,
} = {}) {
  const details = document.createElement('details');
  details.className = 'dl-manual-box';
  details.open = openByDefault;

  const demoLatStr = formatCoord6(DEMO_LOCATION.lat);
  const demoLngStr = formatCoord6(DEMO_LOCATION.lng);

  const desc =
    descriptionHtml ||
    '出力地図の右下枠 <strong>【re-download parameters】</strong> に印字された項目（<code>lat</code> / <code>lng</code> / <code>S</code> / <code>R</code> / <code>fmt</code>）を入力、またはカメラ文字認識でコピーした文面を貼り付けると再現できます（緯度経度は小数点第6位まで対応・第7位以上は自動丸め）。';

  const previewHtml = includePreviewBtn
    ? `<button type="button" id="${prefix}-preview-btn" class="dl-manual-preview">👁️ 赤枠にプレビュー反映</button>`
    : '';

  const viewMapHtml =
    prefix === 'manual'
      ? `<button type="button" id="${prefix}-view-map-btn" class="dl-manual-view-map">🗺️ 上記の設定で地図画面を見る</button>`
      : '';

  details.innerHTML = `
    <summary>${summaryText}</summary>
    <p class="dl-share-note" style="margin:6px 0 8px;">${desc}</p>
    <textarea id="${prefix}-paste-box" rows="2" placeholder="例（柏原市・安堂駅）: lat=${demoLatStr} lng=${demoLngStr} S=A3L R=500 fmt=pdf を貼り付けて自動反映" style="width:100%;margin-bottom:8px;padding:6px 8px;font-family:monospace;font-size:11.5px;border-radius:4px;border:1px solid #475569;background:#0f172a;color:#e2e8f0;"></textarea>
    <form id="${prefix}-form" class="dl-manual-form">
      <div class="dl-manual-grid">
        <label>緯度 (lat)<input id="${prefix}-lat" type="number" step="0.000001" min="-90" max="90" required placeholder="${demoLatStr}" /></label>
        <label>経度 (lng)<input id="${prefix}-lng" type="number" step="0.000001" min="-180" max="180" required placeholder="${demoLngStr}" /></label>
        <label>用紙・向き (S)
          <select id="${prefix}-s">
            <option value="A3L" selected>A3L (A3横長)</option>
            <option value="A3P">A3P (A3縦長)</option>
            <option value="A4L">A4L (A4横長)</option>
            <option value="A4P">A4P (A4縦長)</option>
            <option value="B5L">B5L (B5横長)</option>
            <option value="B5P">B5P (B5縦長)</option>
          </select>
        </label>
        <label>範囲半径 (R [m])<input id="${prefix}-r" type="number" min="100" step="100" value="500" required /></label>
        <label>保存形式 (fmt)
          <select id="${prefix}-fmt">
            <option value="pdf" selected>PDF (.pdf)</option>
            <option value="png">PNG (.png)</option>
            <option value="jpg">JPEG (.jpg)</option>
          </select>
        </label>
        <label>対象カテゴリ (datasets・任意)<input id="${prefix}-datasets" type="text" placeholder="空欄時は ALL（例: flood または A31a,A33）" /></label>
      </div>
      <label style="display:flex;align-items:center;gap:6px;margin-bottom:8px;font-size:11.5px;cursor:pointer;">
        <input id="${prefix}-pin" type="checkbox" checked />
        <span>中心座標に押しピン（📍）を印字（OFF時は pin=0）</span>
      </label>
      <div class="dl-manual-actions">${previewHtml}<button type="submit" class="dl-manual-submit">${submitLabel}</button>${viewMapHtml}</div>
    </form>
  `;

  const latInput = details.querySelector(`#${prefix}-lat`);
  const lngInput = details.querySelector(`#${prefix}-lng`);
  attachEmptyCoordDemoHandler(latInput, DEMO_LOCATION.lat);
  attachEmptyCoordDemoHandler(lngInput, DEMO_LOCATION.lng);

  const pasteBox = details.querySelector(`#${prefix}-paste-box`);
  pasteBox.addEventListener('input', () => applyPastedReDownloadText(pasteBox.value, prefix));

  return {
    details,
    form: details.querySelector(`#${prefix}-form`),
    previewBtn: includePreviewBtn ? details.querySelector(`#${prefix}-preview-btn`) : null,
    viewMapBtn: prefix === 'manual' ? details.querySelector(`#${prefix}-view-map-btn`) : null,
    readValues() {
      const rawDs = document.getElementById(`${prefix}-datasets`).value.trim();
      const pinEl = document.getElementById(`${prefix}-pin`);
      return {
        lat: document.getElementById(`${prefix}-lat`).value,
        lng: document.getElementById(`${prefix}-lng`).value,
        S: document.getElementById(`${prefix}-s`).value,
        R: document.getElementById(`${prefix}-r`).value,
        fmt: document.getElementById(`${prefix}-fmt`).value,
        datasets: rawDs || null,
        pin: pinEl ? Boolean(pinEl.checked) : true,
      };
    },
    writeValues({ lat, lng, S, R, fmt = 'pdf', datasets = null, pin = true }) {
      document.getElementById(`${prefix}-lat`).value = formatCoord6(lat);
      document.getElementById(`${prefix}-lng`).value = formatCoord6(lng);
      document.getElementById(`${prefix}-s`).value = String(S).replace(/[_-]/g, '');
      document.getElementById(`${prefix}-r`).value = String(R);
      document.getElementById(`${prefix}-fmt`).value = ['pdf', 'png', 'jpg'].includes(fmt)
        ? fmt
        : 'pdf';
      document.getElementById(`${prefix}-datasets`).value =
        normalizeDatasetList(datasets).join(',');
      const pinEl = document.getElementById(`${prefix}-pin`);
      if (pinEl) pinEl.checked = pin !== false;
    },
  };
}
