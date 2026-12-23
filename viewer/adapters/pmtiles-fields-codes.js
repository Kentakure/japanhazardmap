// public/viewer/adapters/pmtiles-fields-codes.js

export const FACILITY_NAME_EXPRESSION = [
  'coalesce',
  ['get', '施設・場所名'],
  ['get', '施設名'],
  ['get', '名称'],
  ['get', '碑名'],
  ['get', '避難所名'],
  ['get', 'P20_002'],
  ['get', 'name'],
  ['get', 'NAME'],
  ['get', 'title'],
  ['get', 'TITLE'],
  '',
];

export const MSAB_NAME_EXPRESSION = [
  'coalesce',
  ['get', 'S_NAME'],
  ['get', 'MOJI'],
  ['get', 'GEOLONIA_TOWN'],
  ['get', '町丁・字等名称'],
  ['get', 'name'],
  ['get', 'NAME'],
  '',
];
