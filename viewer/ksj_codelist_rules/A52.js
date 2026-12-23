// Runtime/core/ksj/ksj_codelist_rules/A52.js

/**
 * KSJ A52 砂防指定地
 * CodeList Resolver (v5)
 */

// ★ fields_index.js が必要としている関数（2 引数形式）
export function resolveA52CodeList(datasetId, fieldCode) {
  if (datasetId !== "A52") return null;
  if (!fieldCode) return null;

  const mapping = {
    A52_001: "prefectureCode",
    A52_002: "municipalityCode"
  };

  return mapping[fieldCode] || null;
}

// ★ default export（rule_index.js が必要としている）
export default {
  identifier: "A52",

  // ★ resolveA52CodeList を default に含める（必須）
  resolveA52CodeList,

  // ★ fields_index.js が参照する辞書ルール
  rules: {
    A52_001: "prefectureCode",
    A52_002: "municipalityCode"
  },

  // ★ コードリストファイル
  codeListFiles: {
    prefectureCode: "PrefectureCode.json",
    municipalityCode: "AdministrativeAreaCode.json"
  },

  // ★ パススルーフィールド（辞書参照しないフィールド）
  passthroughFields: [
    "A52_003", // 市町村名
    "A52_004", // 河川渓流名
    "A52_005", // 支渓名
    "A52_006", // 告示年月日
    "A52_007", // 告示番号
    "A52_008", // 指定面積（ha）
    "A52_009", // 整理番号
    "A52_010"  // 指定方法
  ]
};

export const fieldLabels = {
  "A52_001": "都道府県コード",
  "A52_002": "市町村コード",
  "A52_003": "市町村名",
  "A52_004": "河川渓流名",
  "A52_005": "支渓名",
  "A52_006": "告示年月日",
  "A52_007": "告示番号",
  "A52_008": "指定面積（ha）",
  "A52_009": "整理番号",
  "A52_010": "指定方法"
};
