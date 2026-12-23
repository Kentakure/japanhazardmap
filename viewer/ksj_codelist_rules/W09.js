// Runtime/core/ksj/ksj_codelist_rules/W09.js

/**
 * KSJ W09 湖沼データ
 * CodeList Resolver (v5)
 */

export function resolveW09CodeList(datasetId, fieldCode) {
  if (datasetId !== "W09") return null;
  if (!fieldCode) return null;

  // 行政区域コード（都道府県＋市区町村）
  if (fieldCode === "W09_002") {
    return "municipalityCode";
  }

  return null;
}

// ★ default export（rule_index.js が必要としている）
export default {
  identifier: "W09",

  // ★ resolveW09CodeList を default に含める（必須）
  resolveW09CodeList,

  rules: {
    W09_002: "municipalityCode"
  },

  codeListFiles: {
    municipalityCode: "AdministrativeAreaCode.json"
  },

  passthroughFields: [
    "W09_001",
    "W09_003",
    "W09_004",
    "W09_005",
    "W09_006",
    "W09_007",
    "W09_008",
    "W09_009",
    "W09_010",
    "W09_011",
    "W09_012",
    "W09_013",
    "W09_014",
    "W09_015",
    "W09_016",
    "W09_017",
    "W09_018",
    "W09_019",
    "W09_020",
    "W09_021",
    "W09_022",
    "W09_023",
    "W09_024",
    "W09_025",
    "W09_026",
    "W09_027",
    "W09_028",
    "W09_029",
    "W09_030"
  ]
};

export const fieldLabels = {
  "W09_001": "湖沼名",
  "W09_002": "行政区域",
  "W09_003": "最大水深",
  "W09_004": "水面標高"
};
