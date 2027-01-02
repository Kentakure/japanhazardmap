// public/viewer/jshis/AF02.js

export const fieldLabels = {
  FAULT_ID: '断層帯ID',
  FAULT_NAME: '活断層帯名',
  SEG_ID: '活動セグメントID',
  SEG_NAME: '活動セグメント名',
  MODEL_ID: '震源断層モデルID',
  MODEL_CASE: '断層モデルケース',
  RANK: '評価ランク',
  PROB_30Y: '30年以内発生確率',
  P30: '30年以内発生確率',
  MAGNITUDE: '想定マグニチュード (M)',
  MW: 'モーメントマグニチュード (Mw)',
  TOP_DEPTH: '断層上端深さ (km)',
  BOT_DEPTH: '断層下端深さ (km)',
  WIDTH_KM: '断層幅 (km)',
  LENGTH_KM: '断層長さ (km)',
  STRIKE: '走向 (°)',
  DIP: '傾斜角 (°)',
  RAKE: 'すべり角 (°)',
  SLIP_M: '平均すべり量 (m)',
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
};

export default {
  identifier: 'AF02',
  dataName: {
    ja: '震源断層面（地表投影範囲）',
    en: 'Seismic Source Fault Plane',
  },
  fieldLabels,
  codeValueLabels,
};
