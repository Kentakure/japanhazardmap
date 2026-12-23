// public/viewer/catalog/ws-paths-client.js

import {
  isKentakureMirrorHost,
  buildCatalogBaseCandidates,
  fetchWithMirrorFallback,
} from './mirror-url-resolver.js';

let cachedWorkspaceConfig = null;
let pendingPromise = null;

export function setWorkspaceViewerConfig(wsConfig) {
  if (wsConfig && typeof wsConfig === 'object') {
    const isMirror = isKentakureMirrorHost();
    const defaultAccount = isMirror ? 'Kentakure' : 'JapanHazardMap';
    const defaultDomain = isMirror ? 'kentakure.github.io' : 'japanhazardmap.github.io';
    const ghPagesHost = ['https://', defaultDomain].join('');
    const defaultSiteRoot = isMirror ? `${ghPagesHost}/japanhazardmap` : ghPagesHost;
    const ghHost = ['https://', 'github', '.com'].join('');

    cachedWorkspaceConfig = {
      accountName: wsConfig.accountName || defaultAccount,
      domainName: wsConfig.domainName || defaultDomain,
      webSiteRoot: wsConfig.webSiteRoot || defaultSiteRoot,
      githubReleasesRoot: wsConfig.githubReleasesRoot || `${ghHost}/${defaultAccount}`,
      catalogBaseUrl: wsConfig.catalogBaseUrl || defaultSiteRoot,
    };
  }
}

export async function getWorkspaceViewerConfig() {
  if (cachedWorkspaceConfig) {
    return cachedWorkspaceConfig;
  }

  if (!pendingPromise) {
    pendingPromise = (async () => {
      try {
        const urls = buildCatalogBaseCandidates().map((base) => new URL('catalog.json', base).href);
        const res = await fetchWithMirrorFallback(urls, { cache: 'no-store' });
        const data = await res.json();
        if (data?.workspace) {
          setWorkspaceViewerConfig(data.workspace);
          return cachedWorkspaceConfig;
        }
      } catch {
        // fallback below
      }

      setWorkspaceViewerConfig({});
      return cachedWorkspaceConfig;
    })().finally(() => {
      pendingPromise = null;
    });
  }

  return pendingPromise;
}
