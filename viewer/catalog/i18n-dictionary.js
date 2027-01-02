// public/viewer/catalog/i18n-dictionary.js

import { fieldLabelsByDataset, ALL_KSJ_FIELD_LABELS } from '../ksj_codelist_rules/rule_index.js';
import { resolveKsjCodeValueLabel } from './ksj-code-values.js';
import {
  jshisRuleIndex,
  jshisFieldLabelsByDataset,
  ALL_JSHIS_FIELD_LABELS,
  resolveJshisCodeValueLabel,
} from '../jshis/jshis-rule-index.js';

export const DISPLAY_MODES = [
  { id: 'code_ja', label: 'コード＋日本語 (N03_001（都道府県名）)' },
  { id: 'ja_only', label: '日本語のみ (都道府県名)' },
  { id: 'bilingual', label: '日英併記 (都道府県名 / English)' },
  { id: 'code_only', label: 'フィールドコードのみ (N03_001)' },
];

const externalLangPacks = new Map();

function inferDatasetFromFieldCode(fieldCode) {
  const m = String(fieldCode || '').match(/^([A-Z]\d{2}[a-z]?(?:-[a-z0-9]+)?)[_-]/i);
  return m ? m[1] : null;
}

export class FieldDictionaryManager {
  constructor(dictionary = {}) {
    this.dictionary = dictionary || {};
    this.embeddedMetadataCache = new Map();
    this.mode = 'code_ja';
    this.primaryLang = 'ja';
  }

  setMode(mode) {
    this.mode = mode;
  }

  setPrimaryLang(lang) {
    this.primaryLang = lang;
  }

  registerLanguagePack(langCode, packData) {
    externalLangPacks.set(langCode, packData);
    for (const [datasetId, dsPatch] of Object.entries(packData || {})) {
      if (!this.dictionary[datasetId]) {
        this.dictionary[datasetId] = { datasetId, dataName: {}, fields: {} };
      }
      if (dsPatch.dataName) {
        Object.assign(this.dictionary[datasetId].dataName, dsPatch.dataName);
      }
      for (const [fieldCode, labels] of Object.entries(dsPatch.fields || {})) {
        if (!this.dictionary[datasetId].fields[fieldCode]) {
          this.dictionary[datasetId].fields[fieldCode] = {};
        }
        Object.assign(this.dictionary[datasetId].fields[fieldCode], labels);
      }
    }
  }

  registerEmbeddedFieldLabels(layerId, fieldLabels) {
    if (fieldLabels && typeof fieldLabels === 'object') {
      this.embeddedMetadataCache.set(layerId, fieldLabels);
    }
  }

  getDatasetTitle(datasetId) {
    const entry = this.dictionary?.[datasetId] || jshisRuleIndex?.[datasetId];
    if (!entry) return datasetId;
    const primary = entry.dataName?.[this.primaryLang] || entry.dataName?.ja || datasetId;
    const en = entry.dataName?.en;
    if (this.mode === 'bilingual' && en && en !== primary) {
      return `${primary} / ${en} (${datasetId})`;
    }
    return primary !== datasetId ? `${primary} (${datasetId})` : datasetId;
  }

  formatFieldLabel(datasetId, fieldCode, layerId = null) {
    if (this.mode === 'code_only') {
      return fieldCode;
    }

    const effectiveDs =
      datasetId && datasetId !== 'unknown' ? datasetId : inferDatasetFromFieldCode(fieldCode);
    const fieldDef = this.dictionary?.[effectiveDs]?.fields?.[fieldCode];
    const embeddedAlias = layerId ? this.embeddedMetadataCache.get(layerId)?.[fieldCode] : null;
    const ruleLabel =
      fieldLabelsByDataset?.[effectiveDs]?.[fieldCode] ||
      jshisFieldLabelsByDataset?.[effectiveDs]?.[fieldCode] ||
      ALL_KSJ_FIELD_LABELS?.[fieldCode] ||
      ALL_JSHIS_FIELD_LABELS?.[fieldCode] ||
      '';

    const jaLabel =
      fieldDef?.ja ||
      ruleLabel ||
      (embeddedAlias ? embeddedAlias.replace(/^[^（]+（|）$/g, '') : '');
    const primaryLabel = fieldDef?.[this.primaryLang] || jaLabel;
    const enLabel = fieldDef?.en || '';

    if (!primaryLabel) {
      return embeddedAlias || fieldCode;
    }

    if (this.mode === 'ja_only') {
      return primaryLabel;
    }

    if (this.mode === 'bilingual') {
      const biText =
        enLabel && enLabel !== primaryLabel ? `${primaryLabel} / ${enLabel}` : primaryLabel;
      return `${biText} (${fieldCode})`;
    }

    return `${primaryLabel} (${fieldCode})`;
  }

  formatFieldValue(datasetId, fieldCode, rawValue) {
    if (rawValue === null || rawValue === undefined || rawValue === '') {
      return '—';
    }
    const strVal = String(rawValue);
    if (this.mode === 'code_only') {
      return strVal;
    }

    const effectiveDs =
      datasetId && datasetId !== 'unknown' ? datasetId : inferDatasetFromFieldCode(fieldCode);
    const codeLists = this.dictionary?.[effectiveDs]?.codeLists;

    if (codeLists) {
      for (const cl of Object.values(codeLists)) {
        if (cl?.items && Object.prototype.hasOwnProperty.call(cl.items, strVal)) {
          return `${strVal}（${cl.items[strVal]}）`;
        }
      }
    }

    const builtinLabel =
      resolveKsjCodeValueLabel(fieldCode, strVal) ||
      resolveJshisCodeValueLabel(effectiveDs, fieldCode, strVal);
    if (builtinLabel) {
      return `${strVal}（${builtinLabel}）`;
    }

    return strVal;
  }
}
