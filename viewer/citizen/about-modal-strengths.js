// public/viewer/citizen/about-modal-strengths.js

import { resolveCatalogSourcesPageUrl, resolveDocsBaseUrl } from './citizen-ui-actions.js';

const ITEMS = [
  [
    '1. Individual Evacuation Plans & Business Continuity Plans (BCP)',
    '1. 平時からの「個別避難計画」と「事業継続計画（BCP）」の策定支援',
    'Supports care managers and families in creating individual evacuation plans (R=500m) for the elderly and people requiring special care, as well as businesses, stores, and care facilities in formulating BCPs (R=1km–3km, checking flood depth, emergency transport roads, and vertical evacuation) without sending GPS data to external servers.',
    '高齢者・障がい者等の要配慮者の「個別避難計画」（半径500m・自宅周辺）から、被害想定区域周辺の事業所・店舗・福祉施設の「事業継続計画（BCP）」（半径1km〜3km・浸水深や緊急輸送道路、垂直避難の要否確認）まで、位置情報を外部送信せずブラウザ完結でA3実寸PDF化し策定・掲示を強力にアシストします。',
  ],
  [
    '2. Custom Scaling for Living & Business Areas Across Borders',
    '2. 行動範囲に合わせた見やすい縮尺と市境・県境を越えたシームレス作成',
    'Unifies 1,892 municipalities nationwide so border areas never appear blank, exporting A3/A4/B5 (6 layouts) zoomed to walking, wheelchair, or workplace commuting ranges for instant convenience-store printing.',
    '全国1,892市区町村を統合し、自治体配布マップで生じがちな市境・県境付近の空白を解消。徒歩・車椅子での生活圏や事業所の周辺圏に合わせた見やすい縮尺（A3/A4/B5・縦横6種）で切り出し、全国のコンビニマルチコピー機で即印刷できます。',
  ],
  [
    '3. Easing SDF Disaster-Relief Burden & Contributing to National Defense',
    '3. 災害派遣における自衛官の負担軽減と国防・危機管理への貢献',
    'Proactive evacuation planning prevents delayed escapes and isolation during major disasters, reducing rescue burdens on Self-Defense Forces personnel and strengthening national crisis readiness.',
    '平時から要配慮者や事業所が具体的な避難行動・初動計画を紙面で共有しておくことで、大規模災害時の逃げ遅れや孤立を防ぎ、災害派遣に出動する自衛官の救助負担軽減と日本の危機管理・国防に貢献します。',
  ],
  [
    '4. Verifying Shelter Safety Risks & Origin in FY2016 Research',
    '4. 避難所自体の被災リスク確認と開発の原点（2016年度卒業研究）',
    'Born from FY2016 undergraduate research on shelter inundation risks, enabling users to overlay evacuation shelters, disaster monuments, and hazard zones with explicit data vintages and sources.',
    '「避難所自体が浸水・土砂災害の想定区域内に位置するリスク」を可視化した2016年度卒業研究を原点とし、指定緊急避難場所・自然災害伝承碑と各種ハザードを重ね合わせ、出典・基準年度とあわせて事前の安全性確認が可能です。',
  ],
];

export function buildStrengthsSectionHtml() {
  const sourcesUrl = resolveCatalogSourcesPageUrl();
  const docsBase = resolveDocsBaseUrl();
  const list = ITEMS.map(
    ([enT, jaT, enD, jaD]) => `<li><strong>${enT} / ${jaT}</strong><br />${enD}<br />${jaD}</li>`,
  ).join('');
  return `<h3>Background &amp; Objectives / 開発の背景と目的（4つの柱）</h3>
    <ul>${list}</ul>
    <p><a href="${sourcesUrl}" target="_blank" rel="noopener noreferrer">Data Sources &amp; Vintage / データ出典・基準年度一覧 ↗</a> | <a href="${docsBase}/guide/" target="_blank" rel="noopener noreferrer">User Guide / 操作ガイド ↗</a> | <a href="${docsBase}/samples/" target="_blank" rel="noopener noreferrer">Output Samples / 出力サンプル ↗</a> | <a href="${docsBase}/" target="_blank" rel="noopener noreferrer">FY2016 Thesis Archive / 卒業研究資料 ↗</a></p>`;
}
