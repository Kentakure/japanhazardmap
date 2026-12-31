// public/viewer/citizen/about-modal-strengths.js

import { resolveCatalogSourcesPageUrl } from './citizen-ui-actions.js';

const DOCS_BASE = ['https://', 'japanhazardmap', '.github.io/docs'].join('');

const ITEMS = [
  [
    'Seamless Cross-Border Maps',
    '市境・県境を越えたシームレス作成',
    'Unifies 1,892 municipalities so border areas and neighboring shelters never appear blank.',
    '全国1,892市区町村を統合し、市境・県境付近の空白をなくした1枚の地図を作成できます。',
  ],
  [
    'Flexible Custom Scaling',
    '一人ひとりの行動範囲に合わせた自由な縮尺設定',
    'Exports A3/A4/B5 (6 layouts) zoomed to walking or wheelchair living areas.',
    '徒歩や電動車椅子での生活圏も見やすい倍率（A3/A4/B5・縦横6種）で出力できます。',
  ],
  [
    'Instant Check & Store Print',
    '出先での即時把握とコンビニ印刷',
    'One-tap /dl/ saves a 500m A3 PDF anywhere for convenience-store printing.',
    '土地勘のない出先でも /dl/ で現在地周辺500mのA3 PDFを即保存しコンビニ印刷できます。',
  ],
  [
    'Care & Evacuation Plans',
    '介護現場と要介護者の個別避難計画支援',
    'Assists care managers and helpers in creating plans without sending GPS data.',
    '位置情報を外部送信せず、ケアマネジャーやヘルパーの個別避難計画策定を支援します。',
  ],
  [
    'SDF Relief & Crisis Readiness',
    '災害派遣における自衛官の負担軽減と危機管理への貢献',
    'Proactive evacuation plans prevent isolation, easing SDF disaster-relief strain.',
    '平時の個別避難計画で逃げ遅れを防ぎ、災害派遣自衛官の負担軽減と危機管理に貢献します。',
  ],
  [
    'Shelter Risk & FY2016 Study',
    '避難所自体の被災リスク確認と卒業研究アーカイブ',
    'Overlays shelters and disaster monuments to verify destination safety.',
    '避難所自体の浸水・土砂リスクや伝承碑を重ねて事前の安全性確認が可能です。',
  ],
];

export function buildStrengthsSectionHtml() {
  const sourcesUrl = resolveCatalogSourcesPageUrl();
  const list = ITEMS.map(
    ([enT, jaT, enD, jaD]) => `<li><strong>${enT} / ${jaT}:</strong><br />${enD}<br />${jaD}</li>`,
  ).join('');
  return `<h3>Background &amp; Key Features / 開発の背景と主な特徴・強み</h3>
    <ul>${list}</ul>
    <p><a href="${sourcesUrl}" target="_blank" rel="noopener noreferrer">Data Sources &amp; Vintage / データ出典・基準年度一覧 ↗</a> | <a href="${DOCS_BASE}/guide/" target="_blank" rel="noopener noreferrer">User Guide / 操作ガイド ↗</a> | <a href="${DOCS_BASE}/samples/" target="_blank" rel="noopener noreferrer">Output Samples / 出力サンプル ↗</a> | <a href="${DOCS_BASE}/" target="_blank" rel="noopener noreferrer">FY2016 Thesis Archive / 卒業研究資料 ↗</a></p>`;
}
