// Runtime/core/ksj/ksj_codelist_rules/A48.js

/**
 * KSJ A48 災害危険区域
 * CodeList Resolver (v5)
 */

// ★ fields_index.js が必要としている関数（2 引数形式）
export function resolveA48CodeList(datasetId, fieldCode) {
  if (datasetId !== "A48") return null;
  if (!fieldCode) return null;

  const mapping = {
    A48_003: "AdministrativeAreaCode",
    A48_004: "designatorType",
    A48_007: "reasonCode"
  };

  return mapping[fieldCode] || null;
}

// ★ default export（rule_index.js が必要としている）
export default {
  identifier: "A48",
  description: "災害危険区域（A48）コードリスト参照定義",
  geometryTypes: ["Polygon", "Point"],

  // ★ resolveA48CodeList を default に含める（必須）
  resolveA48CodeList,

  // ★ fields_index.js が参照する辞書ルール
  rules: {
    A48_003: "AdministrativeAreaCode",
    A48_004: "designatorType",
    A48_007: "reasonCode"
  },

  // ★ コードリストファイル
  codeListFiles: {
    AdministrativeAreaCode: "AdministrativeAreaCode.json",
    designatorType: "A48_codelists.json",
    reasonCode: "A48_codelists.json"
  },

  // ★ パススルーフィールド（辞書参照しないフィールド）
  passthroughFields: [
    "A48_001", "A48_002",
    "A48_005", "A48_006",
    "A48_008", "A48_009",
    "A48_010", "A48_011",
    "A48_012", "A48_013",
    "A48_014"
  ],

  // ★ あなたの詳細構造（保持）
  layers: {
    Polygon: {
      fields: [
        { name: "A48_001", type: "string", description: "都道府県名" },
        { name: "A48_002", type: "string", description: "市町村名" },
        {
          name: "A48_003",
          type: "code",
          description: "代表行政コード",
          ref: "AdministrativeAreaCode.json"
        },
        {
          name: "A48_004",
          type: "code",
          description: "指定主体区分",
          ref: "A48/designatorType"
        },
        { name: "A48_005", type: "string", description: "区域名" },
        { name: "A48_006", type: "string", description: "所在地" },
        {
          name: "A48_007",
          type: "code",
          description: "指定理由コード",
          ref: "A48/reasonCode"
        },
        { name: "A48_008", type: "string", description: "指定理由詳細" },
        { name: "A48_009", type: "date", description: "告示年月日" },
        { name: "A48_010", type: "string", description: "告示番号" },
        { name: "A48_011", type: "string", description: "根拠条例" },
        { name: "A48_012", type: "decimal", description: "面積（ha）" },
        { name: "A48_013", type: "string", description: "縮尺" },
        { name: "A48_014", type: "string", description: "その他" }
      ]
    },

    Point: {
      fields: [
        { name: "A48_001", type: "string", description: "都道府県名" },
        { name: "A48_002", type: "string", description: "市町村名" },
        {
          name: "A48_003",
          type: "code",
          description: "代表行政コード",
          ref: "AdministrativeAreaCode.json"
        },
        {
          name: "A48_004",
          type: "code",
          description: "指定主体区分",
          ref: "A48/designatorType"
        },
        { name: "A48_005", type: "string", description: "区域名" },
        { name: "A48_006", type: "string", description: "所在地" },
        {
          name: "A48_007",
          type: "code",
          description: "指定理由コード",
          ref: "A48/reasonCode"
        },
        { name: "A48_008", type: "string", description: "指定理由詳細" },
        { name: "A48_009", type: "date", description: "告示年月日" },
        { name: "A48_010", type: "string", description: "告示番号" },
        { name: "A48_011", type: "string", description: "根拠条例" },
        { name: "A48_012", type: "decimal", description: "面積（ha）" },
        { name: "A48_013", type: "string", description: "縮尺" },
        { name: "A48_014", type: "string", description: "その他" }
      ]
    }
  }
};

export const fieldLabels = {
  "A48_001": "都道府県名",
  "A48_002": "市町村名",
  "A48_003": "代表行政コード",
  "A48_004": "指定主体区分",
  "A48_005": "区域名",
  "A48_006": "所在地",
  "A48_007": "指定理由コード",
  "A48_008": "指定理由詳細",
  "A48_009": "告示年月日",
  "A48_010": "告示番号",
  "A48_011": "根拠条例",
  "A48_012": "面積",
  "A48_013": "縮尺",
  "A48_014": "その他"
};
