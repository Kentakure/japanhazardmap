// public/viewer/citizen/citizen-ui-layers.js

import { PREF_NAMES } from './citizen-geo.js';
import { getWorkspaceViewerConfig } from '../catalog/ws-paths-client.js';
import { isMsabLayer, createCitizenLayerRow } from './citizen-ui-layer-row.js';

export async function renderMunicipalityLayerDrawer({
  muniDatasetsMap,
  municipalities,
  title,
  drawerTitleEl,
  statusTextEl,
  activeLayersEl,
  onToggleLayer,
  onZoomLayer = null,
  msabOnly = false,
}) {
  activeLayersEl.innerHTML = '';
  drawerTitleEl.textContent = title;

  const entries = Array.from(muniDatasetsMap.entries());
  if (entries.length === 0) {
    statusTextEl.textContent = msabOnly
      ? '該当する MSAB-PD データが見つかりませんでした。'
      : '該当するデータが見つかりませんでした。';
    return;
  }

  const wsConfig = await getWorkspaceViewerConfig().catch(() => null);

  const mergedLayerMap = new Map();
  const perMuniLayers = [];

  for (const [code, list] of entries) {
    const muniOnly = [];
    for (const layer of list) {
      if (msabOnly && !isMsabLayer(layer)) {
        continue;
      }
      if (layer.isMerged) {
        if (!mergedLayerMap.has(layer.id)) {
          mergedLayerMap.set(layer.id, layer);
        }
      } else {
        muniOnly.push(layer);
      }
    }
    if (muniOnly.length > 0) {
      perMuniLayers.push([code, muniOnly]);
    }
  }

  const totalUniqueLayers =
    mergedLayerMap.size + perMuniLayers.reduce((acc, [, l]) => acc + l.length, 0);

  if (totalUniqueLayers === 0) {
    statusTextEl.textContent = msabOnly
      ? 'この地域に公開されている MSAB-PD データはありません。'
      : '表示可能なレイヤーが見つかりませんでした。';
    return;
  }

  statusTextEl.textContent = msabOnly
    ? `${totalUniqueLayers} 件の MSAB-PD（町丁・大字境界）レイヤーを表示しています。`
    : `${totalUniqueLayers} 件のレイヤーを表示できます。`;

  const appendLayerGroup = (groupTitle, layerList) => {
    if (layerList.length === 0) return;

    const groupEl = document.createElement('div');
    groupEl.className = 'dataset-group';

    const titleEl = document.createElement('div');
    titleEl.className = 'dataset-group-title';
    titleEl.textContent = groupTitle;
    groupEl.appendChild(titleEl);

    for (const layer of layerList) {
      groupEl.appendChild(
        createCitizenLayerRow(layer, onToggleLayer, wsConfig, statusTextEl, msabOnly, onZoomLayer),
      );
    }

    activeLayersEl.appendChild(groupEl);
  };

  if (mergedLayerMap.size > 0) {
    const groupedMerged = new Map();
    for (const layer of mergedLayerMap.values()) {
      const prefLabel = PREF_NAMES[layer.regionCode] || layer.regionCode || '広域・全国';
      const scopeKey = layer.bureauCode || layer.regionCode || 'general';
      const scopeLabel = layer.bureauName
        ? `${prefLabel} ${layer.bureauName}（マージ済みデータ）`
        : `${prefLabel}（マージ済みデータ）`;

      if (!groupedMerged.has(scopeKey)) {
        groupedMerged.set(scopeKey, { label: scopeLabel, layers: [] });
      }
      groupedMerged.get(scopeKey).layers.push(layer);
    }

    for (const { label, layers } of groupedMerged.values()) {
      appendLayerGroup(label, layers);
    }
  }

  for (const [code, list] of perMuniLayers) {
    const info = municipalities[code];
    const muniLabel = info?.fullName ? `${info.fullName} (${code})` : `自治体コード: ${code}`;
    appendLayerGroup(muniLabel, list);
  }
}
