// public/viewer/map/layer-tree.js

import { getWorkspaceViewerConfig } from '../catalog/ws-paths-client.js';
import { buildLayerTreeHeader } from './layer-tree-header.js';

const SERVER_ONLY_TYPES = new Set(['gpkg', 'parquet']);

function resolveReleaseHref(layer, wsConfig) {
  if (layer.releaseUrl) return layer.releaseUrl;

  const repoName =
    layer.repoName ||
    (typeof layer.id === 'string' && layer.id.includes('/') ? layer.id.split('/')[0] : null);

  if (wsConfig?.githubReleasesRoot && repoName) {
    return `${wsConfig.githubReleasesRoot}/${encodeURIComponent(repoName)}/releases`;
  }
  return null;
}

export async function createLayerTree(
  layers,
  handler,
  {
    serverAvailable = true,
    dictionaryManager = null,
    onDisplayModeChange = null,
    onZoomLayer = null,
  } = {},
) {
  const root = document.getElementById('layerTree');
  const stickyContainer = document.getElementById('sidebarStickyControls') || root;
  const status = document.getElementById('viewerStatus');
  const wsConfig = await getWorkspaceViewerConfig().catch(() => null);

  const headerBox = buildLayerTreeHeader({
    wsConfig,
    dictionaryManager,
    onDisplayModeChange,
  });

  if (headerBox.childNodes.length > 0) {
    stickyContainer.appendChild(headerBox);
  }

  const activeEntries = new Map();

  const btnUncheckAll = document.getElementById('btn-uncheck-all');
  if (btnUncheckAll) {
    btnUncheckAll.addEventListener('click', async () => {
      const targets = Array.from(activeEntries.values()).filter(({ checkbox }) => checkbox.checked);
      if (targets.length === 0) {
        status.textContent = '選択中のレイヤーはありません。';
        return;
      }

      btnUncheckAll.disabled = true;
      try {
        for (const { layer, checkbox, zoomBtn } of targets) {
          checkbox.disabled = true;
          try {
            await handler(layer, false);
            checkbox.checked = false;
            if (zoomBtn) zoomBtn.style.display = 'none';
          } finally {
            checkbox.disabled = false;
          }
        }
        status.textContent = `${targets.length} 件のレイヤーをすべて解除しました。`;
      } finally {
        btnUncheckAll.disabled = false;
      }
    });
  }

  for (const layer of layers) {
    const isServerOnly = SERVER_ONLY_TYPES.has(layer.type);
    const disabledByEnv = isServerOnly && !serverAvailable;

    const row = document.createElement('div');
    row.className = 'layer-row';
    row.style.display = 'flex';
    row.style.alignItems = 'center';
    row.style.justifyContent = 'space-between';
    row.style.gap = '6px';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.id = `layer-${layer.id}`;
    checkbox.disabled = disabledByEnv;

    const zoomBtn = document.createElement('button');
    zoomBtn.type = 'button';
    zoomBtn.textContent = '🔍 ズーム';
    zoomBtn.title = 'このレイヤーの該当地点へ移動';
    zoomBtn.style.cssText =
      'display:none;font-size:11px;padding:1px 5px;background:#f1f5f9;color:#0369a1;border:1px solid #bae6fd;border-radius:4px;cursor:pointer;white-space:nowrap;flex-shrink:0;';

    if (onZoomLayer && layer.type === 'pmtiles') {
      zoomBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        onZoomLayer(layer);
      });
    }

    activeEntries.set(layer.id, { layer, checkbox, zoomBtn });

    if (!disabledByEnv) {
      checkbox.addEventListener('change', async () => {
        checkbox.disabled = true;
        status.textContent = '';
        try {
          await handler(layer, checkbox.checked);
          zoomBtn.style.display =
            checkbox.checked && onZoomLayer && layer.type === 'pmtiles' ? 'inline-block' : 'none';
        } catch (error) {
          checkbox.checked = false;
          zoomBtn.style.display = 'none';
          status.textContent = `${layer.name}: ${error.message}`;
          console.error(error);
        } finally {
          checkbox.disabled = false;
        }
      });
    }

    const label = document.createElement('label');
    label.htmlFor = checkbox.id;
    label.style.flex = '1';
    label.textContent = disabledByEnv
      ? `${layer.name} (${layer.type} - ローカルサーバー専用)`
      : `${layer.name} (${layer.type})`;

    if (disabledByEnv) {
      label.style.opacity = '0.55';
      label.title = 'GitHub Pages等の静的環境では利用できません';
    }

    row.append(checkbox, label);

    if (onZoomLayer && layer.type === 'pmtiles') {
      row.appendChild(zoomBtn);
    }

    const releaseHref = resolveReleaseHref(layer, wsConfig);
    if (releaseHref) {
      const link = document.createElement('a');
      link.href = releaseHref;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'Releases';
      link.title = 'GitHub Releases で PMTiles を確認・ダウンロード';
      link.style.fontSize = '11px';
      link.style.color = '#0284c7';
      link.style.textDecoration = 'none';
      link.style.flexShrink = '0';
      row.appendChild(link);
    }

    root.appendChild(row);
  }
}
