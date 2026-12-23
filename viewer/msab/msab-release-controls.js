// public/viewer/msab-release-controls.js

import { PREF_NAMES } from '../citizen/citizen-geo.js';
import { MANIFEST_URLS, CLI_SCRIPT_URL, FORMAT_META, REGION_BLOCKS } from './msab-release-data.js';

export function createMsabReleaseControls({ onFilterChange }) {
  const controlsBox = document.createElement('div');
  controlsBox.style.cssText =
    'padding:10px 16px;background:#f8fafc;border-bottom:1px solid #cbd5e1;display:flex;flex-direction:column;gap:8px;';

  // 1行目: 地方・都道府県・市区町村コード
  const row1 = document.createElement('div');
  row1.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;';

  const regionSelect = document.createElement('select');
  regionSelect.style.cssText = 'font-size:12px;padding:4px 8px;min-width:150px;';
  for (const rb of REGION_BLOCKS) {
    const opt = document.createElement('option');
    opt.value = rb.id;
    opt.textContent = rb.label;
    regionSelect.appendChild(opt);
  }

  const prefSelect = document.createElement('select');
  prefSelect.style.cssText = 'font-size:12px;padding:4px 8px;min-width:140px;';

  const muniInput = document.createElement('input');
  muniInput.type = 'text';
  muniInput.placeholder = '市区町村コード絞込 (例: 27100)';
  muniInput.style.cssText =
    'font-size:12px;padding:4px 8px;border:1px solid #94a3b8;border-radius:4px;flex:1;min-width:150px;';

  row1.append(regionSelect, prefSelect, muniInput);

  // 2行目: フォーマット選択チェックボックス
  const row2 = document.createElement('div');
  row2.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;font-size:12px;';
  const fmtCheckboxes = new Map();
  for (const fm of FORMAT_META) {
    const lbl = document.createElement('label');
    lbl.style.cssText = 'display:flex;align-items:center;gap:4px;cursor:pointer;color:#1e293b;';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = fm.id === 'pmtiles' || fm.id === 'topojson';
    fmtCheckboxes.set(fm.id, cb);
    lbl.append(cb, document.createTextNode(fm.label));
    row2.appendChild(lbl);
  }

  // 3行目: CLI 一括取得コマンド案内ボックス
  const cliBox = document.createElement('div');
  cliBox.style.cssText =
    'background:#0f172a;color:#e2e8f0;padding:8px 10px;border-radius:6px;font-size:11px;display:flex;flex-direction:column;gap:6px;';

  const cliTop = document.createElement('div');
  cliTop.style.cssText =
    'display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;';
  cliTop.innerHTML = `<span style="color:#93c5fd;font-weight:bold;">💻 Node.js CLI 一括ダウンロードコマンド（複数自治体・全国向け）</span>`;

  const cliLinks = document.createElement('div');
  cliLinks.style.cssText = 'display:flex;gap:8px;align-items:center;';
  cliLinks.innerHTML = `
    <a href="${CLI_SCRIPT_URL}" download="download-msab-pd.mjs" style="color:#38bdf8;text-decoration:underline;">download-msab-pd.mjs</a>
    <a href="${MANIFEST_URLS[0]}" download="MSAB_PD_all_releases.json" style="color:#38bdf8;text-decoration:underline;">all_releases.json</a>
  `;
  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'コマンドコピー';
  copyBtn.style.cssText =
    'background:#0284c7;color:#fff;border:none;border-radius:4px;padding:3px 8px;font-size:11px;cursor:pointer;';
  cliLinks.appendChild(copyBtn);
  cliTop.appendChild(cliLinks);

  const cliCmdCode = document.createElement('code');
  cliCmdCode.style.cssText =
    'font-family:monospace;word-break:break-all;color:#f8fafc;background:#1e293b;padding:4px 6px;border-radius:4px;';

  cliBox.append(cliTop, cliCmdCode);
  controlsBox.append(row1, row2, cliBox);

  const populatePrefSelect = () => {
    const selectedRegion = REGION_BLOCKS.find((r) => r.id === regionSelect.value);
    const allowedPrefs = selectedRegion?.prefs ? new Set(selectedRegion.prefs) : null;
    prefSelect.innerHTML = '<option value="">都道府県（すべて）</option>';
    for (const [pc, pn] of Object.entries(PREF_NAMES).sort()) {
      if (allowedPrefs && !allowedPrefs.has(pc)) continue;
      const opt = document.createElement('option');
      opt.value = pc;
      opt.textContent = `${pc} ${pn}`;
      prefSelect.appendChild(opt);
    }
  };

  const getFilterState = () => {
    const selectedFormats = new Set(
      Array.from(fmtCheckboxes.entries())
        .filter(([, cb]) => cb.checked)
        .map(([id]) => id),
    );
    return {
      blockId: regionSelect.value,
      prefCode: prefSelect.value,
      muniQuery: muniInput.value.trim(),
      selectedFormats,
    };
  };

  const updateCliCommand = () => {
    const { blockId, prefCode, muniQuery, selectedFormats } = getFilterState();
    const fmtArg = selectedFormats.size > 0 ? Array.from(selectedFormats).join(',') : 'pmtiles';
    const parts = [`node download-msab-pd.mjs --formats ${fmtArg}`];

    if (/^\d{5}$/.test(muniQuery)) {
      parts.push(`--munis ${muniQuery}`);
    } else if (prefCode) {
      parts.push(`--prefs ${prefCode}`);
    } else {
      const rb = REGION_BLOCKS.find((r) => r.id === blockId);
      if (rb?.prefs) parts.push(`--prefs ${rb.prefs.join(',')}`);
    }
    cliCmdCode.textContent = parts.join(' ');
  };

  const notify = () => {
    updateCliCommand();
    onFilterChange(getFilterState());
  };

  regionSelect.addEventListener('change', () => {
    populatePrefSelect();
    notify();
  });
  prefSelect.addEventListener('change', notify);
  muniInput.addEventListener('input', notify);
  for (const cb of fmtCheckboxes.values()) {
    cb.addEventListener('change', notify);
  }

  copyBtn.addEventListener('click', async () => {
    await navigator.clipboard.writeText(cliCmdCode.textContent);
    copyBtn.textContent = 'コピー完了 ✓';
    setTimeout(() => {
      copyBtn.textContent = 'コマンドコピー';
    }, 1800);
  });

  return {
    element: controlsBox,
    populatePrefSelect,
    getFilterState,
    updateCliCommand,
  };
}
