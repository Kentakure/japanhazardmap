// Runtime/core/ksj/ksj_codelist_rules/P20.js

/**
 * KSJ P20 避難施設
 * CodeList Resolver (v5)
 */

// ★ fields_index.js が必要としている関数（2 引数形式）
export function resolveP20CodeList(datasetId, fieldCode) {
  if (datasetId !== "P20") return null;
  if (!fieldCode) return null;

  const mapping = {
    P20_001: "municipalityCode"
  };

  return mapping[fieldCode] || null;
}

// ★ default export（rule_index.js が必要としている）
export default {
  identifier: "P20",

  // ★ resolveP20CodeList を default に含める（必須）
  resolveP20CodeList,

  // ★ fields_index.js が参照する辞書ルール
  rules: {
    P20_001: "municipalityCode"
  },

  // ★ コードリストファイル
  codeListFiles: {
    municipalityCode: "AdministrativeAreaCode.json"
  },

  // ★ パススルーフィールド（辞書参照しないフィールド）
  passthroughFields: [
    "P20_002", // 名称
    "P20_003", // 住所
    "P20_004", // 施設の種類
    "P20_005", // 収容人数
    "P20_006", // 施設規模
    "P20_007", // 地震災害
    "P20_008", // 津波災害
    "P20_009", // 水害
    "P20_010", // 火山災害
    "P20_011", // その他
    "P20_012", // 指定なし
    "レベル",   // 位置一致レベル
    "備考",
    "緯度",
    "経度",
    "No"
  ]
};

export const fieldLabels = {
  "P20_001": "行政区域",
  "P20_002": "名称",
  "P20_003": "住所",
  "P20_004": "施設の種類",
  "P20_005": "収容人数",
  "P20_006": "施設規模",
  "P20_007": "災害分類:地震災害",
  "P20_008": "災害分類:津波災害",
  "P20_009": "災害分類:水害",
  "P20_010": "災害分類:火山災害",
  "P20_011": "災害分類:その他",
  "P20_012": "災害分類:指定なし"
};
