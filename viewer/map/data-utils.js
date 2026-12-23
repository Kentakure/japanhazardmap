// public/viewer/data-utils.js

import { decodeTopoJsonToFeatures } from './topojson-decoder.js';

function parseJsonWithNonFiniteValues(source) {
  let output = '';
  let inString = false;
  let escaped = false;

  for (let index = 0; index < source.length; ) {
    const character = source[index];

    if (inString) {
      output += character;
      if (escaped) {
        escaped = false;
      } else if (character === '\\') {
        escaped = true;
      } else if (character === '"') {
        inString = false;
      }
      index++;
      continue;
    }

    if (character === '"') {
      inString = true;
      output += character;
      index++;
      continue;
    }

    const token = source.slice(index).match(/^-?(?:NaN|Infinity)\b/);
    if (token) {
      const previous = source[index - 1];
      const next = source[index + token[0].length];
      if (
        (previous === ':' || previous === ',' || previous === '[' || /\s/.test(previous ?? '')) &&
        (next === ',' || next === ']' || next === '}' || /\s/.test(next ?? ''))
      ) {
        output += 'null';
        index += token[0].length;
        continue;
      }
    }

    output += character;
    index++;
  }

  return JSON.parse(output);
}

export async function fetchGeoData(url, formatName) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`${formatName} load failed (${response.status}): ${url}`);
  }
  return parseJsonWithNonFiniteValues(await response.text());
}

export function toFeatureCollection(data, format) {
  if (data?.type === 'FeatureCollection' && Array.isArray(data.features)) {
    return data;
  }
  if (data?.type === 'Feature') {
    return { type: 'FeatureCollection', features: [data] };
  }

  if (format === 'topojson' && data?.type === 'Topology') {
    return {
      type: 'FeatureCollection',
      features: decodeTopoJsonToFeatures(data),
    };
  }

  throw new Error(`Unsupported ${format} data structure`);
}

export function getFeatureBounds(featureCollection) {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  const visit = (coordinates) => {
    if (!Array.isArray(coordinates)) return;
    if (
      coordinates.length >= 2 &&
      Number.isFinite(coordinates[0]) &&
      Number.isFinite(coordinates[1])
    ) {
      minX = Math.min(minX, coordinates[0]);
      minY = Math.min(minY, coordinates[1]);
      maxX = Math.max(maxX, coordinates[0]);
      maxY = Math.max(maxY, coordinates[1]);
      return;
    }
    for (const child of coordinates) visit(child);
  };

  for (const feature of featureCollection.features ?? []) {
    visit(feature?.geometry?.coordinates);
  }
  return Number.isFinite(minX) ? [minX, minY, maxX, maxY] : null;
}
