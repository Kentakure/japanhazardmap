// public/viewer/print/print-legend-infer.js

import { SPRITE_IDS } from '../adapters/pictogram-sprite-ids.js';
import { SPRITE_LEGEND_LABELS } from './print-legend-icons.js';

export function inferFeaturePictogramId(feat, layer) {
  const iconLayout = feat.layer?.layout?.['icon-image'];
  if (typeof iconLayout === 'string' && SPRITE_LEGEND_LABELS[iconLayout]) {
    return iconLayout;
  }

  const p = feat.properties || {};
  const token = [layer?.datasetId, layer?.fileName, layer?.id, feat.layer?.id]
    .filter(Boolean)
    .join(' ');

  if (/NaturalDisasterMonument/i.test(token)) {
    const dStr = String(p['災害種別'] ?? p['災害名'] ?? p['伝承内容'] ?? p.disaster_type ?? '');
    if (/[、・，,]/.test(dStr)) return SPRITE_IDS.NDM_GENERIC;
    if (/津波|高潮/.test(dStr)) return SPRITE_IDS.NDM_TSUNAMI;
    if (/地震/.test(dStr)) return SPRITE_IDS.NDM_EARTHQUAKE;
    if (/火山|噴火/.test(dStr)) return SPRITE_IDS.NDM_VOLCANO;
    if (/洪水|水害|内水|氾濫|豪雨|土石流|がけ崩れ|地滑り|土砂/.test(dStr)) {
      return SPRITE_IDS.NDM_FLOOD;
    }
    return SPRITE_IDS.NDM_OTHERS;
  }

  if (/DesignatedEvacuation|(?:^|[^A-Za-z0-9])P20(?:[^A-Za-z0-9]|$)/i.test(token)) {
    const fStr = [
      p['施設の種類'],
      p['施設・場所の種別'],
      p['区分'],
      p.P20_004,
      p['備考'],
      p['施設・場所名'],
      p['名称'],
    ]
      .filter(Boolean)
      .join(' ');
    if (fStr.includes('津波避難ビル')) return SPRITE_IDS.JIS_TSUNAMI_BLDG;
    if (/退避壕|退避ごう|噴石|シェルター/.test(fStr)) return SPRITE_IDS.JIS_SHELTER_INDOOR;
    if (/津波避難場所|津波/.test(fStr) || String(p['津波'] ?? p.P20_008) === '1') {
      return SPRITE_IDS.JIS_TSUNAMI_SITE;
    }
    if (fStr.includes('避難所') && /緊急避難場所|避難場所/.test(fStr)) {
      return SPRITE_IDS.MAP_SEF_AND_POR;
    }
    if (/指定避難所|避難所/.test(fStr)) return SPRITE_IDS.MAP_SAFETY_EVAC_FACILITY;
    if (/緊急避難場所|避難場所/.test(fStr)) return SPRITE_IDS.MAP_PLACE_OF_REFUGE;
    return /DesignatedEvacuationShelters/i.test(token)
      ? SPRITE_IDS.MAP_SAFETY_EVAC_FACILITY
      : SPRITE_IDS.MAP_PLACE_OF_REFUGE;
  }

  return null;
}
