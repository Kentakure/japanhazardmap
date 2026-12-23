// Runtime/core/ksj/ksj_codelist_rules/N10.js

/**
 * KSJ N10 緊急輸送道路
 * CodeList Resolver (v5)
 */

// ★ fields_index.js が必要としている関数（2 引数形式）
export function resolveN10CodeList(datasetId, fieldCode) {
  if (datasetId !== "N10") return null;
  if (!fieldCode) return null;

  const mapping = {
    N10_001: "prefectureCode",
    N10_002: "emergencyTransportRoadClassCode",
    N10_003: "roadClassCode"
  };

  return mapping[fieldCode] || null;
}

// ★ default export（rule_index.js が必要としている）
export default {
  identifier: "N10",

  // ★ resolveN10CodeList を default に含める（必須）
  resolveN10CodeList,

  // ★ fields_index.js が参照する辞書ルール
  rules: {
    N10_001: "prefectureCode",
    N10_002: "emergencyTransportRoadClassCode",
    N10_003: "roadClassCode"
  },

  // ★ コードリストファイル
  codeListFiles: {
    prefectureCode: "PrefectureCode.json",
    emergencyTransportRoadClassCode: "N10_codelists.json",
    roadClassCode: "N10_codelists.json"
  },

  // ★ パススルーフィールド（辞書参照しないフィールド）
  passthroughFields: [
    "N10_004", // 路線名称
    "N10_005", // 任意ID
    "N10_006", // 枝ID
    "N10_007", // 資料名称
    "N10_008", // 資料年月
    "N10_009", // 供用状況（文字列: 供用中 / 未供用）
    "N10_010"  // 備考
  ]
};

export const fieldLabels = {
  "N10_001": "都道府県コード",
  "N10_002": "区分",
  "N10_003": "道路種別",
  "N10_004": "路線名称",
  "N10_005": "任意ID",
  "N10_006": "枝ID",
  "N10_007": "資料名称",
  "N10_008": "資料年月",
  "N10_009": "併用状況",
  "N10_010": "備考"
};
