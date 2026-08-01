import React from 'react';
import { ExtortionMap } from '../components/map/ExtortionMap';
import { useMapReports } from '../hooks/useMapReports';
import { useMunicipality } from '../context/MunicipalityContext';
import { StatCard } from '../components/common/StatCard';
import { LoadingState } from '../components/common/LoadingState';
import { FileText, DollarSign, AlertTriangle, Users } from 'lucide-react';
import { MODALIDADES } from '../utils/constants';

export function HeatmapPage() {
  const { selectedDistrict } = useMunicipality();
  const { points, metrics, patterns, loading } = useMapReports();

  if (loading && !metrics) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingState message={`Cargando mapa de inteligencia para ${selectedDistrict}...`} />
      </div>
    );
  }

  return (
    <div className="flex h-full w-full overflow-hidden">
      {/* MAP CENTER VIEWPORT */}
      <div className="flex-1 h-full relative">
        <ExtortionMap points={points} />
      </div>

      {/* OPERATIVE SUMMARY RIGHT SIDEBAR */}
      <aside className="w-80 min-w-[320px] bg-white border-l border-[#D8E1EE] p-5 flex flex-col gap-4 overflow-y-auto z-20">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-[#0B1E52]">Resumen Operativo</h2>
          <span className="text-[11px] bg-[#EDF4FC] text-[#52627C] font-semibold px-2.5 py-1 rounded-lg border border-[#DCE8F7]">
            Actualizado hoy
          </span>
        </div>

        {/* Card 1: Reportes Semana */}
        <StatCard
          title="Reportes (Semana)"
          icon={FileText}
          value={metrics?.reportes_periodo ?? 147}
          badgeText={`+${metrics?.variacion_porcentual ?? 12}%`}
          badgeVariant="primary"
          subtext="Frente a 131 la semana anterior"
        />

        {/* Card 2: Monto Promedio Exigido */}
        <StatCard
          title="Monto Promedio Exigido"
          icon={DollarSign}
          value={`S/ ${(metrics?.monto_promedio ?? 1200).toLocaleString('es-PE')}`}
        >
          <div className="w-full h-1.5 bg-[#EDF4FC] rounded-full overflow-hidden my-1">
            <div className="h-full bg-[#123B7A] rounded-full w-[45%]" />
          </div>
          <div className="flex justify-between text-[11px] text-[#52627C] font-semibold">
            <span>S/ {metrics?.monto_min ?? 50} (Min)</span>
            <span>S/ {(metrics?.monto_max ?? 15000).toLocaleString('es-PE')} (Max)</span>
          </div>
        </StatCard>

        {/* Card 3: Sector Más Crítico */}
        <div className="bg-[#EDF4FC] border border-[#D8E1EE] rounded-2xl p-4 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#0B1E52]">
            <AlertTriangle className="w-4 h-4 text-rose-600" />
            <span>Sector Más Crítico</span>
          </div>

          <h3 className="text-sm font-black text-[#0B1E52]">
            {metrics?.sector_critico_nombre || `Zona Norte (${selectedDistrict})`}
          </h3>

          <ul className="flex flex-col gap-1.5 mt-1">
            {metrics?.desglose_critico?.map((item, idx) => (
              <li key={idx} className="flex items-center justify-between text-xs bg-white border border-[#D8E1EE] rounded-xl p-2">
                <span className="font-semibold text-[#111B3A]">{item.lugar}</span>
                <span className={`text-[11px] font-extrabold px-2 py-0.5 rounded-md ${idx === 0 ? 'bg-rose-100 text-rose-700' : 'bg-[#EDF4FC] text-[#0B1E52]'}`}>
                  {item.casos} casos
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Card 4: Patrones en tu Distrito */}
        <StatCard title="Patrones en tu Distrito" icon={Users}>
          <div className="flex flex-col gap-2 mt-1">
            {patterns.slice(0, 3).map((p) => (
              <div key={p.id || p.id_enmascarado} className="bg-[#EDF4FC] p-3 rounded-xl text-xs border border-[#DCE8F7]">
                <div className="flex justify-between font-extrabold text-[#0B1E52]">
                  <span>ID: {p.id_enmascarado || p.id}</span>
                  <span className="text-[#123B7A]">{p.repeticiones || p.denunciasVinculadas} denuncias</span>
                </div>
                <div className="text-[11px] text-[#52627C] font-semibold mt-0.5">
                  Modalidad: {MODALIDADES[p.modalidad] || p.modalidad}
                </div>
              </div>
            ))}
          </div>
        </StatCard>
      </aside>
    </div>
  );
}
