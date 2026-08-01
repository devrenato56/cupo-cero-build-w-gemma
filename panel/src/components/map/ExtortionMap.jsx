import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { useMunicipality } from '../../context/MunicipalityContext';
import { useFilters } from '../../context/FiltersContext';
import { MUNDO_RECT, obtenerRadioHeatmap, puntoEnPoligono } from '../../utils/mapUtils';
import { MODALIDADES, RANGOS } from '../../utils/constants';

export function ExtortionMap({ points = [] }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const maskLayerRef = useRef(null);
  const boundaryLayerRef = useRef(null);
  const heatLayerRef = useRef(null);
  const markersLayerRef = useRef(null);

  const { selectedDistrict, currentCentroid, currentPolygon } = useMunicipality();
  const { modalityFilter, setModalityFilter, amountFilter, setAmountFilter, businessFilter, setBusinessFilter } = useFilters();

  // 1. Inicializar mapa Leaflet una sola vez
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    const map = L.map(mapRef.current, {
      center: currentCentroid,
      zoom: 13,
      zoomControl: false
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap &copy; CARTO',
      subdomains: 'abcd',
      maxZoom: 19
    }).addTo(map);

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    // Panes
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

  // 2. Manejar cambio de distrito, máscara, borde y fitBounds
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !currentPolygon) return;

    // Limpiar capas
    maskLayerRef.current.clearLayers();
    boundaryLayerRef.current.clearLayers();

    // 1. Máscara sombreada 65% opacidad
    const mask = L.polygon([MUNDO_RECT, currentPolygon], {
      color: 'transparent',
      fillColor: '#0f172a',
      fillOpacity: 0.65,
      pane: 'paneMascara',
      interactive: false
    });
    mask.addTo(maskLayerRef.current);

    // 2. Límite distrital
    const boundary = L.polygon(currentPolygon, {
      color: '#0f1c66',
      weight: 2.5,
      dashArray: '6, 6',
      fill: false,
      pane: 'paneLimites',
      interactive: false
    });
    boundary.addTo(boundaryLayerRef.current);

    // 3. Centrar mapa en distrito con fitBounds
    map.fitBounds(boundary.getBounds(), {
      padding: [40, 40],
      maxZoom: 15,
      animate: true
    });
  }, [selectedDistrict, currentPolygon]);

  // 3. Renderizar Heatmap y Marcadores por Nivel de Zoom
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Limpiar heatmap anterior
    if (heatLayerRef.current) {
      map.removeLayer(heatLayerRef.current);
      heatLayerRef.current = null;
    }
    markersLayerRef.current.clearLayers();

    // Filtrar estrictamente dentro del distrito
    const validPoints = points.filter(p => puntoEnPoligono(p.lat, p.lng, currentPolygon));
    if (!validPoints.length) return;

    const zoom = map.getZoom();

    // A. Capa de calor gaussiano (L.heatLayer de window.L)
    const heatData = validPoints.map(p => [p.lat, p.lng, p.intensidad || 0.7]);
    if (typeof L.heatLayer === 'function') {
      heatLayerRef.current = L.heatLayer(heatData, {
        radius: obtenerRadioHeatmap(zoom),
        blur: 16,
        maxZoom: 17,
        max: 1.0,
        minOpacity: 0.25,
        gradient: {
          0.2: 'rgba(254, 226, 226, 0.4)',
          0.4: 'rgba(248, 113, 113, 0.65)',
          0.7: 'rgba(239, 68, 68, 0.85)',
          1.0: 'rgba(185, 28, 28, 0.95)'
        },
        pane: 'paneHeat'
      }).addTo(map);
    }

    // B. Puntos individuales discretos para zoom cercano
    const opacityVal = zoom >= 16 ? 0.95 : (zoom >= 14 ? 0.6 : 0);
    if (opacityVal > 0) {
      validPoints.forEach((p) => {
        const marker = L.circleMarker([p.lat, p.lng], {
          radius: zoom >= 16 ? 5 : 3.5,
          color: '#ffffff',
          weight: 1,
          fillColor: '#dc2626',
          fillOpacity: opacityVal,
          pane: 'panePuntos'
        });

        marker.bindPopup(`
          <div style="font-family: Inter, sans-serif; padding: 4px;">
            <div style="font-weight: 700; font-size: 14px; color: #0a113a; margin-bottom: 4px;">Reporte ${p.id}</div>
            <div style="font-size: 12px; color: #475569; line-height: 1.4;">
              <strong>Jurisdicción:</strong> ${selectedDistrict}<br>
              <strong>Modalidad:</strong> ${MODALIDADES[p.modalidad] || 'Extorsión'}<br>
              <strong>Rango exigido:</strong> ${RANGOS[p.rango] || 'S/ 500 - S/ 1,500'}<br>
              <span style="font-size: 11px; color: #94a3b8;">Ubicación anonimizada por sector</span>
            </div>
          </div>
        `);

        marker.addTo(markersLayerRef.current);
      });
    }

    // Evento zoomend para refrescar el radio de heatmap y puntos
    const handleZoomEnd = () => {
      const newZoom = map.getZoom();
      if (heatLayerRef.current && typeof heatLayerRef.current.setOptions === 'function') {
        heatLayerRef.current.setOptions({ radius: obtenerRadioHeatmap(newZoom) });
      }
    };

    map.on('zoomend', handleZoomEnd);
    return () => {
      map.off('zoomend', handleZoomEnd);
    };
  }, [points, selectedDistrict, currentPolygon]);

  return (
    <div className="relative w-full h-full">
      {/* MAP OVERLAY FILTERS */}
      <div className="absolute top-4 left-5 z-[500] flex gap-2.5 bg-white/95 backdrop-blur-md px-3 py-2 rounded-xl shadow-md border border-slate-200">
        <div className="flex items-center gap-1.5">
          <label className="text-xs font-bold text-slate-600">Modalidad:</label>
          <select
            value={modalityFilter}
            onChange={(e) => setModalityFilter(e.target.value)}
            className="bg-transparent text-xs font-semibold text-[#0a113a] border border-slate-200 rounded px-2 py-1 cursor-pointer focus:outline-none"
          >
            <option value="todas">Todas</option>
            <option value="extorsion">Extorsión</option>
            <option value="amenaza">Amenaza</option>
            <option value="estafa">Estafa</option>
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <label className="text-xs font-bold text-slate-600">Monto:</label>
          <select
            value={amountFilter}
            onChange={(e) => setAmountFilter(e.target.value)}
            className="bg-transparent text-xs font-semibold text-[#0a113a] border border-slate-200 rounded px-2 py-1 cursor-pointer focus:outline-none"
          >
            <option value="todos">Todos</option>
            <option value="0-500">Hasta S/ 500</option>
            <option value="500-1500">S/ 500 - S/ 1,500</option>
            <option value="1500-5000">S/ 1,500 - S/ 5,000</option>
            <option value="5000+">Más de S/ 5,000</option>
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <label className="text-xs font-bold text-slate-600">Negocio:</label>
          <select
            value={businessFilter}
            onChange={(e) => setBusinessFilter(e.target.value)}
            className="bg-transparent text-xs font-semibold text-[#0a113a] border border-slate-200 rounded px-2 py-1 cursor-pointer focus:outline-none"
          >
            <option value="todos">Todos</option>
            <option value="bodegas">Bodegas / Tiendas</option>
            <option value="transporte">Transporte Público</option>
            <option value="comercio">Comercio Ambulatorio</option>
            <option value="restaurantes">Restaurantes / Gastronomía</option>
          </select>
        </div>
      </div>

      {/* CANVAS MAP */}
      <div ref={mapRef} className="w-full h-full bg-slate-200" />

      {/* MAP DENSITY LEGEND */}
      <div className="absolute bottom-5 left-5 z-[500] bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-xl shadow-md border border-slate-200 flex items-center gap-2.5 text-xs">
        <span className="font-bold text-slate-800">Densidad:</span>
        <span className="text-[11px] text-slate-400">Baja</span>
        <div className="density-gradient-track" />
        <span className="text-[11px] text-slate-400">Alta</span>
      </div>
    </div>
  );
}
