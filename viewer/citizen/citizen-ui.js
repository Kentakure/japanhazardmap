// public/viewer/citizen/citizen-ui.js

import { PREF_NAMES } from './citizen-geo.js';
import { CitizenPanelController } from './citizen-ui-panels.js';
import { renderMunicipalityLayerDrawer } from './citizen-ui-layers.js';

export class CitizenUI {
  constructor({
    municipalities,
    onSelectMuni,
    onToggleLayer,
    onZoomLayer = null,
    msabOnly = false,
    includeEmptyMunicipalities = false,
  }) {
    this.municipalities = municipalities;
    this.onSelectMuni = onSelectMuni;
    this.onToggleLayer = onToggleLayer;
    this.onZoomLayer = onZoomLayer;
    this.msabOnly = Boolean(msabOnly);
    this.includeEmptyMunicipalities = Boolean(includeEmptyMunicipalities);

    this.panels = new CitizenPanelController();

    this.prefSelect = document.getElementById('pref-select');
    this.muniSelect = document.getElementById('muni-select');
    this.btnNearby = document.getElementById('btn-nearby');

    this.drawerTitle = document.getElementById('drawer-title');
    this.statusText = document.getElementById('status-text');
    this.activeLayersEl = document.getElementById('active-layers');
  }

  collapseTopbar() {
    this.panels.collapseTopbar();
  }

  expandTopbar() {
    this.panels.expandTopbar();
  }

  collapseDrawer() {
    this.panels.collapseDrawer();
  }

  expandDrawer() {
    this.panels.expandDrawer();
  }

  _hasTargetDatasets(info) {
    if (this.includeEmptyMunicipalities) return true;
    return Array.isArray(info?.datasetIds) && info.datasetIds.length > 0;
  }

  initDropdowns() {
    const availablePrefs = new Map();
    for (const [code, info] of Object.entries(this.municipalities)) {
      if (!this._hasTargetDatasets(info)) continue;
      const prefCode = info.prefectureCode || code.slice(0, 2);
      if (!availablePrefs.has(prefCode)) {
        availablePrefs.set(prefCode, info.prefectureName || PREF_NAMES[prefCode] || '');
      }
    }

    for (const [prefCode, prefName] of Array.from(availablePrefs.entries()).sort()) {
      const opt = document.createElement('option');
      opt.value = prefCode;
      opt.textContent = `${prefCode} ${prefName}`;
      this.prefSelect.appendChild(opt);
    }

    this.prefSelect.addEventListener('change', () => {
      this.updateMuniDropdown(this.prefSelect.value);
    });

    this.muniSelect.addEventListener('change', () => {
      const code = this.muniSelect.value;
      if (code && this.onSelectMuni) {
        this.onSelectMuni(code);
      }
    });
  }

  updateMuniDropdown(prefCode) {
    this.muniSelect.innerHTML = '';

    if (!prefCode) {
      this.muniSelect.disabled = true;
      this.muniSelect.innerHTML = '<option value="">先に都道府県を選択</option>';
      return;
    }

    const muniCodes = Object.entries(this.municipalities)
      .filter(([code, info]) => code.startsWith(prefCode) && this._hasTargetDatasets(info))
      .map(([code]) => code)
      .sort();

    const defaultOpt = document.createElement('option');
    defaultOpt.value = '';
    defaultOpt.textContent = `市区町村を選択 (${muniCodes.length}件)`;
    this.muniSelect.appendChild(defaultOpt);

    for (const code of muniCodes) {
      const info = this.municipalities[code];
      const label = info?.fullName ? `${info.fullName} (${code})` : `自治体コード: ${code}`;
      const opt = document.createElement('option');
      opt.value = code;
      opt.textContent = label;
      this.muniSelect.appendChild(opt);
    }
    this.muniSelect.disabled = false;
  }

  setNearbyLoading(isLoading) {
    this.btnNearby.disabled = isLoading;
    this.btnNearby.textContent = isLoading
      ? '位置情報を取得中...'
      : '📍 現在地周辺（半径500m）を表示';
  }

  async renderMunicipalityLayers(muniDatasetsMap, title) {
    this.expandDrawer();
    await renderMunicipalityLayerDrawer({
      muniDatasetsMap,
      municipalities: this.municipalities,
      title,
      drawerTitleEl: this.drawerTitle,
      statusTextEl: this.statusText,
      activeLayersEl: this.activeLayersEl,
      onToggleLayer: this.onToggleLayer,
      onZoomLayer: this.onZoomLayer,
      msabOnly: this.msabOnly,
    });
  }
}
