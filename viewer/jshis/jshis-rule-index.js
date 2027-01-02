// public/viewer/jshis/jshis-rule-index.js

import AF01, { fieldLabels as AF01Labels, codeValueLabels as AF01Values } from './AF01.js';
import AF02, { fieldLabels as AF02Labels, codeValueLabels as AF02Values } from './AF02.js';

export const jshisRuleIndex = {
  AF01,
  AF02,
};

export const jshisFieldLabelsByDataset = {
  AF01: AF01Labels,
  AF02: AF02Labels,
};

export const ALL_JSHIS_FIELD_LABELS = Object.assign(
  {},
  ...Object.values(jshisFieldLabelsByDataset),
);

export const jshisCodeValueLabelsByDataset = {
  AF01: AF01Values,
  AF02: AF02Values,
};

export function resolveJshisCodeValueLabel(datasetId, fieldCode, rawValue) {
  const strVal = String(rawValue ?? '').trim();
  if (!strVal) return null;

  const dsValues = datasetId ? jshisCodeValueLabelsByDataset[datasetId] : null;
  const fieldMap =
    dsValues?.[fieldCode] || AF01Values?.[fieldCode] || AF02Values?.[fieldCode] || null;
  if (!fieldMap) return null;

  if (Object.prototype.hasOwnProperty.call(fieldMap, strVal)) {
    return fieldMap[strVal];
  }
  const numKey = Number(strVal);
  if (Number.isFinite(numKey) && Object.prototype.hasOwnProperty.call(fieldMap, numKey)) {
    return fieldMap[numKey];
  }
  return null;
}

export default jshisRuleIndex;
