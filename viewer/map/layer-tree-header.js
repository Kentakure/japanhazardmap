// public/viewer/layer-tree-header.js

import { DISPLAY_MODES } from '../catalog/i18n-dictionary.js';

export function buildLayerTreeHeader({
  wsConfig,
  dictionaryManager = null,
  onDisplayModeChange = null,
}) {
  const headerBox = document.createElement('div');
  headerBox.className = 'layer-display-mode';
  headerBox.style.marginBottom = '4px';

  if (wsConfig?.githubReleasesRoot) {
    const navRow = document.createElement('div');
    navRow.style.display = 'flex';
    navRow.style.alignItems = 'center';
    navRow.style.justifyContent = 'flex-end';
    navRow.style.marginBottom = '4px';
    navRow.style.fontSize = '11px';

    const orgLink = document.createElement('a');
    orgLink.href = wsConfig.githubReleasesRoot;
    orgLink.target = '_blank';
    orgLink.rel = 'noopener noreferrer';
    orgLink.textContent = `GitHub (${wsConfig.accountName || 'Releases'}) ↗`;
    orgLink.title = 'GitHub Releases 公開リポジトリ一覧を開く';
    orgLink.style.color = '#0284c7';
    orgLink.style.fontWeight = 'bold';
    orgLink.style.textDecoration = 'none';

    navRow.appendChild(orgLink);
    headerBox.appendChild(navRow);
  }

  if (dictionaryManager) {
    const modeRow = document.createElement('div');
    modeRow.style.display = 'flex';
    modeRow.style.alignItems = 'center';
    modeRow.style.gap = '6px';

    const modeLabel = document.createElement('label');
    modeLabel.textContent = '属性表記:';
    modeLabel.style.fontSize = '11px';
    modeLabel.style.whiteSpace = 'nowrap';
    modeLabel.style.color = '#334155';

    const select = document.createElement('select');

    select.id = 'layer-display-mode-select';
    select.name = 'displayMode';

    select.style.flex = '1';
    select.style.fontSize = '11px';
    select.style.padding = '3px 4px';

    for (const mode of DISPLAY_MODES) {
      const opt = document.createElement('option');
      opt.value = mode.id;
      opt.textContent = mode.label;
      select.appendChild(opt);
    }

    select.addEventListener('change', () => {
      dictionaryManager.setMode(select.value);
      onDisplayModeChange?.(select.value);
    });

    modeRow.append(modeLabel, select);
    headerBox.appendChild(modeRow);
  }

  return headerBox;
}
