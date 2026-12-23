// Runtime/core/ksj/ksj_codelist_rules/A51.js

/**
 * KSJ A51 雨水出水（内水）浸水想定区域
 * CodeList Resolver (v5)
 */

// ★ fields_index.js が必要としている関数（2 引数形式）
export function resolveA51CodeList(datasetId, fieldCode) {
  if (datasetId !== "A51") return null;
  if (!fieldCode) return null;

  const mapping = {
    A51_002: "prefectureCode",
    A51_004: "municipalityCode"
  };

  return mapping[fieldCode] || null;
}

// ★ default export（rule_index.js が必要としている）
export default {
  identifier: "A51",

  // ★ resolveA51CodeList を default に含める（必須）
  resolveA51CodeList,

  // ★ fields_index.js が参照する辞書ルール
  rules: {
    A51_002: "prefectureCode",
    A51_004: "municipalityCode"
  },

  // ★ コードリストファイル
  codeListFiles: {
    prefectureCode: "PrefectureCode.json",
    municipalityCode: "AdministrativeAreaCode.json"
  },

  // ★ パススルーフィールド（辞書参照しないフィールド）
  passthroughFields: [
    "A51_001", // 都道府県名
    "A51_003", // 市町村名
    "A51_005"  // 浸水深の区分（文字列型）
  ]
};

export const fieldLabels = {
  "A51_001": "都道府県名",
  "A51_002": "都道府県コード",
  "A51_003": "市町村名",
  "A51_004": "市町村コード"
};
