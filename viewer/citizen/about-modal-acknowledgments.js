// public/viewer/citizen/about-modal-acknowledgments.js

const DOCS_URL = ['https://', 'japanhazardmap', '.github.io/docs'].join('');
const SUGIHARA_DIR = `${DOCS_URL}/assets/sugihara-yasuhiro`;
const NISHIZAWA_DIR = `${DOCS_URL}/assets/nishizawa-kotaro`;

const LINKS = {
  hinoOfficial: [
    'https://',
    'www.town.shiga-hino.lg.jp',
    '/cmsfiles/contents/0000000/785/no.576-13.pdf',
  ].join(''),
  hinoArchive: `${SUGIHARA_DIR}/2008-07_koho-hino-no576-13.pdf`,
  shigahochi: ['https://', 'shigahochi.co.jp', '/articles/L2004-01-13-1'].join(''),
  shigahochiArchive: `${SUGIHARA_DIR}/2004-01-13_shigahochi-newspaper.pdf`,
  nishizawaIg: ['https://', 'instagram.com', '/p/CcdBnn0tDxX/?img_index=2'].join(''),
};

function renderFigure(src, alt, caption) {
  return `<figure class="jhm-mentor-figure" style="margin:0;max-width:220px;">
    <a href="${src}" target="_blank" rel="noopener noreferrer" title="クリックして拡大表示">
      <img src="${src}" alt="${alt}" loading="lazy" />
    </a>
    <figcaption>${caption}</figcaption>
  </figure>`;
}
const SUGIHARA_PHOTOS = [
  [
    '2008-09-07_koyasan-fudoin-airborne.jpg',
    '高野山慰霊祭記念写真',
    '2008年9月7日 高野山不動院慰霊祭にて（左：杉原先生、右：開発者）',
  ],
  [
    '2009-03-11_letter-from-sugihara.jpg',
    '杉原先生からのお手紙',
    '2009年3月11日消印の封書にて頂戴したお手紙',
  ],
  [
    '2009-10-24_shiga-celebration.jpg',
    '滋賀県民の集い記念写真',
    '2009年10月24日 滋賀県民の集い（栗東さきら）にて',
  ],
  [
    '2013-01_new-years-card.jpg',
    '杉原先生からの年賀状',
    '2013年1月 杉原康弘先生より頂戴した年賀状',
  ],
];

const SUGIHARA_REFS = [
  ['広報ひの 2008年7月号（公式）', LINKS.hinoOfficial],
  ['広報ひの 保存版PDF', LINKS.hinoArchive],
  ['滋賀報知新聞 2004年1月13日号', LINKS.shigahochi],
  ['滋賀報知新聞 保存版PDF', LINKS.shigahochiArchive],
];

const NISHIZAWA_PHOTOS = [
  [
    '2021-02-01_contract-record.jpg',
    '梅田職業就労センターアルファ 契約書記録',
    '2021年2月1日 契約書記録（代表者氏名：西澤弘太郎 先生）',
  ],
  [
    '2022-01-14_flowers-osaka-station.jpg',
    '大阪駅にて手向けた献花の花束',
    '2022年1月14日 大阪駅にて手向けた献花の花束',
  ],
  [
    '2022-01-24_message-card.jpg',
    'ご尊父・西澤弘二様宛て感謝のメッセージ',
    '2022年1月24日 ご尊父・西澤弘二様宛てに添えた感謝のメッセージ',
  ],
];

function buildMentorBlock(
  titleEn,
  titleJa,
  roleEn,
  roleJa,
  descEn,
  descJa,
  dir,
  photos,
  linksHtml,
) {
  const gallery = photos
    .map(([file, alt, cap]) => renderFigure(`${dir}/${file}`, alt, cap))
    .join('');
  return `<li>
    <strong>${titleJa}（${titleEn}）</strong><br />
    <span style="font-size:11.5px;color:#475569;">${roleEn} / ${roleJa}</span><br />
    ${descEn}<br />${descJa}
    <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;">${gallery}</div>
    <p style="margin:6px 0 0;font-size:12px;">${linksHtml}</p>
  </li>`;
}

export function buildAcknowledgmentsSectionHtml() {
  const sugiharaLinks = SUGIHARA_REFS.map(
    ([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${t} ↗</a>`,
  ).join(' / ');
  const m1 = buildMentorBlock(
    'The Late Mr. Yasuhiro Sugihara',
    '故 杉原康弘 先生',
    'Former JGSDF 1st Airborne Brigade',
    '元陸上自衛隊 第1空挺団隊員',
    'Encouraged our FY2016 shelter research.',
    '卒業研究の折に温かいご指導と励ましを賜りました。',
    SUGIHARA_DIR,
    SUGIHARA_PHOTOS,
    sugiharaLinks,
  );
  const m2 = buildMentorBlock(
    'The Late Dr. Kotaro Nishizawa',
    '故 西澤弘太郎 先生',
    'Former Clinic Director',
    '元クリニック院長・就労支援センター代表',
    'Supported post-graduation work and research.',
    '卒業後の就労と防災研究を継続して支えてくださいました。',
    NISHIZAWA_DIR,
    NISHIZAWA_PHOTOS,
    `<a href="${LINKS.nishizawaIg}" target="_blank" rel="noopener">関連記録 (Instagram) ↗</a>`,
  );
  return `<h3>Acknowledgments / 謝辞</h3><ul>${m1}${m2}</ul><div class="jhm-about-footer"><strong>Privacy / プライバシー保護:</strong> GPS is processed locally only. / 位置情報はブラウザ内のみで処理され外部送信されません。<br />&copy; Kenta Tanaka (Kentakure) / Japan Hazard Map Initiative</div>`;
}
