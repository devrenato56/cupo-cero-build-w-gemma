import React from 'react';
import { Filter, Layers, DollarSign, Store } from 'lucide-react';
import { useFilters } from '../../../context/FiltersContext';

export function MapFiltersOverlay() {
  const {
    modalityFilter,
    setModalityFilter,
    amountFilter,
    setAmountFilter,
    businessFilter,
    setBusinessFilter
  } = useFilters();

  return (
    <div className="absolute top-4 left-5 z-[500] flex flex-wrap gap-2.5 bg-white/95 backdrop-blur-md px-3.5 py-2.5 rounded-2xl shadow-lg border border-slate-200/80 items-center">
      <div className="flex items-center gap-1.5 text-xs font-black text-[#0B1E52] pr-2 border-r border-slate-200">
        <Filter className="w-3.5 h-3.5 text-[#123B7A]" />
        <span>Filtros Mapa</span>
      </div>

      {/* Modalidad */}
      <div className="flex items-center gap-1.5 bg-[#F4F7FB] border border-slate-200/80 rounded-xl px-2.5 py-1">
        <Layers className="w-3.5 h-3.5 text-[#4D78B8]" />
        <label className="text-[11px] font-bold text-slate-500">Modalidad:</label>
        <select
          value={modalityFilter}
          onChange={(e) => setModalityFilter(e.target.value)}
          className="bg-transparent text-xs font-bold text-[#0B1E52] outline-none cursor-pointer"
        >
          <option value="todas">Todas</option>
          <option value="extorsion">Extorsión</option>
          <option value="amenaza">Amenaza</option>
          <option value="estafa">Estafa</option>
        </select>
      </div>

      {/* Monto */}
      <div className="flex items-center gap-1.5 bg-[#F4F7FB] border border-slate-200/80 rounded-xl px-2.5 py-1">
        <DollarSign className="w-3.5 h-3.5 text-[#4D78B8]" />
        <label className="text-[11px] font-bold text-slate-500">Monto:</label>
        <select
          value={amountFilter}
          onChange={(e) => setAmountFilter(e.target.value)}
          className="bg-transparent text-xs font-bold text-[#0B1E52] outline-none cursor-pointer"
        >
          <option value="todos">Todos los rangos</option>
          <option value="0-500">Hasta S/ 500</option>
          <option value="500-1500">S/ 500 - S/ 1,500</option>
          <option value="1500-5000">S/ 1,500 - S/ 5,000</option>
          <option value="5000+">Más de S/ 5,000</option>
        </select>
      </div>

      {/* Negocio */}
      <div className="flex items-center gap-1.5 bg-[#F4F7FB] border border-slate-200/80 rounded-xl px-2.5 py-1">
        <Store className="w-3.5 h-3.5 text-[#4D78B8]" />
        <label className="text-[11px] font-bold text-slate-500">Sector:</label>
        <select
          value={businessFilter}
          onChange={(e) => setBusinessFilter(e.target.value)}
          className="bg-transparent text-xs font-bold text-[#0B1E52] outline-none cursor-pointer"
        >
          <option value="todos">Todos los giros</option>
          <option value="bodegas">Bodegas / Tiendas</option>
          <option value="transporte">Transporte Público</option>
          <option value="comercio">Comercio Ambulatorio</option>
          <option value="restaurantes">Restaurantes / Gastronomía</option>
        </select>
      </div>
    </div>
  );
}
