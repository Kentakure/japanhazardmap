// Runtime/core/ksj/ksj_codelist_rules/A46.js

/**
 * KSJ A46 地すべり防止区域
 * CodeList Resolver (v5)
 */

// ★ fields_index.js が必要としている関数（2 引数形式）
export function resolveA46CodeList(datasetId, fieldCode) {
  if (datasetId !== "A46") return null;
  if (!fieldCode) return null;

  const mapping = {
    // 都道府県コード
    "A46-a_001": "prefectureCode",
    "A46-b_001": "prefectureCode",
    "A46-c_001": "prefectureCode",

    // 行政区域コード
    "A46-a_002": "municipalityCode",
    "A46-b_002": "municipalityCode",
    "A46-c_002": "municipalityCode",

    // 所管省庁コード
    "A46-a_009": "agencyCode",
    "A46-b_009": "agencyCode",
    "A46-c_009": "agencyCode"
  };

  return mapping[fieldCode] || null;
}

// ★ default export（rule_index.js が必要としている）
export default {
  identifier: "A46",

  // ★ resolveA46CodeList を default に含める（必須）
  resolveA46CodeList,

  rules: {
    "A46-a_001": "prefectureCode",
    "A46-b_001": "prefectureCode",
    "A46-c_001": "prefectureCode",

    "A46-a_002": "municipalityCode",
    "A46-b_002": "municipalityCode",
    "A46-c_002": "municipalityCode",

    "A46-a_009": "agencyCode",
    "A46-b_009": "agencyCode",
    "A46-c_009": "agencyCode"
  },

  codeListFiles: {
    prefectureCode: "PrefectureCode.json",
    municipalityCode: "AdministrativeAreaCode.json",
    agencyCode: "A46_codelists.json"
  },

  passthroughFields: [
    "A46-a_003", "A46-a_004", "A46-a_005",
    "A46-a_006", "A46-a_007", "A46-a_008",

    "A46-b_003", "A46-b_004", "A46-b_005",
    "A46-b_006", "A46-b_007", "A46-b_008",

    "A46-c_003", "A46-c_004", "A46-c_005",
    "A46-c_006", "A46-c_007", "A46-c_008"
  ]
};

export const fieldLabels = {
  "A46-a_001": "都道府県コード",
  "A46-a_002": "行政コード",
  "A46-a_003": "市町村名",
  "A46-a_004": "区域名",
  "A46-a_005": "所在地",
  "A46-a_006": "告示年月日",
  "A46-a_007": "告示番号",
  "A46-a_008": "指定面積ha",
  "A46-a_009": "所管省庁",
  "A46-b_001": "都道府県コード",
  "A46-b_002": "行政コード",
  "A46-b_003": "市町村名",
  "A46-b_004": "区域名",
  "A46-b_005": "所在地",
  "A46-b_006": "告示年月日",
  "A46-b_007": "告示番号",
  "A46-b_008": "指定面積ha",
  "A46-b_009": "所管省庁",
  "A46-c_001": "都道府県コード",
  "A46-c_002": "行政コード",
  "A46-c_003": "市町村名",
  "A46-c_004": "区域名",
  "A46-c_005": "所在地",
  "A46-c_006": "告示年月日",
  "A46-c_007": "告示番号",
  "A46-c_008": "指定面積ha",
  "A46-c_009": "所管省庁"
};
