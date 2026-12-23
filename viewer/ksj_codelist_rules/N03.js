// Runtime/core/ksj/ksj_codelist_rules/N03.js

/**
 * KSJ N03 行政区域データ
 * CodeList Resolver (v5)
 */

// ★ fields_index.js が必要としている関数（2 引数形式）
export function resolveN03CodeList(datasetId, fieldCode) {
  if (datasetId !== "N03") return null;
  if (!fieldCode) return null;

  // N03_007 のみ辞書参照あり（全国地方公共団体コード）
  if (fieldCode === "N03_007") {
    return "AdministrativeAreaCode";
  }

  return null;
}

// ★ default export（rule_index.js が必要としている）
export default {
  identifier: "N03",

  // ★ resolveN03CodeList を default に含める（必須）
  resolveN03CodeList,

  rules: {
    N03_007: "AdministrativeAreaCode"
  },

  codeListFiles: {
    AdministrativeAreaCode: "AdministrativeAreaCode.json"
  },

  passthroughFields: [
    "N03_001",
    "N03_002",
    "N03_003",
    "N03_004",
    "N03_005",
    "N03_006"
  ]
};

export const fieldLabels = {
  "N03_001": "都道府県名",
  "N03_002": "北海道の振興局名",
  "N03_003": "群名",
  "N03_004": "市区町村名",
  "N03_005": "政令指定都市の行政区域名",
  "N03_007": "全国地方公共団体コード"
};
