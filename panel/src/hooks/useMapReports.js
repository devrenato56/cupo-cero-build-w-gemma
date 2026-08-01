import { useState, useEffect, useMemo } from 'react';
import { reportsService } from '../services/reportsService';
import { useMunicipality } from '../context/MunicipalityContext';
import { useFilters } from '../context/FiltersContext';
import { puntoEnPoligono } from '../utils/mapUtils';

export function useMapReports() {
  const { selectedDistrict, currentPolygon } = useMunicipality();
  const { modalityFilter, amountFilter, businessFilter } = useFilters();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError(null);

    reportsService.getDashboardData(selectedDistrict)
      .then((res) => {
        if (isMounted) {
          setData(res);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err.message || 'Error al cargar los reportes');
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [selectedDistrict]);

  // Filtrar los puntos respetando modalidad, monto y límites estrictos del distrito
  const filteredPoints = useMemo(() => {
    if (!data || !data.mapa || !data.mapa.puntosDetallados) return [];

    return data.mapa.puntosDetallados.filter((p) => {
      // 1. Filtrado espacial dentro del polígono distrital
      if (!puntoEnPoligono(p.lat, p.lng, currentPolygon)) return false;

      // 2. Filtro de modalidad
      if (modalityFilter !== 'todas' && p.modalidad !== modalityFilter) return false;

      // 3. Filtro de monto
      if (amountFilter !== 'todos' && p.rango !== amountFilter) return false;

      // 4. Filtro de tipo de negocio
      if (businessFilter !== 'todos' && p.negocio !== businessFilter) return false;

      return true;
    });
  }, [data, currentPolygon, modalityFilter, amountFilter, businessFilter]);

  return {
    loading,
    error,
    metrics: data?.metricas,
    patterns: data?.patrones || [],
    alerts: data?.alertas || [],
    points: filteredPoints,
    rawSectors: data?.mapa?.celdas || []
  };
}
