// Runtime/core/ksj/ksj_codelist_rules/generic.js

/**
 * KSJ Generic CodeList Resolver
 * （専用ルールが存在しない場合のフォールバック）
 */

// ★ fields_index.js が必要としている関数（2 引数形式）
export function resolveGenericCodeList(datasetId, fieldCode) {
  // 全識別子に専用ルールがあるため、generic は常に null を返す
  return null;
}

// ★ default export（rule_index.js が必要としている）
export default {
  identifier: "generic",

  // ★ resolveGenericCodeList を default に含める（必須）
  resolveGenericCodeList,

  // generic は辞書参照を持たない
  rules: {},

  codeListFiles: {},

  passthroughFields: []
};
