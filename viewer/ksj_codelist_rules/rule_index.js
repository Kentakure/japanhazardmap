// public/viewer/ksj_codelist_rules/rule_index.js

import A22m from './A22m.js';
import A22, { fieldLabels as A22Labels } from './A22.js';
import A23, { fieldLabels as A23Labels } from './A23.js';
import A30b, { fieldLabels as A30bLabels } from './A30b.js';
import A31a, { fieldLabels as A31aLabels } from './A31a.js';
import A33, { fieldLabels as A33Labels } from './A33.js';
import A40, { fieldLabels as A40Labels } from './A40.js';
import A46, { fieldLabels as A46Labels } from './A46.js';
import A47, { fieldLabels as A47Labels } from './A47.js';
import A48, { fieldLabels as A48Labels } from './A48.js';
import A49, { fieldLabels as A49Labels } from './A49.js';
import A51, { fieldLabels as A51Labels } from './A51.js';
import A52, { fieldLabels as A52Labels } from './A52.js';
import A53, { fieldLabels as A53Labels } from './A53.js';
import A54, { fieldLabels as A54Labels } from './A54.js';
import A56, { fieldLabels as A56Labels } from './A56.js';
import generic from './generic.js';
import N03, { fieldLabels as N03Labels } from './N03.js';
import N10, { fieldLabels as N10Labels } from './N10.js';
import P20, { fieldLabels as P20Labels } from './P20.js';
import W01, { fieldLabels as W01Labels } from './W01.js';
import W05, { fieldLabels as W05Labels } from './W05.js';
import W09, { fieldLabels as W09Labels } from './W09.js';

export const ruleIndex = {
  'A22-m': A22m,
  A22: A22,
  A23: A23,
  A30b: A30b,
  A31a: A31a,
  A33: A33,
  A40: A40,
  A46: A46,
  A47: A47,
  A48: A48,
  A49: A49,
  A51: A51,
  A52: A52,
  A53: A53,
  A54: A54,
  A56: A56,
  generic: generic,
  N03: N03,
  N10: N10,
  P20: P20,
  W01: W01,
  W05: W05,
  W09: W09,
};

export const fieldLabelsByDataset = {
  'A22-m': A22Labels,
  A22: A22Labels,
  A23: A23Labels,
  A30b: A30bLabels,
  A31a: A31aLabels,
  A33: A33Labels,
  A40: A40Labels,
  A46: A46Labels,
  A47: A47Labels,
  A48: A48Labels,
  A49: A49Labels,
  A51: A51Labels,
  A52: A52Labels,
  A53: A53Labels,
  A54: A54Labels,
  A56: A56Labels,
  N03: N03Labels,
  N10: N10Labels,
  P20: P20Labels,
  W01: W01Labels,
  W05: W05Labels,
  W09: W09Labels,
};

export const ALL_KSJ_FIELD_LABELS = Object.assign({}, ...Object.values(fieldLabelsByDataset));

export default ruleIndex;
