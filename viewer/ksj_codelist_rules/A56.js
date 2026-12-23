// Runtime/core/ksj/ksj_codelist_rules/A56.js

/**
 * KSJ A56 宅地造成等工事規制区域・特定盛土等規制区域
 * CodeList Resolver (v5)
 */

// ★ fields_index.js が必要としている関数（2 引数形式）
export function resolveA56CodeList(datasetId, fieldCode) {
  if (datasetId !== "A56") return null;
  if (!fieldCode) return null;

  const mapping = {
    A56_001: "prefectureCode",
    A56_002: "municipalityCode",
    A56_004: "regulationType",
    A56_005: "designatingAuthority"
  };

  return mapping[fieldCode] || null;
}

// ★ default export（rule_index.js が必要としている）
export default {
  identifier: "A56",

  // ★ resolveA56CodeList を default に含める（必須）
  resolveA56CodeList,

  // ★ fields_index.js が参照する辞書ルール
  rules: {
    A56_001: "prefectureCode",
    A56_002: "municipalityCode",
    A56_004: "regulationType",
    A56_005: "designatingAuthority"
  },

  // ★ コードリストファイル
  codeListFiles: {
    regulationType: "A56_codelists.json",
    designatingAuthority: "A56_codelists.json",
    prefectureCode: "PrefectureCode.json",
    municipalityCode: "AdministrativeAreaCode.json"
  },

  // ★ パススルーフィールド（辞書参照しないフィールド）
  passthroughFields: [
    "A56_003", // 市区町村名
    "A56_006", // 告示番号
    "N56_007"  // 施行年月日（TM_Period） ← A56_007 ではなく N56_007 で正しい
  ]
};

export const fieldLabels = {
  "A56_001": "都道府県コード",
  "A56_002": "行政コード",
  "A56_003": "市区町村名",
  "A56_004": "規制区域区分",
  "A56_005": "指定主体区分",
  "A56_006": "告示番号",
  "A56_007": "施行年月日"
};
