// Runtime/core/ksj/ksj_codelist_rules/A53.js

/**
 * KSJ A53 多段階浸水想定
 * CodeList Resolver (v5)
 */

// ★ fields_index.js が必要としている関数（2 引数形式）
export function resolveA53CodeList(datasetId, fieldCode) {
  if (datasetId !== "A53") return null;
  if (!fieldCode) return null;

  const mapping = {
    A53_001: "waterSystemCode",
    A53_003: "depthRank3",
    A53_004: "depthRank6"
  };

  return mapping[fieldCode] || null;
}

// ★ default export（rule_index.js が必要としている）
export default {
  identifier: "A53",

  // ★ resolveA53CodeList を default に含める（必須）
  resolveA53CodeList,

  // ★ fields_index.js が参照する辞書ルール
  rules: {
    A53_001: "waterSystemCode",
    A53_003: "depthRank3",
    A53_004: "depthRank6"
  },

  // ★ コードリストファイル
  codeListFiles: {
    waterSystemCode: [
      "RiverSystemCodes/RiverSystemCode_81.json",
      "RiverSystemCodes/RiverSystemCode_82.json",
      "RiverSystemCodes/RiverSystemCode_83.json",
      "RiverSystemCodes/RiverSystemCode_84.json",
      "RiverSystemCodes/RiverSystemCode_85.json",
      "RiverSystemCodes/RiverSystemCode_86.json",
      "RiverSystemCodes/RiverSystemCode_87.json",
      "RiverSystemCodes/RiverSystemCode_88.json",
      "RiverSystemCodes/RiverSystemCode_89.json"
    ],
    depthRank3: "A53_codelists.json",
    depthRank6: "A53_codelists.json"
  },

  // ★ パススルーフィールド（辞書参照しないフィールド）
  passthroughFields: [
    "A53_002", // 水系名
    "A53_005"  // 降雨規模（年超過確率の分母）
  ]
};

export const fieldLabels = {
  "A53_001": "水系コード",
  "A53_002": "水系名",
  "A53_003": "浸水深ランク（3段階）",
  "A53_004": "浸水深ランク（6段階）",
  "A53_005": "降雨規模"
};
