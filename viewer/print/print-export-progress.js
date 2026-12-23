// public/viewer/print/print-export-progress.js

export function createExportProgressController({ mainEl, exportBtn, floatingExportBtn, statusEl }) {
  const overlay = document.createElement('div');
  overlay.id = 'print-export-progress-overlay';
  overlay.className = 'hidden';
  overlay.innerHTML = `
    <div class="export-progress-card" role="status" aria-live="polite">
      <div class="export-progress-header">
        <span class="export-progress-title">ハザードマップを作成中...</span>
        <span class="export-progress-pct">0%</span>
      </div>
      <div class="export-progress-track">
        <div class="export-progress-bar" style="width: 0%"></div>
      </div>
      <div class="export-progress-step">準備しています...</div>
    </div>
  `;
  mainEl.appendChild(overlay);

  const pctEl = overlay.querySelector('.export-progress-pct');
  const barEl = overlay.querySelector('.export-progress-bar');
  const stepEl = overlay.querySelector('.export-progress-step');

  const nextPaint = () =>
    new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)));

  return {
    async start(initialMessage = 'リソースを準備しています...') {
      exportBtn.disabled = true;
      floatingExportBtn.disabled = true;
      exportBtn.textContent = '⏳ 作成中... (0%)';
      floatingExportBtn.textContent = '⏳ 作成中... (0%)';
      overlay.classList.remove('hidden');
      await this.update(5, initialMessage);
    },

    async update(percent, message) {
      const clamped = Math.max(0, Math.min(100, Math.round(percent)));
      pctEl.textContent = `${clamped}%`;
      barEl.style.width = `${clamped}%`;
      stepEl.textContent = message;
      exportBtn.textContent = `⏳ 作成中... (${clamped}%)`;
      floatingExportBtn.textContent = `⏳ 作成中... (${clamped}%)`;
      if (statusEl) {
        statusEl.textContent = `[${clamped}%] ${message}`;
      }
      await nextPaint();
    },

    finish(doneMessage) {
      exportBtn.disabled = false;
      floatingExportBtn.disabled = false;
      const paperRadio = document.querySelector('input[name="paper"]:checked');
      const paperMap = {
        A3_P: 'A3 縦長 (297mm × 420mm)',
        A3_L: 'A3 横長 (420mm × 297mm)',
        A4_P: 'A4 縦長 (210mm × 297mm)',
        A4_L: 'A4 横長 (297mm × 210mm)',
        B5_P: 'B5 縦長 (182mm × 257mm)',
        B5_L: 'B5 横長 (257mm × 182mm)',
      };
      const subText = paperMap[paperRadio?.value] || 'A3 縦長 (297mm × 420mm)';
      const html = `<span class="export-btn-main">📥 枠内の地図をダウンロード</span><span class="export-btn-sub">${subText}</span>`;
      exportBtn.innerHTML = html;
      floatingExportBtn.innerHTML = html;
      overlay.classList.add('hidden');
      if (statusEl && doneMessage) {
        statusEl.textContent = doneMessage;
      }
    },
  };
}
