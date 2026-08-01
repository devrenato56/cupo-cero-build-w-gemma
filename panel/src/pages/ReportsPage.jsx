import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMapReports } from '../hooks/useMapReports';
import { useMunicipality } from '../context/MunicipalityContext';
import { ComplaintSummaryCards } from '../components/complaints/ComplaintSummaryCards';
import { ComplaintFilters } from '../components/complaints/ComplaintFilters';
import { ComplaintDetailModal } from '../components/complaints/ComplaintDetailModal';
import { DerivationModal } from '../components/complaints/DerivationModal';
import { AssignResponsibleModal } from '../components/complaints/AssignResponsibleModal';
import { EmptyState } from '../components/common/EmptyState';
import { DataOriginBanner } from '../components/common/DataOriginBanner';
import { OrigenChip } from '../components/common/OrigenChip';
import { LoadingState } from '../components/common/LoadingState';
import { Badge } from '../components/common/Badge';
import { FileText, MapPin, Share2, User, ChevronRight } from 'lucide-react';
import { MODALIDADES, RANGOS } from '../utils/constants';

export function ReportsPage() {
  const navigate = useNavigate();
  const { selectedDistrict } = useMunicipality();
  const { points: initialPoints, loading, connection } = useMapReports();

  const [complaintsState, setComplaintsState] = useState([]);

  React.useEffect(() => {
    if (initialPoints && initialPoints.length) {
      /*
        Los casos de demostración se completan con un expediente verosímil
        —riesgo, responsable, derivación— porque su trabajo es mostrar cómo se
        ve la bandeja llena.

        Un aporte real NO se completa con nada de eso. Llegan seis campos desde
        el teléfono y ninguno dice quién lo va a atender ni qué tan grave es.
        Un caso real que apareciera como "Riesgo crítico, asignado a la Analista
        M. Gómez, derivado con oficio OF-PNP-2026-084" sería un expediente
        inventado sobre un hecho verdadero, que es la peor de las dos mitades.

        Lo que sí es cierto de un aporte recién llegado: está recibido, sin
        asignar y sin derivar. Eso es lo que se escribe, y el analista lo llena
        desde el panel.
      */
      const enriched = initialPoints.map((p, idx) => {
        if (p.origen === 'real') {
          return {
            ...p,
            canal: 'App Cupo Cero (aporte anónimo)',
            riesgo: null,
            estado: p.estado || 'Recibida',
            responsable: null,
            derivacionEntity: null,
            derivacionCode: null,
            derivacionState: 'No derivada',
            trazabilidadNotas: []
          };
        }

        return {
          ...p,
          id: p.id.replace('EXP', 'DEN'),
          fecha: p.fecha || '2026-08-01',
          lugar: p.lugar || `${selectedDistrict} - Sector ${(idx % 5) + 1}`,
          canal: 'App Cupo Cero (Cifrado)',
          riesgo: idx % 4 === 0 ? 'critico' : (idx % 3 === 0 ? 'Alto' : (idx % 2 === 0 ? 'Medio' : 'Bajo')),
          estado: p.estado || (idx % 3 === 0 ? 'Pendiente de validación' : (idx % 3 === 1 ? 'Derivado PNP' : 'Resuelto')),
          responsable: idx % 2 === 0 ? 'Analista M. Gómez' : null,
          derivacionEntity: idx % 3 === 1 ? 'Comisaría PNP Sectorial' : null,
          derivacionCode: idx % 3 === 1 ? `OF-PNP-2026-08${idx}` : null,
          derivacionState: idx % 3 === 1 ? 'Enviada' : 'No derivada',
          trazabilidadNotas: []
        };
      });
      setComplaintsState(enriched);
    }
  }, [initialPoints, selectedDistrict]);

  // Filtros
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('todos');
  const [riskFilter, setRiskFilter] = useState('todos');
  const [modalityFilter, setModalityFilter] = useState('todas');
  const [unassignedOnly, setUnassignedOnly] = useState(false);
  const [viewMode, setViewMode] = useState('table');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Modales
  const [detailComplaint, setDetailComplaint] = useState(null);
  const [deriveComplaint, setDeriveComplaint] = useState(null);
  const [assignComplaint, setAssignComplaint] = useState(null);

  // Cambiar estado
  const handleStatusChange = (id, newStatus) => {
    setComplaintsState((prev) =>
      prev.map((c) => (c.id === id ? { ...c, estado: newStatus } : c))
    );
  };

  // Agregar nota
  const handleAddNote = (id, noteText) => {
    setComplaintsState((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              trazabilidadNotas: [
                ...(c.trazabilidadNotas || []),
                { timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), texto: noteText }
              ]
            }
          : c
      )
    );
  };

  // Guardar Derivación
  const handleSaveDerivation = (id, derivationData) => {
    setComplaintsState((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              estado: 'Derivado PNP',
              derivacionEntity: derivationData.institution,
              derivacionCode: derivationData.trackingCode,
              derivacionState: 'Enviada',
              trazabilidadNotas: [
                ...(c.trazabilidadNotas || []),
                {
                  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                  titulo: `Derivado a ${derivationData.institution}`,
                  texto: `Código Oficio: ${derivationData.trackingCode}. Motivo: ${derivationData.reason}`
                }
              ]
            }
          : c
      )
    );
    alert(`Denuncia ${id} derivada exitosamente a ${derivationData.institution}.`);
  };

  // Guardar Asignación de Responsable
  const handleSaveAssignment = (id, assignData) => {
    setComplaintsState((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              responsable: assignData.responsible,
              riesgo: assignData.priority,
              estado: c.estado === 'Pendiente de validación' ? 'Asignada' : c.estado,
              trazabilidadNotas: [
                ...(c.trazabilidadNotas || []),
                {
                  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                  titulo: `Asignado a ${assignData.responsible}`,
                  texto: `Área: ${assignData.area}. Plazo límite: ${assignData.deadline}`
                }
              ]
            }
          : c
      )
    );
    alert(`Responsables asignados para la denuncia ${id}.`);
  };

  // Ir al mapa
  const handleGoToMap = (complaint) => {
    navigate('/mapa', { state: { lat: complaint.lat, lng: complaint.lng, sector: complaint.lugar } });
  };

  // Refresco simulado
  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 800);
  };

  // Exportar historial simulado
  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(complaintsState, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `Historial_Denuncias_${selectedDistrict.replace(/\s+/g, '_')}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Filtrado de denuncias
  const filteredComplaints = useMemo(() => {
    return complaintsState.filter((c) => {
      // 1. Buscador
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchId = (c.id || '').toLowerCase().includes(q);
        const matchLugar = (c.lugar || '').toLowerCase().includes(q);
        const matchModalidad = (c.modalidad || '').toLowerCase().includes(q);
        const matchResp = (c.responsable || '').toLowerCase().includes(q);
        const matchEntity = (c.derivacionEntity || '').toLowerCase().includes(q);
        if (!matchId && !matchLugar && !matchModalidad && !matchResp && !matchEntity) return false;
      }

      // 2. Estado
      if (statusFilter !== 'todos' && c.estado !== statusFilter) return false;

      // 3. Riesgo
      if (riskFilter !== 'todos' && c.riesgo?.toLowerCase() !== riskFilter.toLowerCase()) return false;

      // 4. Modalidad
      if (modalityFilter !== 'todas' && c.modalidad !== modalityFilter) return false;

      // 5. Sin Asignar
      if (unassignedOnly && c.responsable) return false;

      return true;
    });
  }, [complaintsState, searchQuery, statusFilter, riskFilter, modalityFilter, unassignedOnly]);

  if (loading && complaintsState.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingState message={`Cargando historial de denuncias para ${selectedDistrict}...`} />
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto flex flex-col gap-6">
      {/* 1. Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2.5 text-[#0a113a] font-extrabold text-xl">
            <FileText className="w-6 h-6 text-[#0a113a]" />
            <h2>Historial de denuncias — {selectedDistrict}</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Consulta, seguimiento y trazabilidad de las denuncias de extorsión recibidas en el distrito.
          </p>
        </div>
        <DataOriginBanner connection={connection} />
      </div>

      {/* 2. Tarjetas de Resumen (7 Indicadores Compactos) */}
      <ComplaintSummaryCards complaints={complaintsState} />

      {/* 3. Buscador y Filtros Combinados */}
      <ComplaintFilters
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        riskFilter={riskFilter}
        setRiskFilter={setRiskFilter}
        modalityFilter={modalityFilter}
        setModalityFilter={setModalityFilter}
        unassignedOnly={unassignedOnly}
        setUnassignedOnly={setUnassignedOnly}
        viewMode={viewMode}
        setViewMode={setViewMode}
        onRefresh={handleRefresh}
        onExport={handleExport}
        isRefreshing={isRefreshing}
      />

      {/* 4. Tabla o Listado de Denuncias */}
      {filteredComplaints.length === 0 ? (
        <EmptyState
          title="Sin denuncias para los criterios seleccionados"
          description={`No se encontraron denuncias registradas con los filtros especificados en ${selectedDistrict}.`}
        />
      ) : viewMode === 'cards' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredComplaints.map((c) => (
            <div key={c.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between gap-3">
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-xs text-[#0a113a] flex items-center gap-2">
                    {c.id}
                    <OrigenChip origen={c.origen} />
                  </span>
                  <Badge variant={c.estado === 'Resuelto' ? 'success' : 'warning'}>{c.estado}</Badge>
                </div>
                <h3 className="font-extrabold text-sm text-slate-800">
                  {MODALIDADES[c.modalidad] || c.modalidad} — {c.lugar}
                </h3>
                {/* El rubro del negocio no viaja en el aporte anónimo. Estaba
                    escrito fijo como "Bodegas / Comercio", lo que en un caso
                    real era una afirmación sin respaldo. */}
                <p className="text-xs text-slate-500">
                  Recibido: {c.fecha} • Rubro: {c.negocio || 'no informado'}
                </p>
                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="text-slate-500">Responsable:</span>
                  <span className="font-bold text-slate-800">{c.responsable || 'Sin asignar'}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                <button
                  onClick={() => setDetailComplaint(c)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-[#0a113a] text-xs font-bold py-2 rounded-xl text-center"
                >
                  Ver Detalle
                </button>
                <button
                  onClick={() => handleGoToMap(c)}
                  className="p-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-xl"
                  title="Ver en el mapa"
                >
                  <MapPin className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 border-b border-slate-200 font-bold text-slate-700">
              <tr>
                <th className="p-4">Código</th>
                <th className="p-4">Fecha Recepción</th>
                <th className="p-4">Modalidad</th>
                <th className="p-4">Sector / Zona</th>
                <th className="p-4">Riesgo</th>
                <th className="p-4">Estado</th>
                <th className="p-4">Responsable</th>
                <th className="p-4">Derivación</th>
                <th className="p-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredComplaints.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4 font-mono font-bold text-[#0a113a]">
                    <div className="flex items-center gap-2">
                      {c.id}
                      <OrigenChip origen={c.origen} />
                    </div>
                  </td>
                  <td className="p-4 font-medium">{c.fecha}</td>
                  <td className="p-4">{MODALIDADES[c.modalidad] || c.modalidad}</td>
                  <td className="p-4 font-semibold text-slate-800">{c.lugar}</td>
                  <td className="p-4 uppercase font-bold text-[10px]">
                    {/* Un aporte anónimo no trae riesgo: son seis campos y
                        ninguno lo evalúa. Lo evalúa el analista, y hasta que lo
                        haga la celda lo dice en vez de rellenarse sola. */}
                    {c.riesgo ? (
                      <span className={`px-2 py-0.5 rounded ${c.riesgo?.toLowerCase() === 'critico' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-800'}`}>
                        {c.riesgo}
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-500 normal-case font-semibold">
                        Sin evaluar
                      </span>
                    )}
                  </td>
                  <td className="p-4">
                    <Badge variant={c.estado === 'Resuelto' ? 'success' : 'warning'}>{c.estado}</Badge>
                  </td>
                  <td className="p-4 font-medium text-slate-700">{c.responsable || 'Sin asignar'}</td>
                  <td className="p-4 text-slate-500">{c.derivacionEntity || 'No derivada'}</td>
                  <td className="p-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => setDetailComplaint(c)}
                        className="text-xs font-bold text-indigo-600 hover:underline cursor-pointer"
                      >
                        Trazabilidad
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Detalle y Trazabilidad */}
      {detailComplaint && (
        <ComplaintDetailModal
          complaint={detailComplaint}
          onClose={() => setDetailComplaint(null)}
          onGoToMap={handleGoToMap}
          onOpenDerive={(c) => setDeriveComplaint(c)}
          onOpenAssign={(c) => setAssignComplaint(c)}
          onAddNote={handleAddNote}
          onStatusChange={handleStatusChange}
        />
      )}

      {/* Modal Registrar Derivación */}
      {deriveComplaint && (
        <DerivationModal
          complaint={deriveComplaint}
          onClose={() => setDeriveComplaint(null)}
          onSave={handleSaveDerivation}
        />
      )}

      {/* Modal Asignar Responsable */}
      {assignComplaint && (
        <AssignResponsibleModal
          complaint={assignComplaint}
          onClose={() => setAssignComplaint(null)}
          onSave={handleSaveAssignment}
        />
      )}
    </div>
  );
}
