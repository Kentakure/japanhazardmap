// Runtime/core/ksj/ksj_codelist_rules/W05.js

/**
 * KSJ W05 河川データ（流路・河川ノード）
 * CodeList Resolver (v5)
 */

export function resolveW05CodeList(datasetId, fieldCode) {
  if (datasetId !== "W05") return null;
  if (!fieldCode) return null;

  // 水系域コード（上位6桁）
  if (fieldCode === "W05_001") return "waterSystemCode";

  // 河川コード（10桁）
  if (fieldCode === "W05_002") return "riverCode";

  // 区間種別（1級直轄区間など）
  if (fieldCode === "W05_003") return "sectionType";

  // 原典資料種別（河川基盤地図・数値地図など）
  if (fieldCode === "W05_005") return "originalDataType";

  return null;
}

// ★ default export（rule_index.js が必要としている）
export default {
  identifier: "W05",

  // ★ resolveW05CodeList を default に含める（必須）
  resolveW05CodeList,

  rules: {
    W05_001: "waterSystemCode",
    W05_002: "riverCode",
    W05_003: "sectionType",
    W05_005: "originalDataType"
  },

  codeListFiles: {
    waterSystemCode: "W05_codelists.json",
    riverCode: "W05_codelists.json",
    sectionType: "W05_codelists.json",
    originalDataType: "W05_codelists.json"
  },

  passthroughFields: [
    "W05_004",
    "W05_006",
    "W05_007",
    "W05_008",
    "W05_009",
    "W05_010",
    "W05_011",
    "W05_012",
    "W05_013",
    "W05_014",
    "W05_015",
    "W05_016",
    "W05_017",
    "W05_018",
    "W05_019",
    "W05_020",
    "W05_021",
    "W05_022",
    "W05_023",
    "W05_024",
    "W05_025",
    "W05_026",
    "W05_027",
    "W05_028",
    "W05_029",
    "W05_030"
  ]
};

export const fieldLabels = {
  "W05_000": "河川端点ID",
  "W05_001": "水系域コード",
  "W05_002": "河川コード",
  "W05_003": "区間種別",
  "W05_004": "河川名",
  "W05_005": "原典資料種別",
  "W05_006": "流下方向判定",
  "W05_007": "河川始点",
  "W05_008": "河川終点",
  "W05_009": "流路始点",
  "W05_010": "流路終点",
  "W05_011": "標高"
};
