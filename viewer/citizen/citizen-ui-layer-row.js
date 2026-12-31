// public/viewer/citizen/citizen-ui-layer-row.js

import { resolveHazardStyle } from '../map/hazard-styles.js';
import { extractLayerSourceAndDate } from '../print/print-legend-source.js';

export function isMsabLayer(layer) {
  const pid = String(layer?.pipelineId || '').toUpperCase();
  const did = String(layer?.datasetId || '').toUpperCase();
  const fn = String(layer?.fileName || '').toUpperCase();
  return pid === 'MSAB_PD' || pid === 'MSAB-PD' || did.startsWith('MSAB') || fn.startsWith('MSAB');
}

export function createCitizenLayerRow(
  layer,
  onToggleLayer,
  wsConfig,
  statusTextEl,
  autoCheckAll = false,
  onZoomLayer = null,
) {
  const row = document.createElement('div');
  row.className = 'layer-item';
  row.style.justifyContent = 'space-between';

  const label = document.createElement('label');
  label.style.display = 'flex';
  label.style.alignItems = 'flex-start';
  label.style.gap = '6px';
  label.style.cursor = 'pointer';
  label.style.flex = '1';
  label.style.minWidth = '0';

  const checkbox = document.createElement('input');
  checkbox.id = `citizen-layer-cb-${String(layer.id).replace(/[^A-Za-z0-9_-]/g, '_')}`;
  checkbox.name = checkbox.id;
  checkbox.type = 'checkbox';

  const isAdminPolygon =
    layer.datasetId === 'N03' || String(layer.fileName || '').startsWith('N03');
  checkbox.checked = autoCheckAll || isAdminPolygon;

  const stylePreset = resolveHazardStyle(layer);
  const swatch = document.createElement('span');
  swatch.style.display = 'inline-block';
  swatch.style.width = '11px';
  swatch.style.height = '11px';
  swatch.style.marginTop = '3px';
  swatch.style.borderRadius = '2px';
  swatch.style.flexShrink = '0';
  swatch.style.backgroundColor = stylePreset.fillColor;
  swatch.style.border = `1px solid ${stylePreset.lineColor}`;

  const textWrap = document.createElement('span');
  textWrap.style.display = 'flex';
  textWrap.style.flexDirection = 'column';
  textWrap.style.gap = '3px';
  textWrap.style.minWidth = '0';

  const text = document.createElement('span');
  text.textContent = `${layer.titleJa || layer.datasetId} (${layer.fileName})`;
  textWrap.appendChild(text);

  const sourceInfo = extractLayerSourceAndDate(layer);
  if (sourceInfo?.shortTag) {
    const sourceBadge = document.createElement('span');
    sourceBadge.className = 'layer-source-badge';
    sourceBadge.textContent = `📊 ${sourceInfo.shortTag}`;
    textWrap.appendChild(sourceBadge);
  }

  label.append(checkbox, swatch, textWrap);
  row.appendChild(label);

  const actionsBox = document.createElement('div');
  actionsBox.style.cssText =
    'display:flex;align-items:center;gap:4px;flex-shrink:0;margin-left:6px;';

  const zoomBtn = document.createElement('button');
  zoomBtn.type = 'button';
  zoomBtn.textContent = '🔍 ズーム';
  zoomBtn.title = 'このレイヤーの該当地点へ移動';
  zoomBtn.style.cssText =
    'font-size:11px;padding:1px 5px;background:#f1f5f9;color:#0369a1;border:1px solid #bae6fd;border-radius:4px;cursor:pointer;white-space:nowrap;';
  zoomBtn.style.display = checkbox.checked && onZoomLayer ? 'inline-block' : 'none';

  if (onZoomLayer) {
    zoomBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      onZoomLayer(layer);
    });
    actionsBox.appendChild(zoomBtn);
  }

  const releaseHref = layer.releaseUrl || null;
  if (releaseHref) {
    const dlLink = document.createElement('a');
    dlLink.href = releaseHref;
    dlLink.target = '_blank';
    dlLink.rel = 'noopener noreferrer';
    dlLink.textContent = 'Releases';
    dlLink.title = `GitHub Releases から取得 (${layer.repoName || 'PMTiles'})`;
    dlLink.style.fontSize = '11px';
    dlLink.style.color = '#0284c7';
    dlLink.style.textDecoration = 'none';
    actionsBox.appendChild(dlLink);
  }

  if (actionsBox.childNodes.length > 0) {
    row.appendChild(actionsBox);
  }

  checkbox.addEventListener('change', async () => {
    checkbox.disabled = true;
    try {
      await onToggleLayer(layer, checkbox.checked);
      zoomBtn.style.display = checkbox.checked && onZoomLayer ? 'inline-block' : 'none';
    } catch (err) {
      console.warn(`レイヤー表示スキップ (${layer.fileName}):`, err);
      checkbox.checked = false;
      zoomBtn.style.display = 'none';
      if (statusTextEl) {
        statusTextEl.textContent = `未公開または読込不可: ${layer.fileName}`;
      }
    } finally {
      checkbox.disabled = false;
    }
  });

  if (checkbox.checked) {
    onToggleLayer(layer, true, { fitBounds: false }).catch((err) => {
      console.warn(`初期レイヤー読込スキップ (${layer.fileName}):`, err);
      checkbox.checked = false;
      zoomBtn.style.display = 'none';
    });
  }

  return row;
}
