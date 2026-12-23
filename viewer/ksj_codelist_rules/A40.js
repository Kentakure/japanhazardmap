// Runtime/core/ksj/ksj_codelist_rules/A40.js

/**
 * KSJ A40 津波浸水想定
 * CodeList Resolver (v5)
 */

// ★ fields_index.js が必要としている関数（2 引数形式）
export function resolveA40CodeList(datasetId, fieldCode) {
  if (datasetId !== "A40") return null;
  if (!fieldCode) return null;

  const mapping = {
    A40_002: "prefectureCode"
  };

  return mapping[fieldCode] || null;
}

// ★ default export（rule_index.js が必要としている）
export default {
  identifier: "A40",

  // ★ resolveA40CodeList を default に含める（必須）
  resolveA40CodeList,

  rules: {
    A40_002: "prefectureCode"
  },

  codeListFiles: {
    prefectureCode: "PrefectureCode.json"
  },

  passthroughFields: [
    "A40_001", // 都道府県名（文字列）
    "A40_003"  // 津波浸水深の区分（都道府県ごとに異なる文字列）
  ]
};

export const fieldLabels = {
  "A40_001": "都道府県名",
  "A40_002": "都道府県コード",
  "A40_003": "津波浸水深の区分"
};
