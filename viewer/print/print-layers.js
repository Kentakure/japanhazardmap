// public/viewer/print/print-layers.js

import { loadCatalog, loadMunicipalityDatasets, loadAllDatasets } from '../catalog/catalog.js';
import { PMTilesAdapter } from '../adapters/PMTilesAdapter.js';
import { FieldDictionaryManager } from '../catalog/i18n-dictionary.js';
import { intersectsBBox } from '../citizen/citizen-geo.js';
import { CitizenUI } from '../citizen/citizen-ui.js';
import { setupMapPopup } from '../citizen/citizen-popup.js';
import { getPrintFramePadding, filterScopedGlobalDatasets } from './print-frame-geo.js';
import { bindPrintLayerSearchEvents } from './print-layers-search.js';
import {
  renderPrintLayerCheckboxes,
  initPrintDrawerTabs,
  switchPrintDrawerTab,
  updateActiveLayersBadge,
} from './print-layers-ui.js';

export class PrintLayerOverlayController {
  constructor({ map, frameEl, statusEl }) {
    this.map = map;
    this.frameEl = frameEl;
    this.statusEl = statusEl;

    this.activeLayers = new Map();
    this.requestedDatasets = null;
    this.municipalities = {};
    this.globalDatasets = [];
    this.dictionaryManager = new FieldDictionaryManager({});
    this.pmtilesAdapter = new PMTilesAdapter(map, this.dictionaryManager);
    this.ui = null;

    this.btnLoadCenter = document.getElementById('btn-load-center-layers');
    this.layersListEl = document.getElementById('print-layers-list');

    window.addEventListener('jhm:datasets-mode', (e) => {
      this.requestedDatasets = Array.isArray(e.detail) ? e.detail : null;
    });
  }

  async initialize() {
    try {
      const [catalogData, allDs] = await Promise.all([
        loadCatalog().catch(() => ({ dictionary: {}, municipalities: {} })),
        loadAllDatasets().catch(() => []),
      ]);
      this.municipalities = catalogData.municipalities || {};
      this.dictionaryManager = new FieldDictionaryManager(catalogData.dictionary || {});
      this.pmtilesAdapter = new PMTilesAdapter(this.map, this.dictionaryManager);
      this.globalDatasets = Array.isArray(allDs) ? allDs : [];

      this.ui = new CitizenUI({
        municipalities: this.municipalities,
        onSelectMuni: async (code) => {
          await this._handleSelectMunicipality(code);
        },
      });
      this.ui.initDropdowns();

      setupMapPopup(this.map, this.dictionaryManager);
      initPrintDrawerTabs();
      bindPrintLayerSearchEvents(this);
    } catch (err) {
      console.warn('[print-layers] Catalog preload warning:', err);
    }
  }

  _renderList(layers, headingText, muniFilterCode = null, { autoSelectDatasets = null } = {}) {
    this.ui?.expandDrawer();
    switchPrintDrawerTab('layers');

    renderPrintLayerCheckboxes({
      containerEl: this.layersListEl,
      layers,
      headingText,
      activeLayers: this.activeLayers,
      autoSelectDatasets,
      onToggleLayer: async (layer, checked, jaName, fileLabel) => {
        try {
          if (checked) {
            await this.pmtilesAdapter.load(layer, { fitBounds: false, muniFilterCode });
            this.activeLayers.set(layer.id, layer);
            updateActiveLayersBadge(this.activeLayers.size);
            this.statusEl.textContent = `レイヤー追加 (${this.activeLayers.size}件表示中): ${jaName}`;
          } else {
            this.pmtilesAdapter.hide(layer.id);
            this.activeLayers.delete(layer.id);
            if (Array.isArray(this.requestedDatasets) && this.requestedDatasets.includes('ALL')) {
              this.requestedDatasets = null;
            }
            updateActiveLayersBadge(this.activeLayers.size);
            this.statusEl.textContent = `レイヤー解除 (残り${this.activeLayers.size}件表示中)`;
          }
        } catch (err) {
          console.warn(`[print-layers] Layer skipped (${layer.id}):`, err.message);
          if (this.activeLayers.size > 0) {
            this.statusEl.textContent = `${this.activeLayers.size}件表示中（未整備データ ${fileLabel} はスキップ）`;
          } else {
            this.statusEl.textContent = `未整備データのためスキップ: ${fileLabel}`;
          }
          throw err;
        }
      },
      onZoomLayer: (layer, jaName) => {
        const moved = this.pmtilesAdapter.zoomToLayer(
          layer.id,
          getPrintFramePadding(this.map, this.frameEl),
        );
        this.statusEl.textContent = moved
          ? `該当地点へズームしました: ${jaName}`
          : `このレイヤーの範囲情報が見つかりませんでした: ${jaName}`;
      },
    });
  }

  async _handleSelectMunicipality(code) {
    this.ui?.expandDrawer();
    const info = this.municipalities[code];

    if (Array.isArray(info?.bbox) && info.bbox.length >= 4) {
      requestAnimationFrame(() => {
        this.map.fitBounds(
          [
            [info.bbox[0], info.bbox[1]],
            [info.bbox[2], info.bbox[3]],
          ],
          { padding: getPrintFramePadding(this.map, this.frameEl), maxZoom: 14 },
        );
      });
    }

    const list = await loadMunicipalityDatasets(code);
    const scopedGlobals = filterScopedGlobalDatasets(
      this.globalDatasets,
      new Set([code]),
      new Set([code.slice(0, 2)]),
    );
    const label = info?.fullName ? `${info.prefectureName || ''} ${info.fullName}` : code;
    this._renderList([...list, ...scopedGlobals], `${label} のレイヤー`, code);
  }

  async _loadLayersForBBox(targetBBox, headingBuilder, options = {}) {
    const matchedMunis = Object.entries(this.municipalities)
      .filter(([, info]) => intersectsBBox(targetBBox, info.bbox))
      .map(([code, info]) => ({ code, info }))
      .sort((a, b) => a.code.localeCompare(b.code));

    const matchedCodeSet = new Set(matchedMunis.map(({ code }) => code));
    const matchedPrefSet = new Set(matchedMunis.map(({ code }) => code.slice(0, 2)));

    const fetched = await Promise.all(
      matchedMunis.slice(0, 12).map(async ({ code }) => loadMunicipalityDatasets(code)),
    );
    const scopedGlobals = filterScopedGlobalDatasets(
      this.globalDatasets,
      matchedCodeSet,
      matchedPrefSet,
    );
    const combined = [...fetched.flat(), ...scopedGlobals];

    const singleCode = matchedMunis.length === 1 ? matchedMunis[0].code : null;
    this._renderList(combined, headingBuilder(matchedMunis), singleCode, options);
  }
}
