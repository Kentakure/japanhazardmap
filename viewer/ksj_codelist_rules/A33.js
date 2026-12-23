// Runtime/core/ksj/ksj_codelist_rules/A33.js

/**
 * KSJ A33 土砂災害警戒区域
 * CodeList Resolver (v5)
 */

// ★ fields_index.js が必要としている関数（2 引数形式）
export function resolveA33CodeList(datasetId, fieldCode) {
  if (datasetId !== "A33") return null;
  if (!fieldCode) return null;

  const mapping = {
    A33_001: "phenomenonType",   // 現象種別コード
    A33_002: "zoneType",         // 区域区分コード
    A33_003: "prefectureCode",   // 都道府県コード
    A33_008: "unspecifiedFlag"   // 特別警戒区域未指定コード
  };

  return mapping[fieldCode] || null;
}

// ★ default export（rule_index.js が必要としている）
export default {
  identifier: "A33",

  // ★ resolveA33CodeList を default に含める（必須）
  resolveA33CodeList,

  rules: {
    A33_001: "phenomenonType",
    A33_002: "zoneType",
    A33_003: "prefectureCode",
    A33_008: "unspecifiedFlag"
  },

  codeListFiles: {
    phenomenonType: "A33_codelists.json",
    zoneType: "A33_codelists.json",
    prefectureCode: "PrefectureCode.json",
    unspecifiedFlag: "A33_codelists.json"
  },

  passthroughFields: [
    "A33_004", // 区域番号
    "A33_005", // 区域名
    "A33_006", // 所在地
    "A33_007"  // 公示日（TM_Period）
  ]
};

export const fieldLabels = {
  "A33_001": "現象の種類",
  "A33_002": "区域区分",
  "A33_003": "都道府県コード",
  "A33_004": "区域番号",
  "A33_005": "区域名",
  "A33_006": "所在地",
  "A33_007": "公示日",
  "A33_008": "特別警戒未指定フラグ"
};
