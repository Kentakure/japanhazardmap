// public/viewer/print/print-legend-source.js

function formatKsjPeriodLabel(dt) {
  if (!dt) return '';
  if (dt.length === 8) {
    return `${dt.slice(0, 4)}年${Number(dt.slice(4, 6))}月`;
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

/**
 * レイヤー情報（ファイル名・datasetId・ID）から出典とデータ基準年度・更新日を抽出する
 * （CatalogSourceManifest.js と同一の正規表現ルール）
 */
export function extractLayerSourceAndDate(layer) {
  const fileName = String(layer?.fileName || layer?.name || layer?.id || '');
  const stem = fileName
    .split('/')
    .pop()
    .replace(/\.pmtiles$/i, '')
    .replace(/_(f|a|g|agg)$/, '');
  const rawDsId = String(layer?.datasetId || '');

  // 1. A31a: A31a-10-25_<pref>_<riverCode>_<riverType> (サブコードの後ろが年度)
  const mA31 = stem.match(/^A31a[-_]\d{2}[-_](\d{2}|\d{8})(?:[-_]|$)/);
  if (mA31) {
    const period = formatKsjPeriodLabel(mA31[1]);
    return {
      agency: '国土数値情報',
      period,
      shortTag: period ? `国土数値情報 ${period}` : '国土数値情報',
    };
  }

  // 2. A46: A46-a-20_<pref> (省庁コードの後ろが年度)
  const mA46 = stem.match(/^A46[-_][abc][-_](\d{2}|\d{8})(?:[-_]|$)/);
  if (mA46) {
    const period = formatKsjPeriodLabel(mA46[1]);
    return {
      agency: '国土数値情報',
      period,
      shortTag: period ? `国土数値情報 ${period}` : '国土数値情報',
    };
  }

  // 3. A22-m: A22-m-14_<pref>
  const mA22m = stem.match(/^A22[-_]m[-_](\d{2}|\d{8})(?:[-_]|$)/);
  if (mA22m) {
    const period = formatKsjPeriodLabel(mA22m[1]);
    return {
      agency: '国土数値情報',
      period,
      shortTag: period ? `国土数値情報 ${period}` : '国土数値情報',
    };
  }

  // 4. 標準 KSJ 系: <ID>-<YY|YYYYMMDD>_... (A53-25_..., A49-22_..., N03-20260101_...)
  const mKsjStd = stem.match(
    /^(A22s|A22|A23|A30b|A31a|A33|A40|A46|A47P?|A48|A49|A51|A52|A53|A54|A56|N03|N10|P20|W01|W05|W09)[-_](\d{2}|\d{8})(?:[-_]|$)/,
  );
  if (mKsjStd) {
    const period = formatKsjPeriodLabel(mKsjStd[2]);
    return {
      agency: '国土数値情報',
      period,
      shortTag: period ? `国土数値情報 ${period}` : '国土数値情報',
    };
  }

  // 5. datasetId のみで KSJ 判定（ファイル名に年度がない場合）
  if (
    /^(?:A22-m|A22s|A22|A23|A30b|A31a|A33|A40|A46|A47P?|A48|A49|A51|A52|A53|A54|A56|N03|N10|P20|W01|W05|W09)$/i.test(
      rawDsId,
    )
  ) {
    return {
      agency: '国土数値情報',
      period: '',
      shortTag: '国土数値情報',
    };
  }

  // 6. GSI（国土地理院）避難所・緊急避難場所: _25000_1_25203 / 27000_2_27221
  if (/^_?\d{5}_[12](?:_|$)/.test(stem) || /^DesignatedE/i.test(rawDsId)) {
    return {
      agency: '国土地理院',
      period: '',
      shortTag: '国土地理院',
    };
  }

  // 7. GSI（国土地理院）自然災害伝承碑: _000250767_YYYYMMDD_...
  const mGsiMonument = stem.match(/^_?000250767(?:_(\d{8}))?(?:_|$)/);
  if (mGsiMonument || /NaturalDisasterMonument/i.test(fileName)) {
    const d = mGsiMonument?.[1] || fileName.match(/[_-](\d{8})(?:[_.-]|$)/)?.[1] || '';
    const period = d
      ? `${d.slice(0, 4)}年${Number(d.slice(4, 6))}月${Number(d.slice(6, 8))}日時点`
      : '';
    return {
      agency: '国土地理院',
      period,
      shortTag: period ? `国土地理院 ${period}` : '国土地理院',
    };
  }

  // 8. GSI（国土地理院）火山避難関連施設: vdpf_...
  if (stem.startsWith('vdpf_') || /VolcanicEvacuation/i.test(fileName)) {
    const d = fileName.match(/[_-](\d{8})(?:[_.-]|$)/)?.[1] || '';
    const period = d
      ? `${d.slice(0, 4)}年${Number(d.slice(4, 6))}月${Number(d.slice(6, 8))}日時点`
      : '';
    return {
      agency: '国土地理院',
      period,
      shortTag: period ? `国土地理院 ${period}` : '国土地理院',
    };
  }

  // 9. MSAB-PD（e-Stat 小地域ポリゴン＋Geolonia等）
  if (stem.startsWith('MSAB_PD') || rawDsId === 'MSAB_PD') {
    return {
      agency: 'e-Stat 2020年国勢調査等',
      period: '2020年基準',
      shortTag: 'e-Stat 2020年基準',
    };
  }

  // 10. ファイル名内の汎用 YYYYMMDD フォールバック
  const genericDateMatch = fileName.match(/(?:^|[_-])(20\d{2})(\d{2})(\d{2})(?:[_.-]|$)/);
  if (genericDateMatch) {
    const [, y, m, d] = genericDateMatch;
    const period = `${y}年${Number(m)}月${Number(d)}日時点`;
    return {
      agency: '公開GISデータ',
      period,
      shortTag: period,
    };
  }

  return null;
}

/**
 * 複数レイヤーから抽出された出典タグを重複排除して「[出典1 / 出典2]」形式に整形する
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
  return ` [${Array.from(tags).join(' / ')}]`;
}
