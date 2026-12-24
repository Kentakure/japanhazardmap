// public/viewer/print/print-layers-ui.js

import { createPrintLayerRow } from './print-layer-row.js';
import { selectRepresentativeHazardLayers } from './hazard-dataset-filter.js';

export function switchPrintDrawerTab(tabName) {
  const drawer = document.getElementById('layer-drawer');
  if (!drawer) return;

  drawer.classList.toggle('tab-layers-active', tabName === 'layers');

  drawer.querySelectorAll('.drawer-tab-btn').forEach((btn) => {
    const isTarget = btn.dataset.tab === tabName;
    btn.classList.toggle('active', isTarget);
    btn.setAttribute('aria-selected', isTarget ? 'true' : 'false');
  });

  drawer.querySelectorAll('.drawer-tab-panel').forEach((panel) => {
    panel.classList.toggle('active', panel.id === `tab-panel-${tabName}`);
  });
}

function checkRepresentativeBoxes(rootEl) {
  window.dispatchEvent(new CustomEvent('jhm:datasets-mode', { detail: ['ALL'] }));
  const repBoxes = rootEl.querySelectorAll(
    '#print-layers-list input[type="checkbox"][data-representative="1"]:not(:checked):not(:disabled)',
  );
  const targets =
    repBoxes.length > 0
      ? repBoxes
      : rootEl.querySelectorAll(
          '#print-layers-list input[type="checkbox"]:not(:checked):not(:disabled)',
        );
  targets.forEach((cb) => {
    cb.checked = true;
    cb.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

export function initPrintDrawerTabs() {
  const drawer = document.getElementById('layer-drawer');
  if (!drawer) return;

  drawer.querySelectorAll('.drawer-tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      switchPrintDrawerTab(btn.dataset.tab);
    });
  });

  const layersPanel = document.getElementById('tab-panel-layers');
  const searchBtn = document.getElementById('btn-load-center-layers');
  const statusEl = document.getElementById('status-text');
  const listEl = document.getElementById('print-layers-list');
  if (layersPanel && searchBtn && !layersPanel.querySelector('#layers-floating-fold')) {
    const foldWrap = document.createElement('div');
    foldWrap.id = 'layers-floating-fold';
    foldWrap.className = 'layers-floating-fold';

    const headerRow = document.createElement('div');
    headerRow.className = 'layers-floating-summary';

    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'layers-fold-toggle-btn';
    toggleBtn.setAttribute('aria-expanded', 'true');
    toggleBtn.innerHTML =
      '<span class="layers-fold-arrow">▼</span> <span id="layers-fold-summary-text">検索・操作メニュー（0件表示中）</span>';

    const actionsSpan = document.createElement('span');
    actionsSpan.className = 'layers-fold-actions';
    actionsSpan.innerHTML =
      '<button type="button" id="btn-fold-check-all" class="btn-drawer-check">全表示</button>' +
      '<button type="button" id="btn-fold-uncheck-all" class="btn-drawer-uncheck">全解除</button>';

    headerRow.append(toggleBtn, actionsSpan);

    const inner = document.createElement('div');
    inner.className = 'layers-floating-body';

    const headingEl = document.createElement('div');
    headingEl.id = 'layers-target-heading';
    headingEl.className = 'layers-target-heading';

    if (statusEl) inner.appendChild(statusEl);
    inner.append(searchBtn, headingEl);
    foldWrap.append(headerRow, inner);

    const section = listEl?.parentElement || layersPanel;
    section.insertBefore(foldWrap, listEl || section.firstChild);

    toggleBtn.addEventListener('click', () => {
      const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
      const next = !isExpanded;
      toggleBtn.setAttribute('aria-expanded', next ? 'true' : 'false');
      const arrowEl = toggleBtn.querySelector('.layers-fold-arrow');
      if (arrowEl) arrowEl.textContent = next ? '▼' : '▶';
      inner.style.display = next ? '' : 'none';
    });

    actionsSpan.querySelector('#btn-fold-check-all')?.addEventListener('click', () => {
      checkRepresentativeBoxes(layersPanel);
    });

    actionsSpan.querySelector('#btn-fold-uncheck-all')?.addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('jhm:datasets-mode', { detail: null }));
      layersPanel
        .querySelectorAll('#print-layers-list input[type="checkbox"]:checked')
        .forEach((cb) => {
          cb.checked = false;
          cb.dispatchEvent(new Event('change', { bubbles: true }));
        });
    });
  }
}

export function updateActiveLayersBadge(count) {
  const badge = document.getElementById('tab-layers-badge');
  if (badge) {
    badge.textContent = String(count);
  }
  const foldSummary = document.getElementById('layers-fold-summary-text');
  if (foldSummary) {
    foldSummary.textContent = `検索・操作メニュー（${count}件表示中）`;
  }
}

export function renderPrintLayerCheckboxes({
  containerEl,
  layers,
  headingText,
  activeLayers,
  onToggleLayer,
  onZoomLayer = null,
  autoSelectDatasets = null,
}) {
  containerEl.innerHTML = '';

  const floatingHeading = document.getElementById('layers-target-heading');
  if (floatingHeading) {
    floatingHeading.textContent = headingText;
  } else {
    const heading = document.createElement('div');
    heading.style.fontSize = '12px';
    heading.style.fontWeight = 'bold';
    heading.style.color = '#334155';
    heading.style.marginBottom = '8px';
    heading.textContent = headingText;
    containerEl.appendChild(heading);
  }

  if (!layers || layers.length === 0) {
    const emptyMsg = document.createElement('div');
    emptyMsg.style.fontSize = '12px';
    emptyMsg.style.color = '#64748b';
    emptyMsg.textContent = 'この範囲に表示可能なハザードレイヤーはありません。';
    containerEl.appendChild(emptyMsg);
    return;
  }

  const uniqueLayers = [];
  const seen = new Set();
  for (const layer of layers) {
    if (!layer?.id || seen.has(layer.id)) continue;
    seen.add(layer.id);
    uniqueLayers.push(layer);
  }

  const representativeIds = new Set(
    selectRepresentativeHazardLayers(uniqueLayers, null).map((l) => l.id),
  );
  const autoSelectIds =
    autoSelectDatasets && autoSelectDatasets.size > 0
      ? new Set(selectRepresentativeHazardLayers(uniqueLayers, autoSelectDatasets).map((l) => l.id))
      : null;

  for (const layer of uniqueLayers) {
    containerEl.appendChild(
      createPrintLayerRow({
        layer,
        activeLayers,
        onToggleLayer,
        onZoomLayer,
        autoSelectIds,
        representativeIds,
      }),
    );
  }
}
