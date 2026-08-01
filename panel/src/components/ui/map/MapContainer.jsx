import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import Supercluster from 'supercluster';
import {
  MUNDO_RECT,
  obtenerRadioHeatmap,
  puntoEnPoligono,
  MAP_ZOOM_CONSTANTS,
  formatClusterCount,
  getClusterSizePx
} from '../../../utils/mapUtils';
import { MODALIDADES, RANGOS } from '../../../utils/constants';

const TILE_LAYERS = {
  voyager: {
    url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
    attribution: '&copy; OpenStreetMap &copy; CARTO',
    subdomains: 'abcd',
    maxZoom: 19
  },
  dark: {
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; OpenStreetMap &copy; CARTO',
    subdomains: 'abcd',
    maxZoom: 19
  },
  osm: {
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
    subdomains: 'abc',
    maxZoom: 19
  }
};

export function MapContainer({
  center = [-11.9769, -77.0058],
  zoom = 13,
  polygon = null,
  points = [],
  districtName = 'San Juan de Lurigancho',
  theme = 'voyager',
  displayMode = 'auto',
  onSelectEntity,
  children
}) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const tileLayerRef = useRef(null);
  const maskLayerRef = useRef(null);
  const boundaryLayerRef = useRef(null);
  const heatLayerRef = useRef(null);
  const markersLayerRef = useRef(null);
  const superclusterRef = useRef(null);

  const [currentZoom, setCurrentZoom] = useState(zoom);

  // 1. Inicialización básica del mapa Leaflet
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    const map = L.map(mapRef.current, {
      center,
      zoom,
      zoomControl: false,
      attributionControl: false
    });

    // Panes para ordenamiento de capas
    map.createPane('paneMascara');
    map.getPane('paneMascara').style.zIndex = 350;
    map.getPane('paneMascara').style.pointerEvents = 'none';

    map.createPane('paneLimites');
    map.getPane('paneLimites').style.zIndex = 400;
    map.getPane('paneLimites').style.pointerEvents = 'none';

    map.createPane('paneHeat');
    map.getPane('paneHeat').style.zIndex = 420;

    map.createPane('panePuntos');
    map.getPane('panePuntos').style.zIndex = 460;

    maskLayerRef.current = L.layerGroup().addTo(map);
    boundaryLayerRef.current = L.layerGroup().addTo(map);
    markersLayerRef.current = L.layerGroup().addTo(map);

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // 2. Manejar cambio de Tema / Capa Tile Layer
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    const cfg = TILE_LAYERS[theme] || TILE_LAYERS.voyager;
    tileLayerRef.current = L.tileLayer(cfg.url, {
      attribution: cfg.attribution,
      subdomains: cfg.subdomains,
      maxZoom: cfg.maxZoom
    }).addTo(map);
  }, [theme]);

  // 3. Manejar polígono de jurisdicción, máscara sombreada y fitBounds
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !polygon) return;

    maskLayerRef.current.clearLayers();
    boundaryLayerRef.current.clearLayers();

    // Máscara atenuada exterior al distrito
    const mask = L.polygon([MUNDO_RECT, polygon], {
      color: 'transparent',
      fillColor: theme === 'dark' ? '#030712' : '#0f172a',
      fillOpacity: theme === 'dark' ? 0.75 : 0.5,
      pane: 'paneMascara',
      interactive: false
    });
    mask.addTo(maskLayerRef.current);

    // Borde azul institucional de la jurisdicción
    const boundary = L.polygon(polygon, {
      color: theme === 'dark' ? '#38bdf8' : '#123B7A',
      weight: 2.5,
      dashArray: '5, 5',
      fill: false,
      pane: 'paneLimites',
      interactive: false
    });
    boundary.addTo(boundaryLayerRef.current);

    map.fitBounds(boundary.getBounds(), {
      padding: [30, 30],
      maxZoom: 15,
      animate: true
    });
  }, [polygon, districtName, theme]);

  // 4. Inicializar / Actualizar Supercluster con los puntos válidos
  useEffect(() => {
    const validPoints = polygon ? points.filter(p => puntoEnPoligono(p.lat, p.lng, polygon)) : points;
    
    const sc = new Supercluster({
      radius: 50,
      maxZoom: 16,
      minPoints: 2
    });

    const geojsonFeatures = validPoints.map((p, idx) => ({
      type: 'Feature',
      properties: { ...p, originalIndex: idx },
      geometry: {
        type: 'Point',
        coordinates: [p.lng, p.lat]
      }
    }));

    sc.load(geojsonFeatures);
    superclusterRef.current = sc;
  }, [points, polygon]);

  // 5. Renderizado Progresivo por Nivel de Zoom (Heatmap -> Clusters -> Puntos)
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const renderLayers = () => {
      const currentZ = map.getZoom();
      setCurrentZoom(currentZ);

      // Limpiar capas previas
      if (heatLayerRef.current) {
        map.removeLayer(heatLayerRef.current);
        heatLayerRef.current = null;
      }
      markersLayerRef.current.clearLayers();

      const validPoints = polygon ? points.filter(p => puntoEnPoligono(p.lat, p.lng, polygon)) : points;
      if (!validPoints.length) return;

      // Determinar qué capas mostrar según displayMode y Zoom
      let showHeatmap = false;
      let showClusters = false;
      let showPoints = false;
      let heatOpacity = 0.7;

      if (displayMode === 'heatmap') {
        showHeatmap = true;
      } else if (displayMode === 'clusters') {
        showClusters = true;
      } else if (displayMode === 'points') {
        showPoints = true;
      } else {
        // MODO AUTOMÁTICO (Progresivo por Zoom)
        if (currentZ <= MAP_ZOOM_CONSTANTS.HEATMAP_MAX_ZOOM) {
          showHeatmap = true;
          // Transición suave de opacidad al acercarse
          if (currentZ > MAP_ZOOM_CONSTANTS.CLUSTER_MIN_ZOOM) {
            heatOpacity = 0.45;
          }
        }
        if (currentZ >= MAP_ZOOM_CONSTANTS.CLUSTER_MIN_ZOOM && currentZ <= MAP_ZOOM_CONSTANTS.CLUSTER_MAX_ZOOM) {
          showClusters = true;
        }
        if (currentZ >= MAP_ZOOM_CONSTANTS.POINTS_MIN_ZOOM) {
          showPoints = true;
        }
      }

      // A. CAPA DE CALOR (Nivel 1 & Modo Heatmap)
      if (showHeatmap && typeof L.heatLayer === 'function') {
        const heatData = validPoints.map(p => [p.lat, p.lng, p.intensidad || 0.7]);
        heatLayerRef.current = L.heatLayer(heatData, {
          radius: obtenerRadioHeatmap(currentZ),
          blur: 18,
          maxZoom: 16,
          max: 1.0,
          minOpacity: 0.2,
          gradient: {
            0.15: '#fef08a', // Amarillo muy suave (Baja)
            0.45: '#f97316', // Naranja (Media)
            0.75: '#dc2626', // Rojo (Alta)
            1.00: '#7f1d1d'  // Rojo oscuro (Crítica)
          },
          pane: 'paneHeat'
        }).addTo(map);
      }

      // Obtener Bounds del mapa para renderizado eficiente
      const bounds = map.getBounds();
      const bbox = [bounds.getWest(), bounds.getSouth(), bounds.getEast(), bounds.getNorth()];
      const zoomInt = Math.floor(currentZ);

      // B. CAPA DE CLÚSTERES (Nivel 2 & Modo Clústeres)
      if (showClusters && superclusterRef.current) {
        const clusters = superclusterRef.current.getClusters(bbox, zoomInt);

        clusters.forEach((c) => {
          const [lng, lat] = c.geometry.coordinates;
          const isCluster = c.properties.cluster;

          if (isCluster) {
            const count = c.properties.point_count;
            const formattedCount = formatClusterCount(count);
            const sizePx = getClusterSizePx(count);

            let sizeClass = 'cupocero-cluster-sm';
            if (count >= 200) sizeClass = 'cupocero-cluster-xl';
            else if (count >= 50) sizeClass = 'cupocero-cluster-lg';
            else if (count >= 10) sizeClass = 'cupocero-cluster-md';

            const customIcon = L.divIcon({
              html: `<div class="cupocero-cluster-marker ${sizeClass}" style="width: ${sizePx}px; height: ${sizePx}px;">${formattedCount}</div>`,
              className: 'custom-cluster-pin',
              iconSize: [sizePx, sizePx],
              iconAnchor: [sizePx / 2, sizePx / 2]
            });

            const marker = L.marker([lat, lng], {
              icon: customIcon,
              pane: 'panePuntos'
            });

            // Clic en Clúster: Acercar y centrar suavemente
            marker.on('click', () => {
              const expansionZoom = Math.min(
                superclusterRef.current.getClusterExpansionZoom(c.properties.cluster_id),
                17
              );
              map.flyTo([lat, lng], expansionZoom, { animate: true, duration: 0.6 });

              onSelectEntity?.({
                type: 'cluster',
                count,
                lat,
                lng,
                district: districtName
              });
            });

            marker.addTo(markersLayerRef.current);
          } else if (!showPoints) {
            // Puntos sueltos en vista de clústeres
            const p = c.properties;
            const customIcon = L.divIcon({
              html: `<div class="cupocero-incident-point"></div>`,
              className: 'custom-single-point-pin',
              iconSize: [10, 10],
              iconAnchor: [5, 5]
            });

            const marker = L.marker([lat, lng], {
              icon: customIcon,
              pane: 'panePuntos'
            });

            marker.bindTooltip(`
              <div style="font-family: Inter, sans-serif; font-weight: 700; font-size: 11px; color: #0B1E52;">
                DEN-${String(p.id || '00892').padStart(5, '0')} · ${MODALIDADES[p.modalidad] || 'Extorsión'}
              </div>
            `, { direction: 'top', offset: [0, -6] });

            marker.on('click', () => {
              onSelectEntity?.({
                type: 'point',
                data: p,
                district: districtName
              });
            });

            marker.addTo(markersLayerRef.current);
          }
        });
      }

      // C. CAPA DE PUNTOS INDIVIDUALES DISCRETOS (Nivel 3 & Modo Puntos)
      if (showPoints) {
        const visiblePoints = validPoints.filter(p => bounds.contains([p.lat, p.lng]));

        visiblePoints.forEach((p, idx) => {
          const customIcon = L.divIcon({
            html: `<div class="cupocero-incident-point"></div>`,
            className: 'custom-single-point-pin',
            iconSize: [10, 10],
            iconAnchor: [5, 5]
          });

          const marker = L.marker([p.lat, p.lng], {
            icon: customIcon,
            pane: 'panePuntos'
          });

          // Tooltip en Hover
          marker.bindTooltip(`
            <div style="font-family: Inter, sans-serif; font-weight: 800; font-size: 11px; color: #0B1E52;">
              DEN-${String(p.id || idx + 1).padStart(5, '0')} · ${MODALIDADES[p.modalidad] || 'Extorsión'}
            </div>
          `, { direction: 'top', offset: [0, -6] });

          // Popup en Click
          marker.bindPopup(`
            <div style="font-family: Inter, sans-serif; padding: 6px; min-width: 220px;">
              <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; border-b: 1px solid #e2e8f0; padding-bottom: 6px;">
                <span style="font-weight: 800; font-size: 13px; color: #0B1E52;">DEN-${String(p.id || idx + 1).padStart(5, '0')}</span>
                <span style="background-color: #EDF4FC; color: #123B7A; font-size: 10px; font-weight: 800; padding: 2px 8px; border-radius: 9999px;">
                  En seguimiento
                </span>
              </div>
              <div style="font-size: 12px; color: #334155; line-height: 1.6;">
                <div><strong>Jurisdicción:</strong> ${districtName}</div>
                <div><strong>Modalidad:</strong> ${MODALIDADES[p.modalidad] || 'Extorsión telefónica'}</div>
                <div><strong>Monto exigido:</strong> ${RANGOS[p.rango] || 'S/ 500 - S/ 1,500'}</div>
                <div style="margin-top: 8px; padding-top: 6px; border-top: 1px solid #f1f5f9; font-size: 10px; color: #64748b; font-weight: 700;">
                  🔒 Ubicación anonimizada (k-anonimato ≥ 3)
                </div>
              </div>
            </div>
          `, { className: 'mapcn-styled-popup' });

          marker.on('click', () => {
            onSelectEntity?.({
              type: 'point',
              data: p,
              district: districtName
            });
          });

          marker.addTo(markersLayerRef.current);
        });
      }
    };

    renderLayers();

    const handleMapMove = () => {
      renderLayers();
    };

    map.on('moveend', handleMapMove);
    map.on('zoomend', handleMapMove);

    return () => {
      map.off('moveend', handleMapMove);
      map.off('zoomend', handleMapMove);
    };
  }, [points, polygon, districtName, theme, displayMode]);

  // Exponer métodos de control de zoom
  const handleZoomIn = () => mapInstanceRef.current?.zoomIn();
  const handleZoomOut = () => mapInstanceRef.current?.zoomOut();
  const handleResetView = () => {
    const map = mapInstanceRef.current;
    if (map && polygon) {
      const boundary = L.polygon(polygon);
      map.fitBounds(boundary.getBounds(), { padding: [30, 30], maxZoom: 15, animate: true });
    }
  };

  return (
    <div className="relative w-full h-full overflow-hidden">
      <div ref={mapRef} className="w-full h-full bg-slate-100" />
      {typeof children === 'function'
        ? children({ handleZoomIn, handleZoomOut, handleResetView, currentZoom })
        : children}
    </div>
  );
}
