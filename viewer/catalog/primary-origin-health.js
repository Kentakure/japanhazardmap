// public/viewer/catalog/primary-origin-health.js

const PRIMARY_ORIGIN = ['https://', 'japanhazardmap', '.github.io'].join('');
const MIRROR_VIEWER_BASE = ['https://', 'kentakure', '.github.io/japanhazardmap/'].join('');
const PRIMARY_VIEWER_BASE = `${PRIMARY_ORIGIN}/`;

let cachedPrimaryReachable = null;
let checkPromise = null;

/**
 * 本家 japanhazardmap.github.io が到達可能か判定する（失敗時のみ false）
 */
export async function checkPrimaryOriginReachable(timeoutMs = 2500) {
  if (typeof window !== 'undefined' && window.location.hostname === 'japanhazardmap.github.io') {
    cachedPrimaryReachable = true;
    return true;
  }
  if (cachedPrimaryReachable !== null) {
    return cachedPrimaryReachable;
  }
  if (!checkPromise) {
    checkPromise = (async () => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        await fetch(`${PRIMARY_ORIGIN}/favicon.ico`, {
          mode: 'no-cors',
          cache: 'no-store',
          signal: controller.signal,
        });
        cachedPrimaryReachable = true;
      } catch {
        cachedPrimaryReachable = false;
      } finally {
        clearTimeout(timer);
      }
      return cachedPrimaryReachable;
    })();
  }
  return checkPromise;
}

export function isPrimaryOriginAvailableSync() {
  if (typeof window !== 'undefined' && window.location.hostname === 'japanhazardmap.github.io') {
    return true;
  }
  return cachedPrimaryReachable !== false;
}

export function resolvePreferredDlBaseUrl() {
  return isPrimaryOriginAvailableSync() ? PRIMARY_VIEWER_BASE : MIRROR_VIEWER_BASE;
}
