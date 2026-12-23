// public/viewer/msab-release-downloads.js
import {
  fetchAllReleasesManifest,
  parseManifestEntries,
  buildFallbackEntries,
} from './msab-release-data.js';
import { createMsabReleaseModalController } from './msab-release-modal-dom.js';

export function initMsabReleaseDownloadsModal(catalogLayers = []) {
  const topbarRight = document.querySelector('#topbar .topbar-right');
  if (!topbarRight || document.getElementById('btn-msab-bulk-dl')) return;

  const triggerBtn = document.createElement('button');
  triggerBtn.id = 'btn-msab-bulk-dl';
  triggerBtn.type = 'button';
  triggerBtn.textContent = '📦 全フォーマット一括DL';
  triggerBtn.title = 'PMTiles / TopoJSON / GeoParquet / GeoPackage / Metadata 一括ダウンロード';
  triggerBtn.style.cssText =
    'background:#0ea5e9;color:#ffffff;border:1px solid #0284c7;padding:4px 10px;font-size:12px;font-weight:bold;cursor:pointer;white-space:nowrap;';

  const closeTopbarBtn = topbarRight.querySelector('#btn-topbar-close');
  if (closeTopbarBtn) {
    topbarRight.insertBefore(triggerBtn, closeTopbarBtn);
  } else {
    topbarRight.appendChild(triggerBtn);
  }

  const modalCtrl = createMsabReleaseModalController();
  let cachedEntries = null;

  triggerBtn.addEventListener('click', async () => {
    modalCtrl.openLoading();
    if (!cachedEntries) {
      const manifest = await fetchAllReleasesManifest();
      cachedEntries = manifest
        ? parseManifestEntries(manifest)
        : buildFallbackEntries(catalogLayers);
    }
    modalCtrl.showEntries(cachedEntries);
  });
}
