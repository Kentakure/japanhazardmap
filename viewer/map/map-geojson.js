// public/viewer/map-geojson.js

const GEOJSON_SUFFIXES = ['fill', 'line', 'point'];

export function addGeoJSONToMap(
  map,
  loadedLayers,
  { id, data, color = '#3388ff', visible = true },
) {
  if (map.getSource(`${id}-source`)) {
    removeGeoJSONFromMap(map, loadedLayers, id);
  }

  map.addSource(`${id}-source`, {
    type: 'geojson',
    data,
  });

  map.addLayer({
    id: `${id}-fill`,
    source: `${id}-source`,
    type: 'fill',
    filter: ['==', ['geometry-type'], 'Polygon'],
    paint: {
      'fill-color': color,
      'fill-opacity': 0.4,
    },
  });

  map.addLayer({
    id: `${id}-line`,
    source: `${id}-source`,
    type: 'line',
    filter: ['==', ['geometry-type'], 'LineString'],
    paint: {
      'line-color': color,
      'line-width': 2,
    },
  });

  map.addLayer({
    id: `${id}-point`,
    source: `${id}-source`,
    type: 'circle',
    filter: ['==', ['geometry-type'], 'Point'],
    paint: {
      'circle-color': color,
      'circle-radius': 5,
      'circle-stroke-color': '#ffffff',
      'circle-stroke-width': 1,
    },
  });

  loadedLayers.set(id, true);
  setGeoJSONVisibility(map, id, visible);
}

export function updateGeoJSONOnMap(map, id, data) {
  const source = map.getSource(`${id}-source`);
  if (!source) {
    throw new Error(`Map layer is not loaded: ${id}`);
  }
  source.setData(data);
}

export function setGeoJSONVisibility(map, layerId, visible) {
  for (const suffix of GEOJSON_SUFFIXES) {
    const id = `${layerId}-${suffix}`;
    if (map.getLayer(id)) {
      map.setLayoutProperty(id, 'visibility', visible ? 'visible' : 'none');
    }
  }
}

export function removeGeoJSONFromMap(map, loadedLayers, layerId) {
  for (const suffix of GEOJSON_SUFFIXES) {
    const id = `${layerId}-${suffix}`;
    if (map.getLayer(id)) {
      map.removeLayer(id);
    }
  }

  if (map.getSource(`${layerId}-source`)) {
    map.removeSource(`${layerId}-source`);
  }

  loadedLayers.delete(layerId);
}
