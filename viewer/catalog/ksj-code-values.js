// public/viewer/catalog/ksj-code-values.js

import { PREF_NAMES } from '../citizen/citizen-geo.js';

const DEPTH_RANK_6 = {
  1: '0.5m未満',
  2: '0.5m以上3.0m未満（1階軒下まで浸水）',
  3: '3.0m以上5.0m未満（2階軒下まで浸水）',
  4: '5.0m以上10.0m未満（3階以上まで浸水）',
  5: '10.0m以上20.0m未満',
  6: '20.0m以上',
};

const DEPTH_RANK_3 = {
  1: '0.5m未満',
  2: '0.5m以上3.0m未満',
  3: '3.0m以上',
};

const DURATION_RANK = {
  1: '12時間未満',
  2: '12時間以上1日未満',
  3: '1日以上3日未満',
  4: '3日以上1週間未満',
  5: '1週間以上2週間未満',
  6: '2週間以上',
};

const CREATING_TYPE = {
  1: '国土交通大臣（国管理河川）',
  2: '都道府県知事（都道府県管理河川）',
  3: '市町村長',
};

const HAZARDOUS_AREA_TYPE = {
  1: '家屋倒壊等氾濫想定区域（氾濫流）',
  2: '家屋倒壊等氾濫想定区域（河岸浸食）',
};

const LOCATION_ACCURACY = {
  1: '街区レベル（高精度）',
  2: '大字・町丁目レベル',
  3: '市区町村レベル',
  9: '不明',
};

const AGENCY_CODE = {
  1: '国土交通省',
  2: '農林水産省（林野庁）',
  3: '農林水産省（農村振興局）',
};

export const KSJ_CODE_VALUE_LABELS = {
  // A22: 豪雪地帯
  A22_009: { 1: '豪雪地帯', 2: '特別豪雪地帯' },
  A22_050001: LOCATION_ACCURACY,
  A22_40009: LOCATION_ACCURACY,

  // A23: 特殊土壌地帯
  A23_009: {
    1: 'シラス地帯',
    2: 'ボラ・コラ・アカホヤ地帯',
    3: '花崗岩風化土地帯',
    4: 'ヨナ地帯',
    5: '急傾斜地帯',
  },

  // A30b: 竜巻等の突風
  A30b_002: {
    1: '竜巻',
    2: 'ダウンバースト',
    3: 'ガストフロント',
    4: 'じん旋風',
    5: '漏斗雲',
    6: 'その他の突風',
    7: '竜巻またはダウンバースト',
  },
  A30b_013: {
    0: 'F0（17〜32 m/s）',
    1: 'F1（33〜49 m/s）',
    2: 'F2（50〜69 m/s）',
    3: 'F3（70〜92 m/s）',
    4: 'F4（93〜116 m/s）',
    5: 'F5（117〜142 m/s）',
    '-1': '不明',
    99: '不明',
  },
  A30b_020: { 1: '反時計回り（低気圧性）', 2: '時計回り（高気圧性）', 9: '不明' },
  A30b_021: { 1: '陸上', 2: '海上', 3: '海上から上陸', 4: '陸上から海上へ移動', 9: '不明' },

  // A31a: 洪水浸水想定区域
  A31a_103: CREATING_TYPE,
  A31a_105: DEPTH_RANK_6,
  A31a_203: CREATING_TYPE,
  A31a_205: DEPTH_RANK_6,
  A31a_303: CREATING_TYPE,
  A31a_305: DURATION_RANK,
  A31a_403: CREATING_TYPE,
  A31a_405: HAZARDOUS_AREA_TYPE,
  A31a_503: CREATING_TYPE,
  A31a_505: HAZARDOUS_AREA_TYPE,

  // A33: 土砂災害警戒区域
  A33_001: {
    1: '土石流',
    2: '急傾斜地の崩壊（がけ崩れ）',
    3: '地滑り',
  },
  A33_002: {
    1: '土砂災害警戒区域（イエローゾーン）',
    2: '土砂災害特別警戒区域（レッドゾーン）',
    3: '土砂災害警戒区域（指定前）',
    4: '土砂災害特別警戒区域（指定前）',
  },
  A33_008: {
    0: '特別警戒区域指定済み・該当なし',
    1: '特別警戒区域未指定',
  },

  // A46: 地すべり防止区域
  'A46-a_009': AGENCY_CODE,
  'A46-b_009': AGENCY_CODE,
  'A46-c_009': AGENCY_CODE,

  // A48: 災害危険区域
  A48_004: { 1: '都道府県', 2: '市町村', 3: 'その他' },
  A48_007: {
    1: '出水（洪水・高潮・津波）',
    2: 'がけ崩れ・土砂崩壊',
    3: '地滑り',
    4: '雪崩',
    5: 'その他',
  },

  // A53: 多段階浸水想定
  A53_003: DEPTH_RANK_3,
  A53_004: DEPTH_RANK_6,

  // A54: 大規模盛土造成地
  A54_001: { 1: '谷埋め型大規模盛土造成地', 2: '腹付け型大規模盛土造成地' },

  // A56: 宅地造成等工事規制区域・特定盛土等規制区域
  A56_004: { 1: '宅地造成等工事規制区域', 2: '特定盛土等規制区域' },
  A56_005: { 1: '都道府県知事', 2: '指定都市市長', 3: '中核市市長' },

  // N10: 緊急輸送道路
  N10_002: {
    1: '第1次緊急輸送道路',
    2: '第2次緊急輸送道路',
    3: '第3次緊急輸送道路',
  },
  N10_003: {
    1: '高速自動車国道',
    2: '都市高速道路',
    3: '一般国道',
    4: '主要地方道（都道府県道）',
    5: '主要地方道（指定市道）',
    6: '一般都道府県道',
    7: '指定市の一般市道',
    8: 'その他の道路',
  },

  // W01: ダム
  W01_005: {
    1: '重力式コンクリートダム',
    2: 'アーチダム',
    3: 'ロックフィルダム',
    4: 'アースダム',
    5: '中空重力式コンクリートダム',
    6: '重力式アーチダム',
    7: 'バットレスダム',
    8: 'その他',
  },
  W01_014: LOCATION_ACCURACY,

  // W05: 河川
  W05_003: {
    1: '1級直轄区間',
    2: '1級指定区間',
    3: '2級河川区間',
    4: '準用河川区間',
    5: 'その他',
  },
};

const PREFECTURE_CODE_FIELDS = new Set([
  'A33_003',
  'A40_002',
  'A46-a_001',
  'A46-b_001',
  'A46-c_001',
  'A47_001',
  'A49_002',
  'A51_002',
  'A52_001',
  'A54_002',
  'A56_001',
  'N10_001',
]);

export function resolveKsjCodeValueLabel(fieldCode, rawValue) {
  const strVal = String(rawValue ?? '').trim();
  if (!strVal) return null;

  if (PREFECTURE_CODE_FIELDS.has(fieldCode)) {
    const padded = strVal.padStart(2, '0');
    if (PREF_NAMES[padded]) {
      return PREF_NAMES[padded];
    }
  }

  const fieldMap = KSJ_CODE_VALUE_LABELS[fieldCode];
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
