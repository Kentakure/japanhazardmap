// public/viewer/citizen/about-modal.js

import { buildStrengthsSectionHtml } from './about-modal-strengths.js';
import { buildAcknowledgmentsSectionHtml } from './about-modal-acknowledgments.js';

function buildAboutModalElement() {
  const overlay = document.createElement('div');
  overlay.id = 'jhm-about-modal-overlay';
  overlay.className = 'jhm-about-overlay hidden';
  overlay.innerHTML = `
    <div class="jhm-about-card" role="dialog" aria-modal="true" aria-labelledby="jhm-about-title">
      <div class="jhm-about-header">
        <strong id="jhm-about-title">ℹ️ About Japan Hazard Map / このサイトについて</strong>
        <button type="button" id="jhm-about-close" class="jhm-about-close">✕ 閉じる</button>
      </div>
      <div class="jhm-about-body">
        ${buildStrengthsSectionHtml()}
        ${buildAcknowledgmentsSectionHtml()}
      </div>
    </div>
  `;

  const close = () => overlay.classList.add('hidden');
  overlay.querySelector('#jhm-about-close')?.addEventListener('click', close);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });

  document.body.appendChild(overlay);
  return overlay;
}

export function initAboutSiteModal(topbar) {
  const rightBox = topbar?.querySelector('.topbar-right');
  if (!rightBox || rightBox.querySelector('#btn-about-site')) return;

  let modalEl = null;
  const aboutBtn = document.createElement('button');
  aboutBtn.id = 'btn-about-site';
  aboutBtn.type = 'button';
  aboutBtn.textContent = 'ℹ️ このサイトについて';
  aboutBtn.title = '開発の背景・目的・操作ガイド・研究資料・謝辞を表示';

  aboutBtn.addEventListener('click', () => {
    if (!modalEl) {
      modalEl = buildAboutModalElement();
    }
    modalEl.classList.remove('hidden');
  });

  const closeBtn = rightBox.querySelector('#btn-topbar-close');
  if (closeBtn) {
    rightBox.insertBefore(aboutBtn, closeBtn);
  } else {
    rightBox.appendChild(aboutBtn);
  }
}
