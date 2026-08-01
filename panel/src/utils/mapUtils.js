import { CENTROIDES, POLIGONOS } from './constants';

export const MUNDO_RECT = [
  [90, -180],
  [90, 180],
  [-90, 180],
  [-90, -180]
];

export function obtenerPoligonoDistrito(distrito) {
  if (POLIGONOS[distrito]) return POLIGONOS[distrito];

  const c = CENTROIDES[distrito] || [-12.0464, -77.0428];
  const lat = c[0];
  const lng = c[1];
  const rLat = 0.024;
  const rLng = 0.028;

  const pts = [];
  const numVertices = 10;
  for (let i = 0; i < numVertices; i++) {
    const angle = (i / numVertices) * 2 * Math.PI;
    const factor = 0.85 + 0.3 * Math.abs(Math.sin(angle * 3.5 + distrito.length));
    pts.push([
      lat + rLat * Math.sin(angle) * factor,
      lng + rLng * Math.cos(angle) * factor
    ]);
  }
  return pts;
}

export function puntoEnPoligono(lat, lng, poligono) {
  let dentro = false;
  for (let i = 0, j = poligono.length - 1; i < poligono.length; j = i++) {
    const xi = poligono[i][0], yi = poligono[i][1];
    const xj = poligono[j][0], yj = poligono[j][1];
    const intersect = ((yi > lng) !== (yj > lng)) && (lat < (xj - xi) * (lng - yi) / (yj - yi) + xi);
    if (intersect) dentro = !dentro;
  }
  return dentro;
}

export function obtenerRadioHeatmap(zoom) {
  if (zoom <= 13) return 28;
  if (zoom <= 14) return 20;
  if (zoom <= 15) return 14;
  return 10;
}
