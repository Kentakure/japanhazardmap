// Runtime/core/ksj/ksj_codelist_rules/W01.js

/**
 * KSJ W01 ダム
 * CodeList Resolver (v5)
 */

export function resolveW01CodeList(datasetId, fieldCode) {
  if (datasetId !== "W01") return null;
  if (!fieldCode) return null;

  if (fieldCode === "W01_005") return "damType";
  if (fieldCode === "W01_006") return "damPurpose";
  if (fieldCode === "W01_011") return "damInstitution";
  if (fieldCode === "W01_014") return "locationAccuracy";

  return null;
}

// ★ default export（rule_index.js が必要としている）
export default {
  identifier: "W01",

  // ★ resolveW01CodeList を default に含める（必須）
  resolveW01CodeList,

  rules: {
    W01_005: "damType",
    W01_006: "damPurpose",
    W01_011: "damInstitution",
    W01_014: "locationAccuracy"
  },

  codeListFiles: {
    damType: "W01_codelists.json",
    damPurpose: "W01_codelists.json",
    damInstitution: "W01_codelists.json",
    locationAccuracy: "W01_codelists.json"
  },

  passthroughFields: [
    "W01_001",
    "W01_002",
    "W01_003",
    "W01_004",
    "W01_007",
    "W01_008",
    "W01_009",
    "W01_010",
    "W01_012",
    "W01_013",
    "W01_015",
    "W01_016",
    "W01_017",
    "W01_018",
    "W01_019",
    "W01_020"
  ]
};

export const fieldLabels = {
  "W01_001": "ダム名",
  "W01_002": "ダムコード",
  "W01_003": "水系名",
  "W01_004": "河川名",
  "W01_005": "形式",
  "W01_006": "目的",
  "W01_007": "ダム規模（堤高）",
  "W01_008": "ダム規模（堤頂長）",
  "W01_009": "堤体積",
  "W01_010": "総貯水量",
  "W01_011": "ダム事業者",
  "W01_012": "竣工年",
  "W01_013": "所在地",
  "W01_014": "位置情報精度"
};
