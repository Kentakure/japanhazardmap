// public/viewer/adapters/pictogram-sprite-expressions.js

import {
  SPRITE_IDS,
  buildLayerToken,
  buildCoalescedStr,
  hasAnySubstring,
} from './pictogram-sprite-ids.js';

export { SPRITE_IDS };

function buildEvacuationIconExpression(token) {
  const facilityStr = buildCoalescedStr([
    '施設の種類',
    '施設・場所の種別',
    '区分',
    'P20_004',
    '備考',
    '施設・場所名',
    '名称',
  ]);
  const tsunamiFlag = ['to-string', ['coalesce', ['get', '津波'], ['get', 'P20_008'], '']];
  const volcanoFlag = ['to-string', ['coalesce', ['get', '火山現象'], ['get', 'P20_010'], '']];

  const defaultIcon = /DesignatedEvacuationShelters/i.test(token)
    ? SPRITE_IDS.MAP_SAFETY_EVAC_FACILITY
    : SPRITE_IDS.MAP_PLACE_OF_REFUGE;

  return [
    'case',
    hasAnySubstring(facilityStr, ['津波避難ビル']),
    SPRITE_IDS.JIS_TSUNAMI_BLDG,
    hasAnySubstring(facilityStr, ['退避壕', '退避ごう', '噴石', 'シェルター']),
    SPRITE_IDS.JIS_SHELTER_INDOOR,
    [
      'any',
      hasAnySubstring(facilityStr, ['津波避難場所', '津波']),
      ['==', tsunamiFlag, '1'],
      ['==', tsunamiFlag, '○'],
    ],
    SPRITE_IDS.JIS_TSUNAMI_SITE,
    ['any', ['==', volcanoFlag, '1'], ['==', volcanoFlag, '○']],
    SPRITE_IDS.JIS_SHELTER_INDOOR,
    [
      'all',
      hasAnySubstring(facilityStr, ['避難所']),
      hasAnySubstring(facilityStr, ['緊急避難場所', '避難場所']),
    ],
    SPRITE_IDS.MAP_SEF_AND_POR,
    hasAnySubstring(facilityStr, ['指定避難所', '避難所']),
    SPRITE_IDS.MAP_SAFETY_EVAC_FACILITY,
    hasAnySubstring(facilityStr, ['緊急避難場所', '避難場所']),
    SPRITE_IDS.MAP_PLACE_OF_REFUGE,
    defaultIcon,
  ];
}

function buildMonumentIconExpression() {
  const disasterStr = buildCoalescedStr(['災害種別', '災害名', '伝承内容', 'disaster_type']);

  return [
    'case',
    [
      'any',
      hasAnySubstring(disasterStr, ['、', '・', '，', ',']),
      [
        'all',
        hasAnySubstring(disasterStr, ['地震']),
        hasAnySubstring(disasterStr, ['津波', '洪水', '火山', '土砂']),
      ],
    ],
    SPRITE_IDS.NDM_GENERIC,
    hasAnySubstring(disasterStr, ['津波', '高潮']),
    SPRITE_IDS.NDM_TSUNAMI,
    hasAnySubstring(disasterStr, ['地震']),
    SPRITE_IDS.NDM_EARTHQUAKE,
    hasAnySubstring(disasterStr, ['火山', '噴火']),
    SPRITE_IDS.NDM_VOLCANO,
    hasAnySubstring(disasterStr, [
      '洪水',
      '水害',
      '内水',
      '氾濫',
      '豪雨',
      '土石流',
      'がけ崩れ',
      '地滑り',
      '土砂',
    ]),
    SPRITE_IDS.NDM_FLOOD,
    SPRITE_IDS.NDM_OTHERS,
  ];
}

function buildVolcanicFacilityIconExpression() {
  const typeStr = buildCoalescedStr([
    '施設種別',
    '施設・場所の種別',
    '種別',
    '区分',
    '施設名',
    '名称',
  ]);

  return [
    'case',
    hasAnySubstring(typeStr, ['退避舎', 'ロッジ', '山小屋']),
    SPRITE_IDS.VERF_VOLCANIC_LODGE,
    hasAnySubstring(typeStr, ['ヘリ', '離着陸']),
    SPRITE_IDS.VERF_HELIPORT,
    hasAnySubstring(typeStr, ['港', '避難港', '港湾']),
    SPRITE_IDS.VERF_EVACUATION_PORT,
    hasAnySubstring(typeStr, ['退避壕', '退避ごう', 'シェルター']),
    SPRITE_IDS.JIS_SHELTER_INDOOR,
    SPRITE_IDS.JIS_SHELTER_INDOOR,
  ];
}

function buildHazardPointIconExpression(token) {
  const isWarningStyle = /注意|warning|caution/i.test(token);
  const hazardStr = buildCoalescedStr(['災害種別', '現象種別', '種別', '区分', '名称']);

  if (isWarningStyle) {
    return [
      'case',
      hasAnySubstring(hazardStr, ['津波']),
      SPRITE_IDS.WARN_TSUNAMI,
      hasAnySubstring(hazardStr, ['土石流']),
      SPRITE_IDS.WARN_DEBRIS_FLOW,
      hasAnySubstring(hazardStr, ['がけ崩れ', '地滑り', '急傾斜', '土砂']),
      SPRITE_IDS.WARN_LANDSLIDE,
      hasAnySubstring(hazardStr, ['洪水', '内水', '氾濫']),
      SPRITE_IDS.WARN_FLOOD,
      hasAnySubstring(hazardStr, ['火山', '噴火']),
      SPRITE_IDS.WARN_VOLCANO,
      SPRITE_IDS.WARN_FLOOD,
    ];
  }

  return [
    'case',
    hasAnySubstring(hazardStr, ['洪水', '内水', '氾濫']),
    SPRITE_IDS.HAZARD_FLOOD,
    hasAnySubstring(hazardStr, ['土石流']),
    SPRITE_IDS.HAZARD_DEBRIS_FLOW,
    hasAnySubstring(hazardStr, ['津波', '高潮']),
    SPRITE_IDS.HAZARD_TSUNAMI,
    hasAnySubstring(hazardStr, ['がけ崩れ', '地滑り', '急傾斜', '土砂']),
    SPRITE_IDS.HAZARD_LANDSLIDE,
    hasAnySubstring(hazardStr, ['火事', '火災', '延焼']),
    SPRITE_IDS.HAZARD_FIRE,
    hasAnySubstring(hazardStr, ['火山', '噴火']),
    SPRITE_IDS.HAZARD_VOLCANO,
    hasAnySubstring(hazardStr, ['地震']),
    SPRITE_IDS.HAZARD_EARTHQUAKE,
    SPRITE_IDS.HAZARD_EARTHQUAKE,
  ];
}

export function isGustLayer(token) {
  return /(?:AppearancePoint_Gust|DisappearancePoint_Gust|^(?:A30b)(?:[^A-Za-z0-9]|$))/i.test(
    token,
  );
}

export function resolvePictogramSpriteSpec(layer) {
  const token = buildLayerToken(layer);

  // 竜巻等の突風（A30b / AppearancePoint_Gust / DisappearancePoint_Gust）は専用高視認性マーカーを使うため null を返す
  if (/(?:AppearancePoint_Gust|DisappearancePoint_Gust|^(?:A30b)(?:[^A-Za-z0-9]|$))/i.test(token)) {
    return null;
  }
  if (/DesignatedEvacuation|^(?:P20)(?:[^A-Za-z0-9]|$)/i.test(token)) {
    return { iconImage: buildEvacuationIconExpression(token), baseSize1x: 0.45 };
  }
  if (/NaturalDisasterMonument/i.test(token)) {
    return { iconImage: buildMonumentIconExpression(), baseSize1x: 0.45 };
  }
  if (/VolcanicEvacuationRelatedFacilities/i.test(token)) {
    return { iconImage: buildVolcanicFacilityIconExpression(), baseSize1x: 0.45 };
  }
  if (/^(?:A48)(?:[^A-Za-z0-9]|$)/i.test(token)) {
    return { iconImage: buildHazardPointIconExpression(token), baseSize1x: 0.42 };
  }
  return null;
}
