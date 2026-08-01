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
  if (zoom <= 11.5) return 36;
  if (zoom <= 13) return 26;
  if (zoom <= 14) return 18;
  return 12;
}

export const MAP_ZOOM_CONSTANTS = {
  HEATMAP_MAX_ZOOM: 13.5,
  CLUSTER_MIN_ZOOM: 11.5,
  CLUSTER_MAX_ZOOM: 15.0,
  POINTS_MIN_ZOOM: 14.5,
};

export function formatClusterCount(count) {
  if (count >= 1000) {
    return (count / 1000).toFixed(1) + 'k';
  }
  return count.toString();
}

export function getClusterSizePx(count) {
  if (count < 10) return 28;
  if (count < 50) return 34;
  if (count < 200) return 40;
  return 46;
}

