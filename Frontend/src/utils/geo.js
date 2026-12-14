export function toLeaflet(point) {
  const [lng, lat] = point.coordinates;

  return [lat, lng];
}

export function toGeoJSON(lat, lng) {
  return { type: "Point", coordinates: [lng, lat] };
}
