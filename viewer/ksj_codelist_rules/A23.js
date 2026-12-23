// Runtime/core/ksj/ksj_codelist_rules/A23.js

/**
 * KSJ A23 特殊土壌地帯
 * CodeList Resolver (v5)
 */

// ★ fields_index.js が必要としている関数（2 引数形式）
export function resolveA23CodeList(datasetId, fieldCode) {
  if (datasetId !== "A23") return null;
  if (!fieldCode) return null;

  const mapping = {
    A23_002: "municipalityCode",
    A23_009: "soilCategory"
  };

  return mapping[fieldCode] || null;
}

// ★ default export（rule_index.js が必要としている）
export default {
  identifier: "A23",

  // ★ resolveA23CodeList を default に含める（必須）
  resolveA23CodeList,

  rules: {
    A23_002: "municipalityCode",
    A23_009: "soilCategory"
  },

  codeListFiles: {
    municipalityCode: "AdministrativeAreaCode.json",
    soilCategory: "A23_codelists.json"
  },

  passthroughFields: [
    "A23_001", // 特殊土壌ID
    "A23_003", // 都道府県名
    "A23_004", // 支庁・振興局名
    "A23_005", // 郡・政令都市名
    "A23_006", // 市区町村名
    "A23_007", // 原典市区町村名
    "A23_008"  // 旧市町村名
  ]
};

export const fieldLabels = {
  "A23_001": "特殊土壌ID",
  "A23_002": "行政区域コード",
  "A23_003": "都道府県名",
  "A23_004": "支庁・振興局名",
  "A23_005": "郡・政令都市名",
  "A23_006": "市区町村名",
  "A23_007": "原典市区町村名",
  "A23_008": "旧市町村名",
  "A23_009": "特殊土壌区分コード"
};
