// public/viewer/print/print-manual-apply.js

import { getPrintFrameBBox } from './print-frame-geo.js';
import { selectRepresentativeHazardLayers } from './hazard-dataset-filter.js';
import { updateActiveLayersBadge } from './print-layers-ui.js';

async function waitForLayersAndTilesSettled(map, timeoutMs = 15000) {
  await new Promise((r) => setTimeout(r, 80));

  await new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      clearInterval(poller);
      resolve();
    };
    const timer = setTimeout(finish, timeoutMs);
    const poller = setInterval(() => {
      const pending = document.querySelectorAll(
        '#print-layers-list input[type="checkbox"]:disabled',
      ).length;
      if (pending === 0 && map.loaded() && map.areTilesLoaded() && !map.isMoving()) {
        finish();
      }
    }, 200);
  });
}

export async function applyParamsToPrintFrame({
  map,
  frameEl,
  formatSelect,
  statusEl,
  layerController,
  manualCtrl,
  lat,
  lng,
  paperSpec,
  radiusMeters,
  rawFmt = 'pdf',
  parsedDs = [],
  shouldPin = true,
  scaleMultiplier = null,
  shouldLegend = null,
}) {
  const fmt = rawFmt === 'jpg' || rawFmt === 'jpeg' ? 'jpeg' : rawFmt;
  const dsList = parsedDs.length > 0 ? parsedDs : ['ALL'];

  const radio = document.querySelector(`input[name="paper"][value="${paperSpec.key}"]`);
  if (radio && !radio.checked) {
    radio.checked = true;
    radio.dispatchEvent(new Event('change', { bubbles: true }));
  }
  if (formatSelect && [...formatSelect.options].some((o) => o.value === fmt)) {
    formatSelect.value = fmt;
  }
  const scaleInput = document.getElementById('scale-input');
  if (scaleInput && Number.isFinite(scaleMultiplier)) {
    scaleInput.value = String(scaleMultiplier);
  }
  const drawLegendChk = document.getElementById('chk-draw-legend');
  if (drawLegendChk && typeof shouldLegend === 'boolean') {
    drawLegendChk.checked = shouldLegend;
  }
  const drawPinChk = document.getElementById('chk-draw-center-pin');
  if (drawPinChk && drawPinChk.checked !== shouldPin) {
    drawPinChk.checked = shouldPin;
    drawPinChk.dispatchEvent(new Event('change', { bubbles: true }));
  }

  manualCtrl.writeValues({
    lat,
    lng,
    S: paperSpec.key,
    R: radiusMeters,
    fmt: rawFmt === 'jpeg' ? 'jpg' : rawFmt,
    datasets: parsedDs,
    pin: shouldPin,
  });

  await new Promise((r) => requestAnimationFrame(r));
  const frameRect = frameEl.getBoundingClientRect();
  const shortSidePx = Math.max(120, Math.min(frameRect.width, frameRect.height));
  const latRad = (lat * Math.PI) / 180;
  const metersPerCssPx = (2 * radiusMeters) / shortSidePx;
  const targetZoom = Math.max(
    11,
    Math.min(18, Math.log2((156543.03392 * Math.cos(latRad)) / metersPerCssPx)),
  );

  map.jumpTo({ center: [lng, lat], zoom: targetZoom });

  if (layerController) {
    layerController.requestedDatasets = dsList.length > 0 ? dsList : null;
    await new Promise((r) => {
      const timer = setTimeout(r, 2500);
      map.once('idle', () => {
        clearTimeout(timer);
        r();
      });
    });

    const frameBBox = getPrintFrameBBox(map, frameEl);
    await layerController._loadLayersForBBox(
      frameBBox,
      () => `表示範囲 (lat=${lat.toFixed(6)}, lng=${lng.toFixed(6)} / R=${radiusMeters}m)`,
    );

    const candidateMap = new Map();
    for (const cb of document.querySelectorAll('#print-layers-list input[type="checkbox"]')) {
      const rawId = cb.id.replace(/^print-layer-cb-/, '');
      if (rawId) candidateMap.set(rawId, cb);
    }
    const allowedSet = new Set(dsList);
    const targetLayers = selectRepresentativeHazardLayers(
      Array.from(layerController.globalDatasets || []),
      allowedSet,
    );
    const targetIdSet = new Set(targetLayers.map((l) => l.id));

    let triggeredCount = 0;
    for (const [id, cb] of candidateMap.entries()) {
      if (cb.dataset.representative === '1' || targetIdSet.has(id)) {
        if (!cb.checked) {
          cb.checked = true;
          cb.dispatchEvent(new Event('change', { bubbles: true }));
          triggeredCount++;
        }
      }
    }

    if (
      triggeredCount > 0 ||
      document.querySelector('#print-layers-list input[type="checkbox"]:disabled')
    ) {
      if (statusEl) {
        statusEl.textContent = `ハザードレイヤーと地図タイルの描画完了を待機しています...`;
      }
      await waitForLayersAndTilesSettled(map, 15000);
    }

    updateActiveLayersBadge(layerController.activeLayers.size);
  }

  if (statusEl) {
    statusEl.textContent = `表示反映完了: lat=${lat.toFixed(6)}, lng=${lng.toFixed(6)} / ${paperSpec.label} / R=${radiusMeters}m`;
  }
  return { lat, lng, paperSpec, radiusMeters, dsList };
}
