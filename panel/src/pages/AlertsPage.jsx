import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMapReports } from '../hooks/useMapReports';
import { useMunicipality } from '../context/MunicipalityContext';
import { AlertSummaryCards } from '../components/alerts/AlertSummaryCards';
import { AlertFilters } from '../components/alerts/AlertFilters';
import { AlertCard } from '../components/alerts/AlertCard';
import { AlertDetailModal } from '../components/alerts/AlertDetailModal';
import { ComunicadoModal } from '../components/alerts/ComunicadoModal';
import { EmptyState } from '../components/common/EmptyState';
import { LoadingState } from '../components/common/LoadingState';
import { alertsService } from '../services/alertsService';
import { Bell, ShieldAlert, MapPin, CheckCircle2 } from 'lucide-react';
import { MODALIDADES } from '../utils/constants';

export function AlertsPage() {
  const navigate = useNavigate();
  const { selectedDistrict } = useMunicipality();
  const { alerts: initialAlerts, loading } = useMapReports();

  const [alertsState, setAlertsState] = useState([]);

  // Sincronizar estado local cuando carguen las alertas
  React.useEffect(() => {
    if (initialAlerts) {
      setAlertsState(initialAlerts);
    }
  }, [initialAlerts]);

  // Filtros
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('todas');
  const [statusFilter, setStatusFilter] = useState('todos');
  const [typeFilter, setTypeFilter] = useState('todos');
  const [viewMode, setViewMode] = useState('cards');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Modales
  const [detailAlert, setDetailAlert] = useState(null);
  const [pressAlert, setPressAlert] = useState(null);

  // Manejar actualización de estado de alerta
  const handleStatusChange = (alertId, newStatus) => {
    setAlertsState((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, estado: newStatus } : a))
    );
  };

  // Manejar notas internas
  const handleAddNote = (alertId, noteText) => {
    setAlertsState((prev) =>
      prev.map((a) =>
        a.id === alertId ? { ...a, notas: [...(a.notas || []), noteText] } : a
      )
    );
  };

  // Manejar refresco simulado
  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 800);
  };

  // Navegación al mapa focalizado en la ubicación de la alerta
  const handleGoToMap = (alert) => {
    navigate('/mapa', { state: { lat: alert.lat, lng: alert.lng, sector: alert.sector } });
  };

  // Filtrado combinado
  const filteredAlerts = useMemo(() => {
    return alertsState.filter((a) => {
      // 1. Buscador
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = a.titulo.toLowerCase().includes(q);
        const matchSector = a.sector.toLowerCase().includes(q);
        const matchId = a.id.toLowerCase().includes(q);
        if (!matchTitle && !matchSector && !matchId) return false;
      }

      // 2. Prioridad
      if (priorityFilter !== 'todas' && a.nivel !== priorityFilter) return false;

      // 3. Estado
      if (statusFilter !== 'todos' && a.estado !== statusFilter) return false;

      // 4. Tipo de patrón
      if (typeFilter !== 'todos' && a.tipo !== typeFilter) return false;

      return true;
    });
  }, [alertsState, searchQuery, priorityFilter, statusFilter, typeFilter]);

  if (loading && alertsState.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingState message={`Cargando centro de alertas para ${selectedDistrict}...`} />
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto flex flex-col gap-6">
      {/* 1. Header de Sección */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2.5 text-[#0a113a] font-extrabold text-xl">
            <Bell className="w-6 h-6 text-rose-600" />
            <h2>Alertas de Extorsión — {selectedDistrict}</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Detección temprana de patrones, incrementos inusuales y zonas críticas dentro del distrito.
          </p>
        </div>
      </div>

      {/* 2. Resumen Superior (4 Tarjetas Compactas) */}
      <AlertSummaryCards alerts={alertsState} />

      {/* 3. Filtros Combinados */}
      <AlertFilters
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        priorityFilter={priorityFilter}
        setPriorityFilter={setPriorityFilter}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        typeFilter={typeFilter}
        setTypeFilter={setTypeFilter}
        viewMode={viewMode}
        setViewMode={setViewMode}
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
      />

      {/* 4. Lista de Alertas (Vista Tarjetas o Vista Tabla) */}
      {filteredAlerts.length === 0 ? (
        <EmptyState
          title="Sin alertas para los filtros seleccionados"
          description={`No se encontraron alertas registradas con los criterios especificados en la Municipalidad de ${selectedDistrict}.`}
        />
      ) : viewMode === 'cards' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredAlerts.map((alert) => (
            <AlertCard
              key={alert.id}
              alert={alert}
              onSelect={(a) => setDetailAlert(a)}
              onGoToMap={handleGoToMap}
              onStatusChange={handleStatusChange}
              onGeneratePress={(a) => setPressAlert(a)}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 border-b border-slate-200 font-bold text-slate-700">
              <tr>
                <th className="p-4">Prioridad</th>
                <th className="p-4">ID / Alerta</th>
                <th className="p-4">Sector</th>
                <th className="p-4">Modalidad</th>
                <th className="p-4">Denuncias</th>
                <th className="p-4">Estado</th>
                <th className="p-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredAlerts.map((alert) => (
                <tr key={alert.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4 font-bold uppercase">
                    <span className={`text-[10px] px-2 py-0.5 rounded font-extrabold ${alert.nivel === 'critica' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-800'}`}>
                      {alert.nivel}
                    </span>
                  </td>
                  <td className="p-4 font-bold text-[#0a113a]">
                    <div>{alert.titulo}</div>
                    <span className="text-[10px] font-mono text-slate-400">{alert.id}</span>
                  </td>
                  <td className="p-4 font-medium">{alert.sector}</td>
                  <td className="p-4">{MODALIDADES[alert.modalidad] || alert.modalidad}</td>
                  <td className="p-4 font-extrabold text-slate-800">{alert.denunciasVinculadas} casos</td>
                  <td className="p-4 uppercase font-bold text-[10px]">{alert.estado}</td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => setDetailAlert(alert)}
                      className="text-xs font-bold text-indigo-600 hover:underline"
                    >
                      Ver Detalle
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Detalle */}
      {detailAlert && (
        <AlertDetailModal
          alert={detailAlert}
          onClose={() => setDetailAlert(null)}
          onGoToMap={handleGoToMap}
          onAddNote={handleAddNote}
        />
      )}

      {/* Modal Borrador de Comunicado */}
      {pressAlert && (
        <ComunicadoModal
          alert={pressAlert}
          district={selectedDistrict}
          onClose={() => setPressAlert(null)}
        />
      )}
    </div>
  );
}
