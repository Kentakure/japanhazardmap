// public/viewer/adapters/pictogram-sprite-ids.js

/**
 * 全29種スプライトID定義（public/disaster_pictograms/sprite/sprite.json 準拠）
 */
export const SPRITE_IDS = {
  JIS_SHELTER_INDOOR: 'JIS_Z_8210-6.1.11',
  JIS_EVAC_SITE: 'JIS_Z_8210-6.1.4',
  JIS_EVAC_SHELTER: 'JIS_Z_8210-6.1.5',
  JIS_TSUNAMI_SITE: 'JIS_Z_8210-6.1.6',
  JIS_TSUNAMI_BLDG: 'JIS_Z_8210-6.1.7',

  WARN_TSUNAMI: 'JIS_Z_8210-6.3.9',
  WARN_DEBRIS_FLOW: 'JIS_Z_8210-6.3.10',
  WARN_LANDSLIDE: 'JIS_Z_8210-6.3.11',
  WARN_FLOOD: 'JIS_Z_8210-6.3.13',
  WARN_VOLCANO: 'JIS_Z_8210-6.3.14',

  HAZARD_FLOOD: 'JIS_Z_8210-6.5.1',
  HAZARD_DEBRIS_FLOW: 'JIS_Z_8210-6.5.2',
  HAZARD_TSUNAMI: 'JIS_Z_8210-6.5.3',
  HAZARD_LANDSLIDE: 'JIS_Z_8210-6.5.4',
  HAZARD_FIRE: 'JIS_Z_8210-6.5.5',
  HAZARD_VOLCANO: 'JIS_Z_8210-6.5.6',
  HAZARD_EARTHQUAKE: 'JIS_Z_8210-6.5.7',

  MAP_PLACE_OF_REFUGE: 'Map_Symbol_Place_Of_Refuge',
  MAP_SEF_AND_POR: 'Map_Symbol_SEF_and_POR',
  MAP_SAFETY_EVAC_FACILITY: 'Map_Symbol_Safety_Evacuation_Facility',

  NDM_EARTHQUAKE: 'NDM_Earthquake',
  NDM_FLOOD: 'NDM_Flood',
  NDM_GENERIC: 'NDM_Generic',
  NDM_OTHERS: 'NDM_Others',
  NDM_TSUNAMI: 'NDM_Tsunami',
  NDM_VOLCANO: 'NDM_Volcano',

  VERF_EVACUATION_PORT: 'VERF_Evacuation_Port',
  VERF_HELIPORT: 'VERF_Heliport',
  VERF_VOLCANIC_LODGE: 'VERF_Volcanic_Lodge',
};

export function buildLayerToken(layer) {
  return [layer?.datasetId, layer?.fileName, layer?.id, layer?.name, layer?.titleJa]
    .filter(Boolean)
    .join(' ');
}

export function buildCoalescedStr(fields) {
  return ['to-string', ['coalesce', ...fields.map((f) => ['get', f]), '']];
}

export function hasAnySubstring(expr, tokens) {
  const checks = tokens.map((t) => ['>=', ['index-of', t, expr], 0]);
  return checks.length === 1 ? checks[0] : ['any', ...checks];
}
