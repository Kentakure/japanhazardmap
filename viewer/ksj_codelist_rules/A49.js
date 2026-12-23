// Runtime/core/ksj/ksj_codelist_rules/A49.js

/**
 * KSJ A49 高潮浸水想定区域
 * CodeList Resolver (v5)
 * 2024年度（令和6年度）版
 */

// ★ fields_index.js が必要としている関数（2 引数形式）
export function resolveA49CodeList(datasetId, fieldCode) {
  if (datasetId !== "A49") return null;
  if (!fieldCode) return null;

  const mapping = {
    A49_002: "prefectureCode"
  };

  return mapping[fieldCode] || null;
}

// ★ default export（rule_index.js が必要としている）
export default {
  identifier: "A49",
  description: "高潮浸水想定区域（A49）コードリスト参照ルール",
  source: "MLIT KSJ",
  version: "2024",

  // ★ resolveA49CodeList を default に含める（必須）
  resolveA49CodeList,

  // ★ fields_index.js が参照する辞書ルール
  rules: {
    A49_002: "prefectureCode"
  },

  // ★ コードリストファイル
  codeListFiles: {
    prefectureCode: "PrefectureCode.json"
  },

  // ★ パススルーフィールド（辞書参照しないフィールド）
  passthroughFields: [
    "A49_001", // 都道府県名（文字列）
    "A49_003"  // 浸水深の区分（都道府県ごとに異なる文字列）
  ],

  // ★ あなたの詳細構造（保持）
  geometry: "Polygon",

  fields: [
    {
      name: "都道府県名",
      key: "A49_001",
      type: "string",
      description: "都道府県の名称"
    },
    {
      name: "都道府県コード",
      key: "A49_002",
      type: "code",
      description: "都道府県を示す2桁コード（JIS X 0401）",
      codeList: "prefectureCode"
    },
    {
      name: "浸水深の区分",
      key: "A49_003",
      type: "string",
      description: "浸水深のランク区分（都道府県ごとに異なるため共通コードリストなし）"
    }
  ],

  codeLists: {
    prefectureCode: {
      ref: "PrefectureCode.json",
      description: "都道府県コード（JIS X 0401）"
    }
  }
};

export const fieldLabels = {
  "A49_001": "都道府県名",
  "A49_002": "都道府県コード",
  "A49_003": "浸水深の区分"
};
