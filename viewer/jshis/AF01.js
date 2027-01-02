// public/viewer/jshis/AF01.js

export const fieldLabels = {
  FAULT_ID: '断層帯ID',
  FAULT_NAME: '活断層帯名',
  SEG_ID: '活動セグメントID',
  SEG_NAME: '活動セグメント名',
  SUB_SEG: 'サブセグメント名',
  RANK: '評価ランク',
  PROB_30Y: '30年以内発生確率',
  P30: '30年以内発生確率',
  PROB_50Y: '50年以内発生確率',
  MAGNITUDE: '想定マグニチュード (M)',
  MW: 'モーメントマグニチュード (Mw)',
  SLIP_TYPE: 'ずれの向き（断層型）',
  SLIP_RATE: '平均変位速度',
  RECURRENCE: '平均活動間隔',
  LAST_EVENT: '最新活動時期',
  CERTAINTY: '活断層の確実度',
  LENGTH_KM: '断層長さ (km)',
  STRIKE: '走向 (°)',
  DIP: '傾斜角 (°)',
  SOURCE: '原典・調査機関',
  UPDATED: '評価基準年',
};

export const codeValueLabels = {
  RANK: {
    S: 'Sランク（30年確率 3%以上・高い）',
    A: 'Aランク（30年確率 0.1%〜3%未満・やや高い）',
    Z: 'Zランク（30年確率 0.1%未満）',
    X: 'Xランク（不明）',
  },
  CERTAINTY: {
    1: '確実度Ⅰ（活断層であることが確実）',
    2: '確実度Ⅱ（活断層と推定される）',
    3: '確実度Ⅲ（活断層の疑いがあるリニアメント）',
    I: '確実度Ⅰ（活断層であることが確実）',
    II: '確実度Ⅱ（活断層と推定される）',
    III: '確実度Ⅲ（活断層の疑いがあるリニアメント）',
  },
  SLIP_TYPE: {
    R: '逆断層',
    N: '正断層',
    LL: '左横ずれ断層',
    RL: '右横ずれ断層',
  },
};

export default {
  identifier: 'AF01',
  dataName: {
    ja: '活断層トレース線',
    en: 'Active Fault Trace',
  },
  fieldLabels,
  codeValueLabels,
};
