// public/viewer/print-frame-geo.js

export function getPrintFramePadding(map, frameEl) {
  const mapRect = map.getCanvas().getBoundingClientRect();
  const frameRect = frameEl.getBoundingClientRect();
  return {
    top: Math.max(20, Math.round(frameRect.top - mapRect.top + 16)),
    bottom: Math.max(20, Math.round(mapRect.bottom - frameRect.bottom + 16)),
    left: Math.max(20, Math.round(frameRect.left - mapRect.left + 16)),
    right: Math.max(20, Math.round(mapRect.right - frameRect.right + 16)),
  };
}

export function getPrintFrameBBox(map, frameEl) {
  const mapRect = map.getCanvas().getBoundingClientRect();
  const frameRect = frameEl.getBoundingClientRect();

  const sw = map.unproject([frameRect.left - mapRect.left, frameRect.bottom - mapRect.top]);
  const ne = map.unproject([frameRect.right - mapRect.left, frameRect.top - mapRect.top]);
  return [sw.lng, sw.lat, ne.lng, ne.lat];
}

export function filterScopedGlobalDatasets(globalDatasets, matchedCodeSet, matchedPrefSet) {
  return globalDatasets.filter((ds) => {
    const rawCode = String(ds?.municipalityCode || '').trim();
    if (!rawCode) {
      const m = String(ds?.fileName || ds?.id || '').match(/(?:^|[_-])(\d{5}|\d{2})(?:[_.-]|$)/);
      if (!m) return true;
      const codeToken = m[1];
      return codeToken.length === 5 ? matchedCodeSet.has(codeToken) : matchedPrefSet.has(codeToken);
    }
    if (rawCode.length >= 5) {
      return matchedCodeSet.has(rawCode.slice(0, 5));
    }
    if (rawCode.length === 2) {
      return matchedPrefSet.has(rawCode);
    }
    return false;
  });
}
