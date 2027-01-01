// public/viewer/citizen/citizen-ui-actions.js

import { getWorkspaceViewerConfig } from '../catalog/ws-paths-client.js';
import { isKentakureMirrorHost } from '../catalog/mirror-url-resolver.js';
import { initAboutSiteModal } from './about-modal.js';

const MIRROR_SITE_PREFIX = '/japanhazardmap';
const VIEWER_ROOT_PATHS = ['/', '/dl/', '/print/', '/MSAB-PD/', '/layers/', '/none/'];

export function resolveCatalogSourcesPageUrl() {
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1' || host === '[::1]') {
      return '/catalog/sources.html';
    }
  }
  if (isKentakureMirrorHost()) {
    return ['https://', 'kentakure', '.github.io/catalog/sources.html'].join('');
  }
  return ['https://', 'japanhazardmap', '.github.io/catalog/sources.html'].join('');
}

export function resolveDocsBaseUrl() {
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1' || host === '[::1]') {
      return '/docs';
    }
  }
  if (isKentakureMirrorHost()) {
    return ['https://', 'kentakure', '.github.io/docs'].join('');
  }
  return ['https://', 'japanhazardmap', '.github.io/docs'].join('');
}

export function resolveDlPageBasePath() {
  return isKentakureMirrorHost() ? `${MIRROR_SITE_PREFIX}/dl/` : '/dl/';
}

export function bindTopbarDlPresetSelect(topbar) {
  const select = topbar?.querySelector('#topbar-dl-preset-select');
  if (!select || select.dataset.bound === '1') return;
  select.dataset.bound = '1';

  select.addEventListener('change', () => {
    const radius = Number(select.value);
    if (!Number.isFinite(radius) || radius <= 0) return;
    select.value = '';
    const dlBase = resolveDlPageBasePath();
    window.location.assign(`${dlBase}?R=${encodeURIComponent(radius)}`);
  });
}

export function rewriteMirrorNavLinks(rootEl = document) {
  if (!isKentakureMirrorHost() || !rootEl) return;
  for (const anchor of rootEl.querySelectorAll('a[href]')) {
    const rawHref = anchor.getAttribute('href');
    if (!rawHref) continue;

    // ミラーサイト配下の /dl/ などから相対パスで ../docs/ や ../catalog/ を参照している場合を補正
    if (rawHref.startsWith('../docs/')) {
      anchor.setAttribute('href', `${resolveDocsBaseUrl()}/${rawHref.slice('../docs/'.length)}`);
      continue;
    }
    if (rawHref === '../catalog/sources.html') {
      anchor.setAttribute('href', resolveCatalogSourcesPageUrl());
      continue;
    }

    if (!rawHref.startsWith('/') || rawHref.startsWith(MIRROR_SITE_PREFIX)) continue;
    const isViewerRoute =
      rawHref === '/' ||
      VIEWER_ROOT_PATHS.some((prefix) => prefix !== '/' && rawHref.startsWith(prefix));
    if (isViewerRoute) {
      anchor.setAttribute('href', `${MIRROR_SITE_PREFIX}${rawHref}`);
    }
  }
}

export function injectDrawerHeaderButtons(drawer, btnDrawerClose) {
  const header = drawer?.querySelector('.drawer-header');
  if (!header || header.querySelector('#btn-drawer-uncheck-all')) return;

  const actions = document.createElement('div');
  actions.className = 'drawer-header-actions';

  if (drawer.querySelector('#print-layers-list')) {
    const checkAllBtn = document.createElement('button');
    checkAllBtn.id = 'btn-drawer-check-all';
    checkAllBtn.type = 'button';
    checkAllBtn.className = 'btn-drawer-check';
    checkAllBtn.textContent = '全表示';
    checkAllBtn.title = '代表ハザードレイヤーをすべてオンにする';

    checkAllBtn.addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('jhm:datasets-mode', { detail: ['ALL'] }));
      const repBoxes = drawer.querySelectorAll(
        '#print-layers-list input[type="checkbox"][data-representative="1"]:not(:checked):not(:disabled)',
      );
      const targetBoxes =
        repBoxes.length > 0
          ? repBoxes
          : drawer.querySelectorAll(
              '#print-layers-list input[type="checkbox"]:not(:checked):not(:disabled)',
            );
      for (const cb of targetBoxes) {
        cb.checked = true;
        cb.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });

    actions.appendChild(checkAllBtn);
  }

  const uncheckBtn = document.createElement('button');
  uncheckBtn.id = 'btn-drawer-uncheck-all';
  uncheckBtn.type = 'button';
  uncheckBtn.className = 'btn-drawer-uncheck';
  uncheckBtn.textContent = '全解除';
  uncheckBtn.title = '選択中のレイヤーチェックをすべて解除';

  uncheckBtn.addEventListener('click', () => {
    window.dispatchEvent(new CustomEvent('jhm:datasets-mode', { detail: null }));
    const targetBoxes = drawer.querySelectorAll(
      '#active-layers input[type="checkbox"]:checked, #print-layers-list input[type="checkbox"]:checked',
    );
    for (const cb of targetBoxes) {
      cb.checked = false;
      cb.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });

  actions.appendChild(uncheckBtn);
  if (btnDrawerClose) {
    actions.appendChild(btnDrawerClose);
  }
  header.appendChild(actions);
}

function sortTopbarRightItems(rightBox) {
  const aboutBtn = rightBox.querySelector('#btn-about-site');
  const guideLink = rightBox.querySelector('[data-ws-link="docs-guide"]');
  const samplesLink = rightBox.querySelector('[data-ws-link="docs-samples"]');
  const sourcesLink = rightBox.querySelector('[data-ws-link="catalog-sources"]');
  const msabDlBtn = rightBox.querySelector('#btn-msab-bulk-dl');
  const orgLink = rightBox.querySelector('[data-ws-link="github-org"]');
  const closeBtn = rightBox.querySelector('#btn-topbar-close');
  const navLinks = Array.from(rightBox.querySelectorAll('a.topbar-nav-link'));

  const ordered = [
    aboutBtn,
    guideLink,
    samplesLink,
    sourcesLink,
    msabDlBtn,
    orgLink,
    ...navLinks,
    closeBtn,
  ].filter(Boolean);
  for (const el of ordered) {
    rightBox.appendChild(el);
  }
}

export async function renderTopbarWorkspaceLinks(topbar) {
  rewriteMirrorNavLinks(document);
  bindTopbarDlPresetSelect(topbar);
  initAboutSiteModal(topbar);

  const rightBox = topbar?.querySelector('.topbar-right');
  if (!rightBox) return;

  const docsBase = resolveDocsBaseUrl();

  if (!rightBox.querySelector('[data-ws-link="docs-guide"]')) {
    const guideLink = document.createElement('a');
    guideLink.href = `${docsBase}/guide/`;
    guideLink.target = '_blank';
    guideLink.rel = 'noopener noreferrer';
    guideLink.dataset.wsLink = 'docs-guide';
    guideLink.className = 'topbar-github-link';
    guideLink.textContent = '📖 操作ガイド';
    guideLink.title = 'PC・スマートフォンでの操作手順ビジュアルガイドを開く';
    rightBox.appendChild(guideLink);
  }

  if (!rightBox.querySelector('[data-ws-link="docs-samples"]')) {
    const samplesLink = document.createElement('a');
    samplesLink.href = `${docsBase}/samples/`;
    samplesLink.target = '_blank';
    samplesLink.rel = 'noopener noreferrer';
    samplesLink.dataset.wsLink = 'docs-samples';
    samplesLink.className = 'topbar-github-link';
    samplesLink.textContent = '🖼️ 出力サンプル';
    samplesLink.title = 'コンビニ印刷用A3出力サンプルと再ダウンロード用QRコード一覧を開く';
    rightBox.appendChild(samplesLink);
  }

  if (!rightBox.querySelector('[data-ws-link="catalog-sources"]')) {
    const srcLink = document.createElement('a');
    srcLink.href = resolveCatalogSourcesPageUrl();
    srcLink.target = '_blank';
    srcLink.rel = 'noopener noreferrer';
    srcLink.dataset.wsLink = 'catalog-sources';
    srcLink.className = 'topbar-github-link';
    srcLink.textContent = '📊 データ出典・基準年度';
    srcLink.title = '収録ハザードデータの原典提供元・基準年度一覧を開く';
    rightBox.appendChild(srcLink);
  }

  if (!rightBox.querySelector('[data-ws-link="github-org"]')) {
    const ws = await getWorkspaceViewerConfig();
    if (ws?.githubReleasesRoot) {
      const orgLink = document.createElement('a');
      orgLink.href = ws.githubReleasesRoot;
      orgLink.target = '_blank';
      orgLink.rel = 'noopener noreferrer';
      orgLink.dataset.wsLink = 'github-org';
      orgLink.className = 'topbar-github-link';
      orgLink.textContent = `🐙GitHub (${ws.accountName || 'Releases'})🐱`;
      orgLink.title = 'GitHub Releases 公開データ一覧';
      rightBox.appendChild(orgLink);
    }
  }

  sortTopbarRightItems(rightBox);
}
