// Runtime/core/ksj/ksj_codelist_rules/A22m.js

/**
 * KSJ A22-m 豪雪地帯（気象データ等）
 * CodeList Resolver (v5)
 * 2021年度版（令和3年度）
 */

// ★ fields_index.js が必要としている関数（2 引数形式）
export function resolveA22mCodeList(datasetId, fieldCode) {
  if (datasetId !== "A22-m") return null;
  if (!fieldCode) return null;

  const rules = {
    positionAccuracy: [
      "A22_050001", // 気象観測点
      "A22_40009"   // 利雪施設
    ],
    administrativeAreaCode: [
      "A22_100003" // 雪害：データ整備時の行政コード
    ],
    aggregationFlag: [
      "A22_100005", // 雪害：集計単位フラグ（雪害）
      "A22_100007"  // 雪害：集計単位フラグ（除雪ボランティア）
    ]
  };

  for (const [codeListId, fieldNames] of Object.entries(rules)) {
    if (fieldNames.includes(fieldCode)) {
      return codeListId;
    }
  }

  return null;
}

// ★ default export（rule_index.js が必要としている）
export default {
  identifier: "A22-m",
  description: "豪雪地帯（気象データ等）コードリスト参照ルール",
  version: "2021",

  // ★ resolveA22mCodeList を default に含める（必須）
  resolveA22mCodeList,

  // ★ fields_index.js が参照する辞書ルール
  rules: {
    positionAccuracy: [
      "A22_050001",
      "A22_40009"
    ],
    administrativeAreaCode: [
      "A22_100003"
    ],
    aggregationFlag: [
      "A22_100005",
      "A22_100007"
    ]
  },

  // ★ コードリストファイル（あなたの KSJ パイプライン構造に合わせて）
  codeListFiles: {
    positionAccuracy: "PositionAccuracy.json",
    administrativeAreaCode: "AdministrativeAreaCode.json",
    aggregationFlag: "AggregateUnitFlag.json"
  },

  // ★ パススルーフィールド（辞書参照しないフィールド）
  passthroughFields: [
    "A22_050002", "A22_050003", "A22_050004", "A22_050005",
    "A22_100001", "A22_100002", "A22_100004", "A22_100006",
    "A22_40001", "A22_40002", "A22_40003", "A22_40004",
    "A22_40005", "A22_40006", "A22_40007", "A22_40008"
  ]
};
