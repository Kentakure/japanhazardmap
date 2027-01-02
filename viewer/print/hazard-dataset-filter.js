// public/viewer/print/hazard-dataset-filter.js

export const DATASET_GROUP_ALIASES = {
  ALL: ['*'],
  FLOOD: ['A31A_20', 'A31A_41', 'A31A_42', 'A53', 'A40', 'A49', 'A51'],
  LANDSLIDE: ['A33', 'A46', 'A47', 'A52', 'A54', 'A56'],
  RIVER: ['A31A_20', 'A31A_41', 'A31A_42', 'A53', 'A51'],
  TORNADO: ['A30B'],
  VOLCANO: ['VOLCANICEVACUATIONRELATEDFACILITIES'],
  FAULT: ['AF01', 'AF02'],
  EARTHQUAKE: ['AF01', 'AF02'],
};

const EVAC_RE =
  /DesignatedEvacuationShelters|DesignatedEvacuationSites|(?:^|[^A-Za-z0-9])P20(?:[^A-Za-z0-9]|$)/i;
const MONUMENT_RE = /NaturalDisasterMonument/i;
const ROAD_N10_RE = /(?:^|[^A-Za-z0-9])N10(?:[^A-Za-z0-9]|$)/i;
const AGG_RE = /(?:^|[_-])agg(?:[_.-]|$)/i;

function getLayerToken(item) {
  return [item?.datasetId, item?.fileName, item?.id, item?.name].filter(Boolean).join(' ');
}

export function isAggPolygonLayer(item) {
  return AGG_RE.test(getLayerToken(item));
}

export function isDefaultSupportLayer(item) {
  const token = getLayerToken(item);
  if (isAggPolygonLayer(item)) return false;
  return EVAC_RE.test(token) || MONUMENT_RE.test(token) || ROAD_N10_RE.test(token);
}

export function getA31aScenarioCode(item) {
  const token = getLayerToken(item);
  const m = token.match(/(?:^|[^A-Za-z0-9])A31a[_-](10|20|30|41|42|40|50)(?:[_.-]|$)/i);
  return m ? m[1] : null;
}

export function getA53ReturnPeriod(item) {
  const token = getLayerToken(item);
  const m = token.match(/(?:^|[^A-Za-z0-9])A53[_-](?:\d{2}|\d{4})[_-]0*(\d{2,4})(?:[_.-]|$)/i);
  return m ? Number(m[1]) : 0;
}

export function expandDatasetTokens(rawList) {
  const expanded = new Set();
  for (const raw of rawList || []) {
    const key = String(raw || '')
      .trim()
      .toUpperCase();
    if (!key) continue;
    if (DATASET_GROUP_ALIASES[key]) {
      for (const member of DATASET_GROUP_ALIASES[key]) expanded.add(member);
    } else if (key === 'A31A') {
      expanded.add('A31A_20');
    } else {
      expanded.add(key);
    }
  }
  return expanded;
}

function matchesSingleToken(item, tokenKey) {
  if (tokenKey === '*') return true;
  const dsId = String(item?.datasetId || '')
    .trim()
    .toUpperCase();
  const token = getLayerToken(item);
  const a31Sub = getA31aScenarioCode(item);

  if (tokenKey.startsWith('A31A_')) {
    return dsId === 'A31A' && `A31A_${a31Sub}` === tokenKey;
  }
  if (tokenKey === 'A31A') {
    return dsId === 'A31A' && (a31Sub === '20' || a31Sub === null);
  }
  if (tokenKey === 'A30B') {
    return dsId === 'A30B' || /AppearancePoint_Gust|DisappearancePoint_Gust/i.test(token);
  }
  if (tokenKey === 'VOLCANICEVACUATIONRELATEDFACILITIES') {
    return dsId === tokenKey || /VolcanicEvacuationRelatedFacilities/i.test(token);
  }
  if (tokenKey === 'AF01') {
    return (
      dsId === 'AF01' || /(?:^|[^A-Za-z0-9])AF01(?:[^A-Za-z0-9]|$)|active_fault_trace/i.test(token)
    );
  }
  if (tokenKey === 'AF02') {
    return (
      dsId === 'AF02' || /(?:^|[^A-Za-z0-9])AF02(?:[^A-Za-z0-9]|$)|active_fault_plane/i.test(token)
    );
  }
  return dsId === tokenKey;
}

function getLayerShareCode(layer) {
  const id = String(layer?.datasetId || '')
    .trim()
    .toUpperCase();
  const token = getLayerToken(layer);
  if (/AppearancePoint_Gust|DisappearancePoint_Gust/i.test(token)) return 'A30B';
  if (id === 'AF01' || /(?:^|[^A-Za-z0-9])AF01(?:[^A-Za-z0-9]|$)|active_fault_trace/i.test(token)) {
    return 'AF01';
  }
  if (id === 'AF02' || /(?:^|[^A-Za-z0-9])AF02(?:[^A-Za-z0-9]|$)|active_fault_plane/i.test(token)) {
    return 'AF02';
  }
  if (id === 'A31A') {
    const sub = getA31aScenarioCode(layer);
    return sub && sub !== '20' ? `A31A_${sub}` : 'A31A';
  }
  return id;
}

/**
 * 候補レイヤー群から代表データ・A53補完・デフォルト支援レイヤーを解決する
 */
export function selectRepresentativeHazardLayers(candidates, allowedDatasets = null) {
  const list = Array.isArray(candidates) ? candidates : [];
  const rawSet =
    allowedDatasets instanceof Set
      ? new Set(Array.from(allowedDatasets).map((s) => String(s).trim().toUpperCase()))
      : null;
  const hasFilter = rawSet !== null && rawSet.size > 0;
  const isAllMode = !hasFilter || rawSet.has('ALL');
  const expanded = hasFilter && !isAllMode ? expandDatasetTokens(rawSet) : null;

  const hasA31a20 = list.some(
    (item) =>
      String(item?.datasetId || '').toUpperCase() === 'A31A' && getA31aScenarioCode(item) === '20',
  );

  let maxA53Period = 0;
  for (const item of list) {
    if (String(item?.datasetId || '').toUpperCase() === 'A53') {
      maxA53Period = Math.max(maxA53Period, getA53ReturnPeriod(item));
    }
  }

  return list.filter((item) => {
    const dsId = String(item?.datasetId || '')
      .trim()
      .toUpperCase();
    if (isAggPolygonLayer(item)) return false;

    if (!isAllMode) {
      if (isDefaultSupportLayer(item)) return true;
      let matched = false;
      for (const tk of expanded) {
        if (matchesSingleToken(item, tk)) {
          matched = true;
          break;
        }
      }
      if (!matched) return false;
      if (dsId === 'A53' && !rawSet.has('A53')) {
        if (hasA31a20) return false;
        if (maxA53Period > 0 && getA53ReturnPeriod(item) !== maxA53Period) return false;
      }
      return true;
    }

    if (dsId === 'A31A') {
      const sub = getA31aScenarioCode(item);
      return sub === '20' || sub === '41' || sub === '42' || sub === null;
    }
    if (dsId === 'A53') {
      if (hasA31a20) return false;
      return maxA53Period === 0 || getA53ReturnPeriod(item) === maxA53Period;
    }
    return true;
  });
}

export function extractShareDatasetsFromLayers(activeLayers, requestedDatasets = null) {
  const reqList = Array.isArray(requestedDatasets)
    ? requestedDatasets.map((s) => String(s).trim().toUpperCase()).filter(Boolean)
    : [];

  if (reqList.includes('ALL')) {
    return ['ALL'];
  }

  const result = [];
  const coveredTokens = new Set();

  for (const req of reqList) {
    if (!result.includes(req)) result.push(req);
    if (DATASET_GROUP_ALIASES[req]) {
      for (const member of DATASET_GROUP_ALIASES[req]) {
        coveredTokens.add(member);
        if (member === 'A31A_20') coveredTokens.add('A31A');
      }
    } else {
      coveredTokens.add(req);
      if (req === 'A31A') coveredTokens.add('A31A_20');
    }
  }

  if (activeLayers && activeLayers.size > 0) {
    for (const layer of activeLayers.values()) {
      const id = String(layer?.datasetId || '')
        .trim()
        .toUpperCase();
      if (!id || id === 'N03' || id.startsWith('MSAB') || isDefaultSupportLayer(layer)) continue;

      const shareCode = getLayerShareCode(layer);
      if (!shareCode || coveredTokens.has(shareCode) || result.includes(shareCode)) continue;
      result.push(shareCode);
    }
  }

  return result.length > 0 ? result : null;
}
