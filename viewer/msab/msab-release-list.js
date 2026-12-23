// public/viewer/msab-release-list.js

import { formatFileSize } from './msab-release-data.js';

export function renderMsabReleaseList(bodyEl, allEntries, filterState) {
  const { blockId, prefCode, muniQuery, selectedFormats } = filterState;
  bodyEl.innerHTML = '';

  const filtered = allEntries.filter((e) => {
    if (!selectedFormats.has(e.format)) return false;
    if (blockId !== 'all' && e.blockId !== blockId) return false;
    if (prefCode && e.prefCode !== prefCode) return false;
    if (muniQuery && !e.fileName.includes(muniQuery)) return false;
    return true;
  });

  const totalBytes = filtered.reduce((acc, e) => acc + (e.bytes || 0), 0);
  const summary = document.createElement('div');
  summary.style.cssText =
    'font-size:12px;font-weight:bold;color:#334155;margin-bottom:8px;display:flex;justify-content:space-between;';
  summary.textContent = `該当アセット: ${filtered.length.toLocaleString()} 件（合計 ${formatFileSize(totalBytes) || '0 B'}）`;
  bodyEl.appendChild(summary);

  if (filtered.length === 0) {
    const emptyMsg = document.createElement('p');
    emptyMsg.style.cssText = 'font-size:12px;color:#64748b;';
    emptyMsg.textContent = '条件に一致するファイルはありません。';
    bodyEl.appendChild(emptyMsg);
    return;
  }

  const ul = document.createElement('ul');
  ul.style.cssText =
    'list-style:none;padding:0;margin:0;border:1px solid #e2e8f0;border-radius:6px;overflow:hidden;';

  for (const item of filtered.slice(0, 200)) {
    const li = document.createElement('li');
    li.style.cssText =
      'display:flex;justify-content:space-between;align-items:center;padding:5px 10px;border-bottom:1px solid #f1f5f9;font-size:12px;';

    const left = document.createElement('div');
    left.style.cssText = 'display:flex;align-items:center;gap:6px;min-width:0;';

    const badge = document.createElement('span');
    badge.textContent = item.format.toUpperCase();
    badge.style.cssText =
      'font-size:10px;font-weight:bold;background:#e0f2fe;color:#0369a1;padding:1px 5px;border-radius:3px;flex-shrink:0;';

    const a = document.createElement('a');
    a.href = item.url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.textContent = item.fileName;
    a.style.cssText =
      'color:#0284c7;text-decoration:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;';

    left.append(badge, a);
    li.appendChild(left);

    const sizeSpan = document.createElement('span');
    sizeSpan.textContent = formatFileSize(item.bytes);
    sizeSpan.style.cssText = 'font-size:11px;color:#64748b;margin-left:8px;flex-shrink:0;';
    li.appendChild(sizeSpan);

    ul.appendChild(li);
  }

  bodyEl.appendChild(ul);
  if (filtered.length > 200) {
    const note = document.createElement('p');
    note.style.cssText = 'font-size:11px;color:#64748b;margin-top:6px;';
    note.textContent = `※画面表示は先頭 200 件までを表示しています。全 ${filtered.length.toLocaleString()} 件を一括取得するには上部の Node.js CLI コマンドをご利用ください。`;
    bodyEl.appendChild(note);
  }
}
