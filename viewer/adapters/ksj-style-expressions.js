// public/viewer/adapters/ksj-style-expressions.js

function buildFieldPresenceExpr(fields) {
  return fields.length === 1 ? ['has', fields[0]] : ['any', ...fields.map((f) => ['has', f])];
}

function buildCoalescedFieldExpr(fields) {
  const getters = fields.map((f) => ['get', f]);
  return getters.length === 1 ? getters[0] : ['coalesce', ...getters];
}

/**
 * 数値コードリスト（A53_004, A31a_105, A33_002 等）用の MapLibre match 式を生成する
 */
export function buildNumericMatchExpression(entry, fallbackExpr) {
  const hasAnyField = buildFieldPresenceExpr(entry.fields);
  const coalescedVal = buildCoalescedFieldExpr(entry.fields);

  const matchArgs = ['match', ['to-number', ['coalesce', coalescedVal, -1]]];
  for (const [code, hex] of Object.entries(entry.palette.colors)) {
    matchArgs.push(Number(code), hex);
  }
  matchArgs.push(fallbackExpr);

  return ['case', hasAnyField, matchArgs, fallbackExpr];
}

/**
 * 都道府県ごとに表記が異なる浸水深文字列（A40_003 / A49_003 / A51_005）を
 * 6段階パレットへ分類する MapLibre 式を生成する（深いランクから順に評価）
 */
export function buildStringDepthCaseExpression(entry, fallbackExpr) {
  const hasAnyField = buildFieldPresenceExpr(entry.fields);
  const coalescedVal = buildCoalescedFieldExpr(entry.fields);

  const rawStr = ['to-string', ['coalesce', coalescedVal, '']];
  const hasAnyToken = (tokens) =>
    tokens.length === 1
      ? ['>=', ['index-of', tokens[0], rawStr], 0]
      : ['any', ...tokens.map((t) => ['>=', ['index-of', t, rawStr], 0])];

  const c = entry.palette.colors;
  const classifier = [
    'case',
    hasAnyToken(['20m', '20.0m', '20.0以上', '２０m', '２０．０']),
    c[6],
    hasAnyToken(['10m', '10.0m', '10～', '10.0～', '10~', '10.0~', '１０m', '１０．０']),
    c[5],
    hasAnyToken(['5m', '5.0m', '5～', '5.0～', '5~', '5.0~', '５m', '５．０']),
    c[4],
    hasAnyToken(['3m', '3.0m', '3～', '3.0～', '3~', '3.0~', '4m', '4.0m', '３m', '３．０', '４m']),
    c[3],
    hasAnyToken([
      '1m',
      '1.0m',
      '2m',
      '2.0m',
      '0.5m～',
      '0.5m~',
      '0.5～',
      '0.5~',
      '0.5m以上',
      '1.0m以上',
      '１m',
      '２m',
      '０．５～',
    ]),
    c[2],
    hasAnyToken(['0.5m未満', '0.5未満', '0.3m', '0.3未満', '0.01', '０．５', '０．３']),
    c[1],
    fallbackExpr,
  ];

  return ['case', hasAnyField, classifier, fallbackExpr];
}
