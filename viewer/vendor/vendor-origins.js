// public/viewer/vendor/vendor-origins.js

const JHM_LIB_BASE = ['https://', 'japanhazardmap', '.github.io/lib/vendor'].join('');
const KTK_LIB_BASE = ['https://', 'kentakure', '.github.io/lib/vendor'].join('');

export function getVendorBaseCandidates() {
  const host = typeof window !== 'undefined' ? window.location.hostname : '';
  if (host === 'kentakure.github.io') {
    return [KTK_LIB_BASE, JHM_LIB_BASE];
  }
  return [JHM_LIB_BASE, KTK_LIB_BASE];
}

export async function loadCssWithFallback(fileName) {
  const candidates = getVendorBaseCandidates().map((base) => `${base}/${fileName}`);
  for (const href of candidates) {
    try {
      const res = await fetch(href, { method: 'HEAD' });
      if (!res.ok) continue;
      await new Promise((resolve, reject) => {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = href;
        link.onload = resolve;
        link.onerror = reject;
        document.head.appendChild(link);
      });
      return href;
    } catch {
      // try next candidate
    }
  }
  throw new Error(`All vendor CSS candidates failed for ${fileName}`);
}
