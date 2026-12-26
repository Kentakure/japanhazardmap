// public/viewer/citizen/about-modal.js

const SUGIHARA_PHOTO_URL = [
  'https://',
  'japanhazardmap',
  '.github.io/docs/assets/sugihara-yasuhiro-2009.jpg',
].join('');

const HINO_PDF_URL = [
  'https://',
  'www.town.shiga-hino.lg.jp/cmsfiles/contents/0000000/785/no.576-13.pdf',
].join('');

const DOCS_ARCHIVE_URL = ['https://', 'japanhazardmap', '.github.io/docs/'].join('');

function buildAboutModalElement() {
  const overlay = document.createElement('div');
  overlay.id = 'jhm-about-modal-overlay';
  overlay.className = 'jhm-about-overlay hidden';
  overlay.innerHTML = `
    <div class="jhm-about-card" role="dialog" aria-modal="true" aria-labelledby="jhm-about-title">
      <div class="jhm-about-header">
        <strong id="jhm-about-title">ℹ️ Japan Hazard Map について（開発の背景・目的）</strong>
        <button type="button" id="jhm-about-close" class="jhm-about-close">✕ 閉じる</button>
      </div>
      <div class="jhm-about-body">
        <h3>開発の背景と4つの目的</h3>
        <ul>
          <li>
            <strong>災害派遣における自衛官の負担軽減と平時の備え：</strong>
            近年、自然災害の頻発化・激甚化が進むとともに、日本を取り巻く世界規模の社会・安全保障環境も厳しさを増しています。逃げ遅れや孤立を防ぐ平時からの<strong>「個別避難計画」</strong>を普及させることは、人命を守るだけでなく、災害派遣で最前線に派遣される自衛官の負担を軽減し、大規模災害時の社会的な隙や混乱を防ぐことにも直結します。
          </li>
          <li>
            <strong>介護現場と要介護者の避難支援（ケアマネジャー・ヘルパー支援）：</strong>
            足が悪く階段の昇り降りが困難な独居の高齢家族を支えた実体験に基づき、自宅周辺（半径500m等）を拡大してコンビニで大判印刷できる機能を備えました。ご本人やご家族はもちろん、<strong>ケアマネジャーや訪問介護員（ヘルパー）などの介護・福祉関係者が、利用者の個別避難計画を策定・共有する際のアシストツール</strong>として活用されることを目指しています。
          </li>
          <li>
            <strong>一人ひとりの行動範囲に合わせた見やすい縮尺の実現：</strong>
            官公庁配布の市区町村全域マップでは縮尺が小さすぎて読み取りづらい、徒歩・電動車椅子での移動範囲や、土地勘のない勤務先・出張先周辺を自由な倍率で出力できます。
          </li>
          <li>
            <strong>避難所自体の被災リスク確認と開発の原点（平成28年度 卒業研究）：</strong>
            指定避難所や緊急避難場所そのものが浸水想定区域や土砂災害警戒区域内に立地しているケースがあること、また過去の災害でも避難先施設の被災が課題となったことから、ハザード情報と避難所等を重ね合わせて事前に確認できるようにしています。<br />
            → <a href="${DOCS_ARCHIVE_URL}" target="_blank" rel="noopener noreferrer">開発の原点となった調査研究資料アーカイブ（平成28年度 卒業研究）を開く ↗</a>
          </li>
        </ul>

        <h3>Acknowledgments / 謝辞</h3>
        <p style="margin: 0 0 6px;">
          本システムの開発にあたり、生前温かく見守り、励まし続けてくださった二人の恩師へ心より感謝と哀悼の意を表します。
        </p>
        <ul>
          <li>
            <strong>故 杉原康弘 先生</strong>（元陸上自衛隊 第1空挺団隊員 / 元全日本空挺同志会 京滋支部長）—
            大学在学中の卒業研究の最中にご逝去されるまで、研究と志を温かく応援してくださいました（<a href="${HINO_PDF_URL}" target="_blank" rel="noopener noreferrer">関連資料：広報ひの 2008年7月号 ↗</a>）。
            <figure class="jhm-mentor-figure">
              <a href="${SUGIHARA_PHOTO_URL}" target="_blank" rel="noopener noreferrer" title="クリックして拡大表示">
                <img src="${SUGIHARA_PHOTO_URL}" alt="平成21年10月24日 天皇陛下御即位二十年をお祝いする滋賀県民の集いにて、故 杉原康弘 先生と開発者" loading="lazy" />
              </a>
              <figcaption>
                平成21年（2009年）10月24日「天皇陛下御即位二十年をお祝いする滋賀県民の集い」（栗東芸術文化会館さきら）にて、生前の故 杉原康弘 先生（左）と開発者（右）。※画像クリックで拡大
              </figcaption>
            </figure>
          </li>
          <li>
            <strong>故 西澤弘太郎 先生</strong>（元 西梅田こころとからだのクリニック 院長）—
            大学卒業後も、防災研究の継続と本システムの構築に向けた取り組みを常に励まし、支えてくださいました。
          </li>
        </ul>

        <div class="jhm-about-footer">
          <strong>プライバシー保護：</strong>取得した現在地はご利用端末のブラウザ内でのみ処理され、外部サーバーへの送信・記録・保存は一切行いません。<br />
          © Kenta Tanaka (Kentakure) / Japan Hazard Map Initiative
        </div>
      </div>
    </div>
  `;

  const close = () => overlay.classList.add('hidden');
  overlay.querySelector('#jhm-about-close')?.addEventListener('click', close);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });

  document.body.appendChild(overlay);
  return overlay;
}

export function initAboutSiteModal(topbar) {
  const rightBox = topbar?.querySelector('.topbar-right');
  if (!rightBox || rightBox.querySelector('#btn-about-site')) return;

  let modalEl = null;
  const aboutBtn = document.createElement('button');
  aboutBtn.id = 'btn-about-site';
  aboutBtn.type = 'button';
  aboutBtn.textContent = 'ℹ️ このサイトについて';
  aboutBtn.title = '開発の背景・目的・研究資料アーカイブ・謝辞を表示';

  aboutBtn.addEventListener('click', () => {
    if (!modalEl) {
      modalEl = buildAboutModalElement();
    }
    modalEl.classList.remove('hidden');
  });

  const closeBtn = rightBox.querySelector('#btn-topbar-close');
  if (closeBtn) {
    rightBox.insertBefore(aboutBtn, closeBtn);
  } else {
    rightBox.appendChild(aboutBtn);
  }
}
