// public/viewer/topojson-decoder.js

function transformedPoint(point, transform) {
  if (!Array.isArray(point) || point.length < 2) return null;
  if (!transform) {
    return point.every(Number.isFinite) ? point : null;
  }

  const [scaleX, scaleY] = transform.scale;
  const [translateX, translateY] = transform.translate;
  const transformed = [
    point[0] * scaleX + translateX,
    point[1] * scaleY + translateY,
    ...point.slice(2),
  ];
  return transformed.every(Number.isFinite) ? transformed : null;
}

function decodeArcs(topology) {
  const transform = topology.transform;
  return (topology.arcs ?? []).map((arc) => {
    let x = 0;
    let y = 0;
    const points = [];

    for (const point of arc) {
      if (!Array.isArray(point) || point.length < 2) continue;
      if (transform) {
        x += point[0];
        y += point[1];
        const decoded = transformedPoint([x, y, ...point.slice(2)], transform);
        if (decoded) points.push(decoded);
      } else if (point.every(Number.isFinite)) {
        points.push(point);
      }
    }
    return points;
  });
}

function joinArcs(references, arcs) {
  const coordinates = [];
  for (const reference of references ?? []) {
    if (!Number.isInteger(reference)) continue;
    const index = reference < 0 ? ~reference : reference;
    const arc = arcs[index];
    if (!arc) continue;
    const points = reference < 0 ? [...arc].reverse() : arc;
    coordinates.push(...(coordinates.length ? points.slice(1) : points));
  }
  return coordinates;
}

function convertGeometry(geometry, arcs, transform) {
  if (!geometry || typeof geometry !== 'object') return null;

  if (geometry.type === 'Feature') {
    return geometry.geometry ? [geometry] : [];
  }

  if (geometry.type === 'GeometryCollection') {
    return (geometry.geometries ?? []).flatMap(
      (child) => convertGeometry(child, arcs, transform) ?? [],
    );
  }

  let converted;
  switch (geometry.type) {
    case 'Point':
      converted = {
        type: 'Point',
        coordinates: transformedPoint(geometry.coordinates, transform),
      };
      break;
    case 'MultiPoint':
      converted = {
        type: 'MultiPoint',
        coordinates: (geometry.coordinates ?? [])
          .map((point) => transformedPoint(point, transform))
          .filter(Boolean),
      };
      break;
    case 'LineString':
      converted = { type: geometry.type, coordinates: joinArcs(geometry.arcs, arcs) };
      break;
    case 'MultiLineString':
    case 'Polygon':
      converted = {
        type: geometry.type,
        coordinates: (geometry.arcs ?? []).map((ring) => joinArcs(ring, arcs)),
      };
      break;
    case 'MultiPolygon':
      converted = {
        type: geometry.type,
        coordinates: (geometry.arcs ?? []).map((polygon) =>
          polygon.map((ring) => joinArcs(ring, arcs)),
        ),
      };
      break;
    default:
      return null;
  }

  if (converted.coordinates == null) return [];
  return [
    {
      type: 'Feature',
      id: geometry.id,
      properties: geometry.properties ?? {},
      geometry: converted,
    },
  ];
}

export function decodeTopoJsonToFeatures(topology) {
  const objects = Object.values(topology.objects ?? {});
  const arcs = decodeArcs(topology);
  return objects.flatMap((object) => {
    if (object.type !== 'GeometryCollection') {
      return convertGeometry(object, arcs, topology.transform) ?? [];
    }
    return (object.geometries ?? []).flatMap(
      (geometry) => convertGeometry(geometry, arcs, topology.transform) ?? [],
    );
  });
}
