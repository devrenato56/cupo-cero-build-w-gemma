import React, { useState } from 'react';
import { ExtortionMap } from '../components/map/ExtortionMap';
import { useMapReports } from '../hooks/useMapReports';
import { useMunicipality } from '../context/MunicipalityContext';
import { StatCard } from '../components/common/StatCard';
import { LoadingState } from '../components/common/LoadingState';
import { FileText, DollarSign, AlertTriangle, Users, X, Layers, MapPin } from 'lucide-react';
import { DataOriginBanner } from '../components/common/DataOriginBanner';
import { OrigenChip } from '../components/common/OrigenChip';
import { MODALIDADES, RANGOS } from '../utils/constants';

export function HeatmapPage() {
  const { selectedDistrict } = useMunicipality();
  const { points, metrics, patterns, loading, connection } = useMapReports();
  const [selectedEntity, setSelectedEntity] = useState(null);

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
        <ExtortionMap
          points={points}
          onSelectEntity={setSelectedEntity}
        />
      </div>

      {/* OPERATIVE SUMMARY RIGHT SIDEBAR */}
      <aside className="w-80 min-w-[320px] bg-white border-l border-[#D8E1EE] p-5 flex flex-col gap-4 overflow-y-auto z-20">
        {selectedEntity ? (
          /* VISTA DEDICADA: ÁREA / SECTOR SELECCIONADO */
          <div className="flex flex-col gap-4 animate-in fade-in duration-200">
            <div className="flex items-center justify-between border-b border-[#D8E1EE] pb-3">
              <div>
                <h2 className="text-sm font-extrabold text-[#0B1E52]">Resumen del área seleccionada</h2>
                <span className="text-[11px] text-[#52627C] font-semibold">
                  {selectedEntity.type === 'cluster' ? 'Agrupación de denuncias' : 'Denuncia individual'}
                </span>
              </div>
              <button
                onClick={() => setSelectedEntity(null)}
                className="p-1.5 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-all cursor-pointer"
                title="Limpiar selección"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {selectedEntity.type === 'cluster' ? (
              <>
                <div className="bg-[#EDF4FC] border border-[#DCE8F7] rounded-2xl p-4 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-black text-[#0B1E52]">
                      <Layers className="w-4 h-4 text-[#123B7A]" />
                      <span>Clúster de denuncias</span>
                    </div>
                    <span className="bg-[#0B1E52] text-white text-xs font-black px-2.5 py-0.5 rounded-full">
                      {selectedEntity.count} casos
                    </span>
                  </div>
                  <p className="text-xs text-[#52627C] leading-relaxed mt-1">
                    Concentración agrupada en {selectedDistrict}. Acerca el mapa para desagrupar o examinar denuncias individuales.
                  </p>
                </div>

                <StatCard
                  title="Focos de la zona"
                  icon={FileText}
                  value={`${selectedEntity.count} denuncias`}
                  subtext="Ubicación anonimizada a nivel de celda (k ≥ 3)"
                />
              </>
            ) : (
              <>
                <div className="bg-[#EDF4FC] border border-[#DCE8F7] rounded-2xl p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-xs text-[#0B1E52] flex items-center gap-2">
                      ID: {selectedEntity.data?.id || '—'}
                      <OrigenChip origen={selectedEntity.data?.origen} />
                    </span>
                    <span className="bg-[#EDF4FC] text-[#0B1E52] font-extrabold text-[10px] px-2 py-0.5 rounded-full border border-[#DCE8F7]">
                      {selectedEntity.data?.estado || 'Recibida'}
                    </span>
                  </div>

                  {/* Los valores por defecto que había aquí ("Extorsión
                      telefónica", "S/ 500 - S/ 1,500") se mostraban también
                      cuando el dato no venía. Ahora falta se dice que falta. */}
                  <div className="flex flex-col gap-1.5 text-xs text-[#111B3A]">
                    <div><strong>Jurisdicción:</strong> {selectedEntity.data?.lugar || selectedDistrict}</div>
                    <div><strong>Modalidad:</strong> {MODALIDADES[selectedEntity.data?.modalidad] || 'No informada'}</div>
                    <div><strong>Monto exigido:</strong> {RANGOS[selectedEntity.data?.rango] || 'No informado'}</div>
                    <div><strong>Fecha del hecho:</strong> {selectedEntity.data?.fecha || 'No informada'}</div>
                  </div>

                  {selectedEntity.data?.ubicacionReferencial && (
                    <p className="text-[11px] text-[#52627C] font-semibold leading-relaxed">
                      Punto referencial al centro del distrito. La app no consulta
                      el GPS: el aporte trae el distrito, no una dirección.
                    </p>
                  )}
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 text-[11px] text-slate-500 font-medium">
                  🔒 Cumplimiento estricto Ley N.º 29733: No contiene nombres ni ubicaciones domiciliarias de víctimas.
                </div>
              </>
            )}

            <button
              onClick={() => setSelectedEntity(null)}
              className="w-full bg-[#EDF4FC] hover:bg-[#DCE8F7] text-[#0B1E52] font-extrabold text-xs py-2.5 rounded-xl border border-[#D8E1EE] transition-all cursor-pointer mt-2"
            >
              Volver al resumen general del distrito
            </button>
          </div>
        ) : (
          /* VISTA GENERAL DISTRITAL */
          <>
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-[#0B1E52]">Resumen Operativo</h2>
                <span className="text-[11px] bg-[#EDF4FC] text-[#52627C] font-semibold px-2.5 py-1 rounded-lg border border-[#DCE8F7]">
                  Actualizado hoy
                </span>
              </div>
              <DataOriginBanner connection={connection} />
            </div>

            {/* Card 1: Reportes del periodo.

                Los valores por defecto que había aquí (147 reportes, +12 %,
                "frente a 131 la semana anterior") se pintaban aunque el
                servidor no hubiera devuelto ninguna cifra. Una cifra de relleno
                indistinguible de una medida es lo que después se cita en un
                informe municipal. */}
            <StatCard
              title="Reportes (últimos 30 días)"
              icon={FileText}
              value={metrics?.reportes_periodo ?? '—'}
              badgeText={
                typeof metrics?.variacion_porcentual === 'number'
                  ? `${metrics.variacion_porcentual > 0 ? '+' : ''}${metrics.variacion_porcentual}%`
                  : null
              }
              badgeVariant="primary"
              subtext={
                typeof metrics?.variacion_porcentual === 'number'
                  ? 'Comparado con los 30 días anteriores'
                  : 'Sin periodo anterior con el que comparar'
              }
            />

            {/* Card 2: Rango de monto más frecuente.

                Antes decía "Monto Promedio Exigido". Ese promedio no se puede
                calcular: el monto exacto nunca sale del teléfono, solo su rango
                (RNF-06). Lo que sí se sabe —y es lo que la tarjeta muestra
                ahora— es cuál es el rango que más se repite. */}
            <StatCard
              title="Rango de monto más frecuente"
              icon={DollarSign}
              value={RANGOS[metrics?.rango_mas_frecuente] || '—'}
            >
              <p className="text-[11px] text-[#52627C] font-semibold leading-relaxed">
                El monto exacto no se transmite: la app envía únicamente el rango,
                porque una cifra precisa cruzada con sector y fecha podría volver
                identificable un caso concreto.
              </p>
            </StatCard>

            {/* Card 3: Sector Más Crítico */}
            <div className="bg-[#EDF4FC] border border-[#D8E1EE] rounded-2xl p-4 flex flex-col gap-2">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[#0B1E52]">
                <AlertTriangle className="w-4 h-4 text-rose-600" />
                <span>Sector Más Crítico</span>
              </div>

              <h3 className="text-sm font-black text-[#0B1E52]">
                {metrics?.sector_critico_nombre || 'Sin sector sobre el umbral'}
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

              {/* Un distrito bajo el umbral no es un distrito sin extorsión: es
                  uno donde mostrar las cifras podría delatar a quien reportó. La
                  diferencia tiene que quedar dicha, o un comité leerá el hueco
                  como tranquilidad. */}
              {connection?.backend && connection.datosSuficientes === false && (
                <p className="text-[11px] text-[#52627C] font-semibold leading-relaxed mt-1">
                  {selectedDistrict} todavía no alcanza {connection.umbral || 3} aportes,
                  así que el servidor no entrega sus cifras. Lo que se ve arriba es
                  de demostración.
                </p>
              )}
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
          </>
        )}
      </aside>
    </div>
  );
}
