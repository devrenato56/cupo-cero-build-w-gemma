import React from 'react';
import { Search, Filter, RefreshCw, LayoutGrid, Table } from 'lucide-react';

export function AlertFilters({
  searchQuery,
  setSearchQuery,
  priorityFilter,
  setPriorityFilter,
  statusFilter,
  setStatusFilter,
  typeFilter,
  setTypeFilter,
  viewMode,
  setViewMode,
  onRefresh,
  isRefreshing
}) {
  return (
    <div className="bg-white border border-[#D8E1EE] rounded-2xl p-4 shadow-2xs flex flex-col lg:flex-row items-center justify-between gap-4">
      {/* Buscador */}
      <div className="flex items-center gap-2 bg-[#EDF4FC] border border-[#D8E1EE] rounded-xl px-3 py-2 w-full lg:w-80 focus-within:border-[#2459A9] focus-within:ring-2 focus-within:ring-[#EDF4FC]">
        <Search className="w-4 h-4 text-[#4D78B8]" />
        <input
          type="text"
          placeholder="Buscar por patrón, sector o ID..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="bg-transparent text-xs font-semibold text-[#111B3A] outline-none w-full placeholder-[#52627C]"
        />
      </div>

      {/* Selectores de Filtro */}
      <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
        <div className="flex items-center gap-1.5 bg-[#EDF4FC] border border-[#D8E1EE] rounded-xl px-3 py-1.5">
          <Filter className="w-3.5 h-3.5 text-[#4D78B8]" />
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="bg-transparent text-xs font-bold text-[#0B1E52] outline-none cursor-pointer"
          >
            <option value="todas">Prioridad: Todas</option>
            <option value="critica">Crítica</option>
            <option value="alta">Alta</option>
            <option value="media">Media</option>
            <option value="baja">Baja</option>
          </select>
        </div>

        <div className="flex items-center gap-1.5 bg-[#EDF4FC] border border-[#D8E1EE] rounded-xl px-3 py-1.5">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-transparent text-xs font-bold text-[#0B1E52] outline-none cursor-pointer"
          >
            <option value="todos">Estado: Todos</option>
            <option value="nueva">Nueva</option>
            <option value="en_revision">En revisión</option>
            <option value="asignada">Asignada</option>
            <option value="en_atencion">En atención</option>
            <option value="atendida">Atendida</option>
            <option value="descartada">Descartada</option>
          </select>
        </div>

        <div className="flex items-center gap-1.5 bg-[#EDF4FC] border border-[#D8E1EE] rounded-xl px-3 py-1.5">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="bg-transparent text-xs font-bold text-[#0B1E52] outline-none cursor-pointer"
          >
            <option value="todos">Patrón: Todos</option>
            <option value="incremento">Aumento inusual</option>
            <option value="nueva_zona">Nueva zona crítica</option>
            <option value="numero_recurrente">Número recurrente</option>
            <option value="mensajes_similares">Mensajes similares</option>
            <option value="sector_ataque">Sector bajo ataque</option>
            <option value="infraestructura_sensible">Infraestructura sensible</option>
          </select>
        </div>

        {/* Alternador de Vista (Tarjetas / Tabla) */}
        <div className="flex items-center bg-[#EDF4FC] p-1 rounded-xl border border-[#D8E1EE]">
          <button
            onClick={() => setViewMode('cards')}
            className={`p-1.5 rounded-lg transition-all cursor-pointer ${viewMode === 'cards' ? 'bg-white shadow-2xs text-[#0B1E52] font-bold' : 'text-[#52627C] hover:text-[#0B1E52]'}`}
            title="Vista en tarjetas"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewMode('table')}
            className={`p-1.5 rounded-lg transition-all cursor-pointer ${viewMode === 'table' ? 'bg-white shadow-2xs text-[#0B1E52] font-bold' : 'text-[#52627C] hover:text-[#0B1E52]'}`}
            title="Vista en tabla"
          >
            <Table className="w-4 h-4" />
          </button>
        </div>

        {/* Botón Actualizar */}
        <button
          onClick={onRefresh}
          className="flex items-center gap-1.5 bg-[#0B1E52] hover:bg-[#07143B] text-white text-xs font-bold px-3.5 py-2 rounded-xl shadow-2xs transition-all cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
          <span>Actualizar</span>
        </button>
      </div>
    </div>
  );
}
