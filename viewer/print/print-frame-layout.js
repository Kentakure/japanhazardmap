// public/viewer/print/print-frame-layout.js

export const PAPER_SPECS = {
  A3_P: { label: 'A3 縦長 (297mm × 420mm)', wMm: 297, hMm: 420 },
  A3_L: { label: 'A3 横長 (420mm × 297mm)', wMm: 420, hMm: 297 },
  A4_P: { label: 'A4 縦長 (210mm × 297mm)', wMm: 210, hMm: 297 },
  A4_L: { label: 'A4 横長 (297mm × 210mm)', wMm: 297, hMm: 210 },
  B5_P: { label: 'B5 縦長 (182mm × 257mm)', wMm: 182, hMm: 257 },
  B5_L: { label: 'B5 横長 (257mm × 182mm)', wMm: 257, hMm: 182 },
};

export function renderExportButtonContent(btn, paperLabel) {
  if (!btn) return;
  btn.innerHTML = '';
  const mainLine = document.createElement('span');
  mainLine.className = 'export-btn-main';
  mainLine.textContent = '📥 枠内の地図をダウンロード';

  const subLine = document.createElement('span');
  subLine.className = 'export-btn-sub';
  subLine.textContent = paperLabel;

  btn.append(mainLine, subLine);
}

export function createPrintFrameController({
  mainEl,
  drawerEl,
  frameEl,
  exportBtn,
  floatingExportBtn,
}) {
  let currentPaperKey = 'A3_L';
  const topbarEl = document.getElementById('topbar');
  const drawerOpenBtn = document.getElementById('btn-drawer-open');

  function syncControlsLayout() {
    const isDrawerCollapsed = drawerEl?.classList.contains('collapsed');
    const isTopbarCollapsed = Boolean(topbarEl?.classList.contains('collapsed'));
    const topbarH = !topbarEl || isTopbarCollapsed ? 0 : topbarEl.offsetHeight;
    const topOffset = topbarH + 10;

    if (drawerEl) {
      drawerEl.style.top = `${topOffset}px`;
      drawerEl.style.height = `calc(100% - ${topbarH + 20}px - env(safe-area-inset-bottom))`;
      drawerEl.style.maxHeight = `calc(100% - ${topbarH + 20}px - env(safe-area-inset-bottom))`;
    }
    if (drawerOpenBtn) {
      drawerOpenBtn.style.top = `${topOffset}px`;
    }

    // フローティングダウンロードボタンは赤枠の外・画面の左下隅へ配置
    floatingExportBtn.style.left = '10px';
    floatingExportBtn.style.bottom = '10px';

    // 縮尺スケールバーは左下（ダウンロードボタン表示時はその上）に配置
    const bottomLeftCtrl = mainEl.querySelector('.maplibregl-ctrl-bottom-left');
    if (bottomLeftCtrl) {
      bottomLeftCtrl.style.left = '10px';
      bottomLeftCtrl.style.bottom = isDrawerCollapsed ? '54px' : '10px';
    }

    // 右上の地図選択・拡大縮小ボタンは赤枠の外・画面右上の隅（「▼ メニュー表示」または上部バーの下）へ固定配置
    const topRightCtrl = mainEl.querySelector('.maplibregl-ctrl-top-right');
    if (topRightCtrl) {
      topRightCtrl.style.top = isTopbarCollapsed ? '44px' : `${topOffset}px`;
      topRightCtrl.style.right = '10px';
    }
  }

  function updateFrameGeometry() {
    const spec = PAPER_SPECS[currentPaperKey] || PAPER_SPECS.A3_L;
    const isPortrait = spec.hMm >= spec.wMm;

    const maxW = Math.max(160, mainEl.clientWidth - 24);
    const maxH = Math.max(140, mainEl.clientHeight - 28);

    const aspect = spec.wMm / spec.hMm;
    let frameW;
    let frameH;

    if (isPortrait) {
      frameH = maxH;
      frameW = frameH * aspect;
      if (frameW > maxW) {
        frameW = maxW;
        frameH = frameW / aspect;
      }
    } else {
      frameW = maxW;
      frameH = frameW / aspect;
      if (frameH > maxH) {
        frameH = maxH;
        frameW = frameH * aspect;
      }
    }

    frameEl.style.width = `${Math.round(frameW)}px`;
    frameEl.style.height = `${Math.round(frameH)}px`;

    renderExportButtonContent(exportBtn, spec.label);
    renderExportButtonContent(floatingExportBtn, spec.label);

    syncControlsLayout();
  }

  const syncDrawerVisibility = () => {
    const isCollapsed = drawerEl?.classList.contains('collapsed');
    floatingExportBtn.classList.toggle('hidden', !isCollapsed);
    syncControlsLayout();
  };

  if (drawerEl) {
    const drawerObserver = new MutationObserver(syncDrawerVisibility);
    drawerObserver.observe(drawerEl, { attributes: true, attributeFilter: ['class'] });
    syncDrawerVisibility();
  }

  document.querySelectorAll('input[name="paper"]').forEach((radio) => {
    radio.addEventListener('change', (e) => {
      if (e.target.checked) {
        currentPaperKey = e.target.value;
        updateFrameGeometry();
      }
    });
  });

  if (typeof ResizeObserver !== 'undefined') {
    const resizeObserver = new ResizeObserver(() => {
      updateFrameGeometry();
    });
    resizeObserver.observe(mainEl);

    if (topbarEl) {
      const topbarResizeObserver = new ResizeObserver(() => {
        syncControlsLayout();
      });
      topbarResizeObserver.observe(topbarEl);
    }
  }
  window.addEventListener('resize', updateFrameGeometry);

  if (topbarEl) {
    const topbarObserver = new MutationObserver(() => {
      syncControlsLayout();
    });
    topbarObserver.observe(topbarEl, { attributes: true, attributeFilter: ['class'] });
  }

  updateFrameGeometry();

  return {
    getCurrentPaperKey: () => currentPaperKey,
    getCurrentPaperSpec: () => PAPER_SPECS[currentPaperKey] || PAPER_SPECS.A3_L,
  };
}
