// Runtime/core/ksj/ksj_codelist_rules/A54.js

/**
 * KSJ A54 大規模盛土造成地
 * CodeList Resolver (v5)
 */

// ★ fields_index.js が必要としている関数（2 引数形式）
export function resolveA54CodeList(datasetId, fieldCode) {
  if (datasetId !== "A54") return null;
  if (!fieldCode) return null;

  const mapping = {
    A54_001: "embankmentType",
    A54_002: "prefectureCode",
    A54_004: "municipalityCode"
  };

  return mapping[fieldCode] || null;
}

// ★ default export（rule_index.js が必要としている）
export default {
  identifier: "A54",

  // ★ resolveA54CodeList を default に含める（必須）
  resolveA54CodeList,

  // ★ fields_index.js が参照する辞書ルール
  rules: {
    A54_001: "embankmentType",
    A54_002: "prefectureCode",
    A54_004: "municipalityCode"
  },

  // ★ コードリストファイル
  codeListFiles: {
    embankmentType: "A54_codelists.json",
    prefectureCode: "PrefectureCode.json",
    municipalityCode: "AdministrativeAreaCode.json"
  },

  // ★ パススルーフィールド（辞書参照しないフィールド）
  passthroughFields: [
    "A54_003", // 都道府県名
    "A54_005", // 市区町村名
    "A54_006"  // 盛土番号
  ]
};

export const fieldLabels = {
  "A54_001": "盛土区分",
  "A54_002": "都道府県コード",
  "A54_003": "都道府県名",
  "A54_004": "市区町村コード",
  "A54_005": "市区町村名",
  "A54_006": "盛土番号"
};
