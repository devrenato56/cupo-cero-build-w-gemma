import React from 'react';
import { ShieldCheck, MapPin } from 'lucide-react';

export function MapLegend({ totalPoints = 0, selectedDistrict }) {
  return (
    <div className="absolute bottom-6 left-6 z-[500] flex flex-col gap-2 pointer-events-none">
      {/* Disclaimer de Anonimización Ley 29733 */}
      <div className="bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-xl shadow-md border border-slate-200/80 flex items-center gap-2 pointer-events-auto text-[11px] text-slate-600 font-medium">
        <ShieldCheck className="w-3.5 h-3.5 text-[#123B7A] shrink-0" />
        <span>Ubicación anonimizada a nivel de celda (k-anonimato ≥ 3)</span>
      </div>

      {/* Leyenda de Densidad de Calor y Contador */}
      <div className="bg-white/95 backdrop-blur-md px-4 py-2.5 rounded-2xl shadow-lg border border-slate-200/80 flex items-center gap-3.5 pointer-events-auto text-xs">
        <div className="flex items-center gap-1.5 font-bold text-[#0B1E52]">
          <MapPin className="w-3.5 h-3.5 text-[#4D78B8]" />
          <span>{selectedDistrict}</span>
          <span className="bg-[#EDF4FC] text-[#123B7A] text-[10px] px-2 py-0.5 rounded-full border border-[#DCE8F7] font-extrabold ml-1">
            {totalPoints} focos
          </span>
        </div>

        <div className="h-4 w-px bg-slate-200" />

        <div className="flex items-center gap-2">
          <span className="font-bold text-slate-700">Densidad:</span>
          <span className="text-[10px] text-slate-500 font-bold">Baja</span>
          <div className="density-gradient-track shadow-inner" title="La intensidad representa la concentración de denuncias anonimizadas dentro del área visible." />
          <span className="text-[10px] text-slate-500 font-bold">Crítica</span>
        </div>
      </div>
    </div>
  );
}
