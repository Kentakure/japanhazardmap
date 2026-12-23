// public/viewer/msab-release-modal-dom.js

import { createMsabReleaseControls } from './msab-release-controls.js';
import { renderMsabReleaseList } from './msab-release-list.js';

export function createMsabReleaseModalController() {
  const overlay = document.createElement('div');
  overlay.id = 'msab-dl-modal-overlay';
  overlay.style.cssText =
    'display:none;position:fixed;inset:0;background:rgba(15,23,42,0.6);z-index:100;align-items:center;justify-content:center;padding:16px;';

  const modal = document.createElement('div');
  modal.style.cssText =
    'background:#ffffff;width:100%;max-width:680px;max-height:88vh;border-radius:10px;box-shadow:0 12px 32px rgba(0,0,0,0.32);display:flex;flex-direction:column;overflow:hidden;';

  const header = document.createElement('div');
  header.style.cssText =
    'display:flex;align-items:center;justify-content:space-between;padding:12px 16px;background:#1e293b;color:#f8fafc;';
  header.innerHTML = `<strong style="font-size:14px;">MSAB-PD 全フォーマット 一括ダウンロード (GitHub Releases)</strong>`;

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.textContent = '✕ 閉じる';
  closeBtn.style.cssText =
    'background:#334155;color:#f8fafc;border:1px solid #64748b;padding:4px 10px;font-size:12px;cursor:pointer;';
  header.appendChild(closeBtn);

  const bodyEl = document.createElement('div');
  bodyEl.style.cssText = 'padding:10px 16px;overflow-y:auto;flex:1;';

  let allEntries = [];

  const controls = createMsabReleaseControls({
    onFilterChange: (filterState) => renderMsabReleaseList(bodyEl, allEntries, filterState),
  });

  const close = () => {
    overlay.style.display = 'none';
  };
  closeBtn.addEventListener('click', close);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });

  modal.append(header, controls.element, bodyEl);
  overlay.appendChild(modal);
  document.body.appendChild(overlay);

  return {
    openLoading() {
      overlay.style.display = 'flex';
      bodyEl.innerHTML =
        '<p style="font-size:13px;color:#475569;">全フォーマットのリリースマニフェストを読み込み中...</p>';
      controls.populatePrefSelect();
    },
    showEntries(entries) {
      allEntries = entries;
      overlay.style.display = 'flex';
      controls.updateCliCommand();
      renderMsabReleaseList(bodyEl, allEntries, controls.getFilterState());
    },
  };
}
