// public/viewer/print/print-layer-row.js

import { resolveHazardStyle, resolveHazardJapaneseName } from '../map/hazard-styles.js';
import { resolveCodeListStyleSpec } from '../adapters/ksj-codelist-styles.js';
import { extractLayerSourceAndDate } from './print-legend-source.js';

export function createPrintLayerRow({
  layer,
  activeLayers,
  onToggleLayer,
  onZoomLayer,
  autoSelectIds = null,
  representativeIds = null,
}) {
  const row = document.createElement('div');
  row.className = 'print-layer-choice';
  row.style.justifyContent = 'space-between';

  const label = document.createElement('label');
  label.style.display = 'flex';
  label.style.alignItems = 'flex-start';
  label.style.gap = '8px';
  label.style.flex = '1';
  label.style.cursor = 'pointer';
  label.style.minWidth = '0';

  const cb = document.createElement('input');
  cb.id = `print-layer-cb-${String(layer.id).replace(/[^A-Za-z0-9_-]/g, '_')}`;
  cb.name = cb.id;
  cb.type = 'checkbox';
  cb.checked = activeLayers.has(layer.id);
  if (!representativeIds || representativeIds.has(layer.id)) {
    cb.dataset.representative = '1';
  }

  const preset = resolveHazardStyle(layer);
  const spec = resolveCodeListStyleSpec(layer);
  const swatch = document.createElement('span');
  swatch.style.display = 'inline-block';
  swatch.style.width = '12px';
  swatch.style.height = '12px';
  swatch.style.marginTop = '3px';
  swatch.style.borderRadius = '2px';
  swatch.style.flexShrink = '0';

  if (spec?.entries[0]?.palette.groupKey === 'zoneType') {
    swatch.style.background = 'linear-gradient(135deg, #facc15 50%, #ef4444 50%)';
    swatch.style.border = '1px solid #b91c1c';
  } else if (spec) {
    swatch.style.background = 'linear-gradient(135deg, #bae6fd 0%, #0284c7 55%, #9333ea 100%)';
    swatch.style.border = '1px solid #1d4ed8';
  } else {
    swatch.style.backgroundColor = preset.fillColor;
    swatch.style.border = `1px solid ${preset.lineColor}`;
  }

  const textWrap = document.createElement('span');
  textWrap.style.display = 'flex';
  textWrap.style.flexDirection = 'column';
  textWrap.style.gap = '3px';
  textWrap.style.minWidth = '0';

  const jaName = resolveHazardJapaneseName(layer);
  const fileLabel = layer.fileName || layer.id;
  const span = document.createElement('span');
  span.style.wordBreak = 'break-all';
  span.textContent = jaName !== fileLabel ? `${jaName} (${fileLabel})` : fileLabel;
  textWrap.appendChild(span);

  const sourceInfo = extractLayerSourceAndDate(layer);
  if (sourceInfo?.shortTag) {
    const sourceBadge = document.createElement('span');
    sourceBadge.className = 'layer-source-badge';
    sourceBadge.textContent = `📊 ${sourceInfo.shortTag}`;
    textWrap.appendChild(sourceBadge);
  }

  label.append(cb, swatch, textWrap);
  row.appendChild(label);

  const zoomBtn = document.createElement('button');
  zoomBtn.type = 'button';
  zoomBtn.textContent = '🔍 ズーム';
  zoomBtn.title = 'このレイヤーの該当地点へ移動';
  zoomBtn.style.cssText =
    'flex-shrink:0;font-size:11px;padding:2px 6px;background:#f1f5f9;color:#0369a1;border:1px solid #bae6fd;border-radius:4px;cursor:pointer;white-space:nowrap;';
  zoomBtn.style.display = cb.checked ? 'inline-block' : 'none';

  if (onZoomLayer) {
    zoomBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      onZoomLayer(layer, jaName);
    });
  }

  cb.addEventListener('change', async () => {
    cb.disabled = true;
    try {
      await onToggleLayer(layer, cb.checked, jaName, fileLabel);
      zoomBtn.style.display = cb.checked ? 'inline-block' : 'none';
    } catch {
      cb.checked = false;
      zoomBtn.style.display = 'none';
    } finally {
      cb.disabled = false;
    }
  });

  if (onZoomLayer) {
    row.appendChild(zoomBtn);
  }

  if (autoSelectIds instanceof Set && autoSelectIds.has(layer.id) && !cb.checked) {
    cb.checked = true;
    cb.dispatchEvent(new Event('change', { bubbles: true }));
  }

  return row;
}
