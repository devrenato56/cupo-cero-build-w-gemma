import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMapReports } from '../hooks/useMapReports';
import { useMunicipality } from '../context/MunicipalityContext';
import { PatternSummaryCards } from '../components/patterns/PatternSummaryCards';
import { PatternFilters } from '../components/patterns/PatternFilters';
import { PatternCard } from '../components/patterns/PatternCard';
import { PatternDetailModal } from '../components/patterns/PatternDetailModal';
import { PatternInformeModal } from '../components/patterns/PatternInformeModal';
import { RelationshipGraph } from '../components/patterns/RelationshipGraph';
import { EmptyState } from '../components/common/EmptyState';
import { LoadingState } from '../components/common/LoadingState';
import { patternsService } from '../services/patternsService';
import { Activity, Phone, CreditCard, ChevronRight, MapPin, Bell, FileSpreadsheet } from 'lucide-react';
import { MODALIDADES } from '../utils/constants';

export function PatternsPage() {
  const navigate = useNavigate();
  const { selectedDistrict } = useMunicipality();
  const { patterns: initialPatterns, loading } = useMapReports();

  const [patternsState, setPatternsState] = useState([]);

  React.useEffect(() => {
    if (initialPatterns) {
      setPatternsState(initialPatterns);
    }
  }, [initialPatterns]);

  // Filtros y Vistas
  const [searchQuery, setSearchQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState('todos');
  const [statusFilter, setStatusFilter] = useState('todos');
  const [typeFilter, setTypeFilter] = useState('todos');
  const [viewMode, setViewMode] = useState('table');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Modales
  const [detailPattern, setDetailPattern] = useState(null);
  const [reportPattern, setReportPattern] = useState(null);

  // Manejar actualización de estado del patrón
  const handleStatusChange = (patternId, newStatus) => {
    setPatternsState((prev) =>
      prev.map((p) => (p.id === patternId ? { ...p, estado: newStatus } : p))
    );
  };

  // Manejar adición de nota interna
  const handleAddNote = (patternId, noteText) => {
    setPatternsState((prev) =>
      prev.map((p) =>
        p.id === patternId ? { ...p, notas: [...(p.notas || []), noteText] } : p
      )
    );
  };

  // Manejar conversión de patrón a alerta
  const handleCreateAlert = (pattern) => {
    const newAlert = patternsService.convertPatternToAlert(pattern);
    alert(`¡Alerta "${newAlert.id}" creada exitosamente desde el Patrón ${pattern.id}! Se ha añadido al apartado de Alertas.`);
  };

  // Ir al mapa siguiendo las coordenadas del patrón
  const handleGoToMap = (pattern) => {
    navigate('/mapa', { state: { sector: pattern.sectores ? pattern.sectores[0] : selectedDistrict } });
  };

  // Refresco simulado
  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 800);
  };

  // Exportar análisis simulado
  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(patternsState, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `Analisis_Patrones_${selectedDistrict.replace(/\s+/g, '_')}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Filtrado de patrones
  const filteredPatterns = useMemo(() => {
    return patternsState.filter((p) => {
      // 1. Buscador
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = (p.titulo || '').toLowerCase().includes(q);
        const matchId = (p.id || '').toLowerCase().includes(q);
        const matchDesc = (p.descripcionResumida || '').toLowerCase().includes(q);
        const matchAlias = (p.coincidencias?.alias?.join(' ') || '').toLowerCase().includes(q);
        const matchPhone = (p.coincidencias?.telefonos?.join(' ') || '').toLowerCase().includes(q);
        if (!matchTitle && !matchId && !matchDesc && !matchAlias && !matchPhone) return false;
      }

      // 2. Riesgo
      if (riskFilter !== 'todos' && p.riesgo !== riskFilter) return false;

      // 3. Estado
      if (statusFilter !== 'todos' && p.estado !== statusFilter) return false;

      // 4. Tipo de patrón
      if (typeFilter !== 'todos' && p.tipo !== typeFilter) return false;

      return true;
    });
  }, [patternsState, searchQuery, riskFilter, statusFilter, typeFilter]);

  if (loading && patternsState.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingState message={`Cargando módulo de Patrones y Recurrencias para ${selectedDistrict}...`} />
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto flex flex-col gap-6">
      {/* 1. Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2.5 text-[#0a113a] font-extrabold text-xl">
            <Activity className="w-6 h-6 text-indigo-600" />
            <h2>Patrones y recurrencias — {selectedDistrict}</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Análisis de coincidencias, relaciones y comportamientos repetidos entre denuncias de extorsión.
          </p>
        </div>
      </div>

      {/* 2. Tarjetas de Resumen (5 Indicadores Compactos) */}
      <PatternSummaryCards patterns={patternsState} />

      {/* 3. Filtros y Control de Vista */}
      <PatternFilters
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        riskFilter={riskFilter}
        setRiskFilter={setRiskFilter}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        typeFilter={typeFilter}
        setTypeFilter={setTypeFilter}
        viewMode={viewMode}
        setViewMode={setViewMode}
        onRefresh={handleRefresh}
        onExport={handleExport}
        isRefreshing={isRefreshing}
      />

      {/* 4. Contenido según Vista (Tabla, Tarjetas o Grafo de Red) */}
      {filteredPatterns.length === 0 ? (
        <EmptyState
          title="Sin patrones para los filtros seleccionados"
          description={`No se encontraron patrones de coincidencia registrados con los criterios especificados en la Municipalidad de ${selectedDistrict}.`}
        />
      ) : viewMode === 'graph' ? (
        <RelationshipGraph
          patterns={filteredPatterns}
          onSelectPattern={(p) => setDetailPattern(p)}
        />
      ) : viewMode === 'cards' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPatterns.map((pattern) => (
            <PatternCard
              key={pattern.id}
              pattern={pattern}
              onSelect={(p) => setDetailPattern(p)}
              onGoToMap={handleGoToMap}
              onCreateAlert={handleCreateAlert}
              onGenerateReport={(p) => setReportPattern(p)}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 border-b border-slate-200 font-bold text-slate-700">
              <tr>
                <th className="p-4">ID / Patrón</th>
                <th className="p-4">Tipo Coincidencia</th>
                <th className="p-4">Riesgo</th>
                <th className="p-4">Confianza</th>
                <th className="p-4">Denuncias</th>
                <th className="p-4">Coincidencias Identificadas</th>
                <th className="p-4">Estado</th>
                <th className="p-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPatterns.map((pattern) => (
                <tr key={pattern.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4 font-bold text-[#0a113a]">
                    <div>{pattern.titulo}</div>
                    <span className="text-[10px] font-mono text-slate-400">{pattern.id}</span>
                  </td>
                  <td className="p-4">
                    <span className="bg-indigo-50 text-indigo-700 font-semibold px-2 py-0.5 rounded text-[11px]">
                      {pattern.tipoLabel || pattern.tipo}
                    </span>
                  </td>
                  <td className="p-4 uppercase font-bold text-[10px]">
                    <span className={`px-2 py-0.5 rounded ${pattern.riesgo === 'critico' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-800'}`}>
                      {pattern.riesgo}
                    </span>
                  </td>
                  <td className="p-4 font-bold text-emerald-600">
                    {typeof pattern.confianza === 'number' ? `${pattern.confianza}%` : '—'}
                  </td>
                  <td className="p-4 font-extrabold text-[#0a113a]">{pattern.denunciasVinculadas} casos</td>
                  <td className="p-4 font-mono font-medium text-slate-700">
                    {pattern.coincidencias?.telefonos?.[0] || pattern.coincidencias?.cuentas?.[0] || 'Variadas'}
                  </td>
                  <td className="p-4 uppercase font-bold text-[10px]">{pattern.estado}</td>
                  <td className="p-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => setDetailPattern(pattern)}
                        className="text-xs font-bold text-indigo-600 hover:underline"
                      >
                        Ver Detalle
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Detalle Analítico del Patrón */}
      {detailPattern && (
        <PatternDetailModal
          pattern={detailPattern}
          onClose={() => setDetailPattern(null)}
          onGoToMap={handleGoToMap}
          onCreateAlert={handleCreateAlert}
          onAddNote={handleAddNote}
          onStatusChange={handleStatusChange}
        />
      )}

      {/* Modal Informe Técnico */}
      {reportPattern && (
        <PatternInformeModal
          pattern={reportPattern}
          district={selectedDistrict}
          onClose={() => setReportPattern(null)}
        />
      )}
    </div>
  );
}
