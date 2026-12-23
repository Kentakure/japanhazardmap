// Runtime/core/ksj/ksj_codelist_rules/A30b.js

/**
 * KSJ A30b 竜巻等の突風データ
 * CodeList Resolver (v5)
 */

// ★ fields_index.js が必要としている関数（2 引数形式）
export function resolveA30bCodeList(datasetId, fieldCode) {
  if (datasetId !== "A30b") return null;
  if (!fieldCode) return null;

  const mapping = {
    A30b_002: "tornadoType",
    A30b_013: "fujitaScale",
    A30b_016: "direction",
    A30b_017: "direction",
    A30b_020: "rotation",
    A30b_021: "locationType",
    A30b_022: "synoptic",
    A30b_023: "synoptic",
    A30b_024: "synoptic"
  };

  return mapping[fieldCode] || null;
}

// ★ default export（rule_index.js が必要としている）
export default {
  identifier: "A30b",

  // ★ resolveA30bCodeList を default に含める（必須）
  resolveA30bCodeList,

  rules: {
    A30b_002: "tornadoType",
    A30b_013: "fujitaScale",
    A30b_016: "direction",
    A30b_017: "direction",
    A30b_020: "rotation",
    A30b_021: "locationType",
    A30b_022: "synoptic",
    A30b_023: "synoptic",
    A30b_024: "synoptic"
  },

  codeListFiles: {
    tornadoType: "A30b_codelists.json",
    fujitaScale: "A30b_codelists.json",
    direction: "A30b_codelists.json",
    rotation: "A30b_codelists.json",
    locationType: "A30b_codelists.json",
    synoptic: "A30b_codelists.json"
  },

  passthroughFields: [
    "A30b_001",
    "A30b_003", "A30b_004", "A30b_005", "A30b_006", "A30b_007",
    "A30b_008", "A30b_009", "A30b_010", "A30b_011", "A30b_012",
    "A30b_014", "A30b_015", "A30b_018", "A30b_019",
    "A30b_025", "A30b_026",
    "A30b_027", "A30b_028", "A30b_029", "A30b_030",
    "A30b_031", "A30b_032", "A30b_033", "A30b_034"
  ]
};

export const fieldLabels = {
  "A30b_001": "竜巻等の突風番号",
  "A30b_002": "竜巻ダウンバースト区別",
  "A30b_003": "発生:日時",
  "A30b_004": "発生:誤差",
  "A30b_005": "発生:都道府県名",
  "A30b_006": "発生:市区町村名",
  "A30b_007": "発生:番地",
  "A30b_008": "消滅:日時",
  "A30b_009": "消滅:誤差",
  "A30b_010": "消滅:都道府県名",
  "A30b_011": "消滅:市区町村名",
  "A30b_012": "消滅:番地",
  "A30b_013": "藤田スケール（Fスケール）",
  "A30b_014": "被害域:幅",
  "A30b_015": "被害域:長さ",
  "A30b_016": "移動:方向1",
  "A30b_017": "移動:方向2",
  "A30b_018": "移動:速度",
  "A30b_019": "継続時間",
  "A30b_020": "x回転方向",
  "A30b_021": "発生地点区別",
  "A30b_022": "総観場:1",
  "A30b_023": "総観場:2",
  "A30b_024": "総観場:3",
  "A30b_025": "総観規模じょう乱からの位置",
  "A30b_026": "特徴",
  "A30b_027": "発生位置の緯度誤差範囲",
  "A30b_028": "発生位置の経度誤差範囲",
  "A30b_029": "発生位置の緯度",
  "A30b_030": "発生位置の経度",
  "A30b_031": "消滅位置の緯度誤差範囲",
  "A30b_032": "消滅位置の経度誤差範囲",
  "A30b_033": "消滅位置の緯度",
  "A30b_034": "消滅位置の経度"
};
