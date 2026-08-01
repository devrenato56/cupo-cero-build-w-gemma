import React from 'react';
import { Search, Filter, RefreshCw, LayoutGrid, Table, Share2 } from 'lucide-react';
import { Button } from '../common/Button';

export function ComplaintFilters({
  searchQuery,
  setSearchQuery,
  statusFilter,
  setStatusFilter,
  riskFilter,
  setRiskFilter,
  modalityFilter,
  setModalityFilter,
  unassignedOnly,
  setUnassignedOnly,
  viewMode,
  setViewMode,
  onRefresh,
  onExport,
  isRefreshing
}) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col lg:flex-row items-center justify-between gap-4">
      {/* Buscador */}
      <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 w-full lg:w-72">
        <Search className="w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="Buscar por código, zona, teléfono anonimizado..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="bg-transparent text-xs font-medium text-slate-800 outline-none w-full placeholder-slate-400"
        />
      </div>

      {/* Selectores */}
      <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
        <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-transparent text-xs font-semibold text-slate-700 outline-none cursor-pointer"
          >
            <option value="todos">Estado: Todos</option>
            <option value="Recibida">Recibida</option>
            <option value="Pendiente de validación">Pendiente de validación</option>
            <option value="Validada">Validada</option>
            <option value="En investigación">En análisis / investigación</option>
            <option value="Asignada">Asignada</option>
            <option value="Derivado PNP">Derivada PNP</option>
            <option value="En seguimiento">En seguimiento</option>
            <option value="Resuelto">Atendida / Cerrada</option>
            <option value="Duplicada">Duplicada</option>
          </select>
        </div>

        <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5">
          <select
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value)}
            className="bg-transparent text-xs font-semibold text-slate-700 outline-none cursor-pointer"
          >
            <option value="todos">Riesgo: Todos</option>
            <option value="critico">Crítico</option>
            <option value="alto">Alto</option>
            <option value="medio">Medio</option>
            <option value="bajo">Bajo</option>
          </select>
        </div>

        <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5">
          <select
            value={modalityFilter}
            onChange={(e) => setModalityFilter(e.target.value)}
            className="bg-transparent text-xs font-semibold text-slate-700 outline-none cursor-pointer"
          >
            <option value="todas">Modalidad: Todas</option>
            <option value="extorsion">Extorsión</option>
            <option value="amenaza">Amenaza</option>
            <option value="estafa">Estafa</option>
          </select>
        </div>

        {/* Toggle Sin Asignar */}
        <label className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 cursor-pointer text-xs font-semibold text-slate-700">
          <input
            type="checkbox"
            checked={unassignedOnly}
            onChange={(e) => setUnassignedOnly(e.target.checked)}
            className="rounded border-slate-300 text-indigo-600 focus:ring-0 cursor-pointer"
          />
          <span>Sin asignar</span>
        </label>

        {/* Alternador de Vistas */}
        <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
          <button
            onClick={() => setViewMode('table')}
            className={`p-1.5 rounded-lg transition-all cursor-pointer ${viewMode === 'table' ? 'bg-white shadow-sm text-[#0a113a]' : 'text-slate-400 hover:text-slate-600'}`}
            title="Vista en Tabla"
          >
            <Table className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewMode('cards')}
            className={`p-1.5 rounded-lg transition-all cursor-pointer ${viewMode === 'cards' ? 'bg-white shadow-sm text-[#0a113a]' : 'text-slate-400 hover:text-slate-600'}`}
            title="Vista en Tarjetas"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
        </div>

        {/* Acciones */}
        <Button variant="outline" size="sm" onClick={onExport}>
          <Share2 className="w-3.5 h-3.5 mr-1" />
          Exportar
        </Button>
        <button
          onClick={onRefresh}
          className="flex items-center gap-1.5 bg-[#0a113a] hover:bg-[#1e2e92] text-white text-xs font-bold px-3.5 py-2 rounded-xl shadow-sm transition-all cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
          <span>Actualizar</span>
        </button>
      </div>
    </div>
  );
}
