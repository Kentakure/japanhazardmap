// public/viewer/print/print-legend-source.js

function formatKsjPeriodLabel(dt) {
  if (!dt) return '';
  if (dt.length === 8) {
    return `${dt.slice(0, 4)}/${Number(dt.slice(4, 6))}`;
  }
  if (dt.length === 4) {
    return `${dt}年度`;
  }
  if (dt.length === 2) {
    const yy = Number(dt);
    const year = yy >= 74 ? 1900 + yy : 2000 + yy;
    return `${year}年度`;
  }
  return '';
}

function formatGsiDateShort(d) {
  if (!d || d.length < 8) return '';
  return `${d.slice(0, 4)}/${Number(d.slice(4, 6))}/${Number(d.slice(6, 8))}`;
}

export function extractLayerSourceAndDate(layer) {
  const fileName = String(layer?.fileName || layer?.name || layer?.id || '');
  const stem = fileName
    .split('/')
    .pop()
    .replace(/\.pmtiles$/i, '')
    .replace(/_(f|a|g|agg)$/, '');
  const rawDsId = String(layer?.datasetId || '');
  const rawPid = String(layer?.pipelineId || '');

  // 0. J-SHIS / 産総研 活断層データ (AF01 / AF02)
  const mJshisFault = stem.match(/^(AF01|AF02)[-_](\d{2}|\d{4}|\d{8})(?:[-_]|$)/i);
  if (
    mJshisFault ||
    /^(?:AF01|AF02)$/i.test(rawDsId) ||
    /^jshis$/i.test(rawPid) ||
    /active_fault/i.test(stem)
  ) {
    const period = mJshisFault ? formatKsjPeriodLabel(mJshisFault[2]) : '';
    return {
      agency: 'J-SHIS・産総研',
      period,
      shortTag: period ? `J-SHIS・産総研 ${period}` : 'J-SHIS・産総研',
    };
  }

  // 1. A31a
  const mA31 = stem.match(/^A31a[-_]\d{2}[-_](\d{2}|\d{8})(?:[-_]|$)/);
  if (mA31) {
    const period = formatKsjPeriodLabel(mA31[1]);
    return {
      agency: '国交省',
      period,
      shortTag: period ? `国交省 ${period}` : '国交省',
    };
  }

  // 2. A46
  const mA46 = stem.match(/^A46[-_][abc][-_](\d{2}|\d{8})(?:[-_]|$)/);
  if (mA46) {
    const period = formatKsjPeriodLabel(mA46[1]);
    return {
      agency: '国交省',
      period,
      shortTag: period ? `国交省 ${period}` : '国交省',
    };
  }

  // 3. A22-m
  const mA22m = stem.match(/^A22[-_]m[-_](\d{2}|\d{8})(?:[-_]|$)/);
  if (mA22m) {
    const period = formatKsjPeriodLabel(mA22m[1]);
    return {
      agency: '国交省',
      period,
      shortTag: period ? `国交省 ${period}` : '国交省',
    };
  }

  // 4. 標準 KSJ 系
  const mKsjStd = stem.match(
    /^(A22s|A22|A23|A30b|A31a|A33|A40|A46|A47P?|A48|A49|A51|A52|A53|A54|A56|N03|N10|P20|W01|W05|W09)[-_](\d{2}|\d{8})(?:[-_]|$)/,
  );
  if (mKsjStd) {
    const period = formatKsjPeriodLabel(mKsjStd[2]);
    return {
      agency: '国交省',
      period,
      shortTag: period ? `国交省 ${period}` : '国交省',
    };
  }

  // 5. datasetId のみで KSJ 判定
  if (
    /^(?:A22-m|A22s|A22|A23|A30b|A31a|A33|A40|A46|A47P?|A48|A49|A51|A52|A53|A54|A56|N03|N10|P20|W01|W05|W09)$/i.test(
      rawDsId,
    )
  ) {
    return {
      agency: '国交省',
      period: '',
      shortTag: '国交省',
    };
  }

  // 6. GSI 避難所・緊急避難場所
  if (/^_?\d{5}_[12](?:_|$)/.test(stem) || /^DesignatedE/i.test(rawDsId)) {
    return {
      agency: '国土地理院',
      period: '',
      shortTag: '国土地理院',
    };
  }

  // 7. GSI 自然災害伝承碑
  const mGsiMonument = stem.match(/^_?000250767(?:_(\d{8}))?(?:_|$)/);
  if (mGsiMonument || /NaturalDisasterMonument/i.test(fileName)) {
    const d = mGsiMonument?.[1] || fileName.match(/[_-](\d{8})(?:[_.-]|$)/)?.[1] || '';
    const period = formatGsiDateShort(d);
    return {
      agency: '国土地理院',
      period,
      shortTag: period ? `国土地理院 ${period}` : '国土地理院',
    };
  }

  // 8. GSI 火山避難関連施設
  if (stem.startsWith('vdpf_') || /VolcanicEvacuation/i.test(fileName)) {
    const d = fileName.match(/[_-](\d{8})(?:[_.-]|$)/)?.[1] || '';
    const period = formatGsiDateShort(d);
    return {
      agency: '国土地理院',
      period,
      shortTag: period ? `国土地理院 ${period}` : '国土地理院',
    };
  }

  // 9. MSAB-PD
  if (stem.startsWith('MSAB_PD') || rawDsId === 'MSAB_PD') {
    return {
      agency: 'e-Stat',
      period: '2020年基準',
      shortTag: 'e-Stat 2020年基準',
    };
  }

  // 10. 汎用 YYYYMMDD フォールバック
  const genericDateMatch = fileName.match(/(?:^|[_-])(20\d{2})(\d{2})(\d{2})(?:[_.-]|$)/);
  if (genericDateMatch) {
    const period = `${genericDateMatch[1]}/${Number(genericDateMatch[2])}/${Number(genericDateMatch[3])}`;
    return {
      agency: '公開GIS',
      period,
      shortTag: period,
    };
  }

  return null;
}

/**
 * 複数レイヤーから抽出された出典タグを重複排除・最大2件に要約して「[出典]」形式に整形する
 */
export function formatSourceTagsSuffix(layers) {
  const tags = new Set();
  for (const layer of layers || []) {
    const info = extractLayerSourceAndDate(layer);
    if (info?.shortTag) {
      tags.add(info.shortTag);
    }
  }
  if (tags.size === 0) return '';
  const list = Array.from(tags).sort();
  if (list.length > 2) {
    return ` [${list[0]} 他]`;
  }
  return ` [${list.join('・')}]`;
}
