import React from 'react';
import { Calendar, Building, MapPin, CheckSquare } from 'lucide-react';
import { useMunicipality } from '../../context/MunicipalityContext';

export function Step2PeriodSelect({ periodConfig, setPeriodConfig }) {
  const { selectedDistrict } = useMunicipality();

  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      <div>
        <h3 className="text-base font-extrabold text-[#0a113a]">Paso 2: Periodo y Alcance Geográfico</h3>
        <p className="text-xs text-slate-500 mt-0.5">
          Define el rango de fechas, mes de análisis y alcance exclusivo del distrito.
        </p>
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 flex flex-col gap-4 text-xs text-slate-700">
        <div className="flex items-center gap-3 bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm">
          <Building className="w-5 h-5 text-indigo-600 shrink-0" />
          <div>
            <strong className="block text-[#0a113a] text-sm">Municipalidad y Jurisdiction Activa:</strong>
            <span>Municipalidad Distrital de {selectedDistrict} (Provincia de Lima)</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <label className="font-bold text-slate-700">Mes del Reporte:</label>
            <select
              value={periodConfig.month}
              onChange={(e) => setPeriodConfig({ ...periodConfig, month: e.target.value })}
              className="bg-white border border-slate-200 rounded-xl p-2.5 font-semibold text-slate-800 outline-none"
            >
              <option value="Julio 2026">Julio 2026</option>
              <option value="Junio 2026">Junio 2026</option>
              <option value="Mayo 2026">Mayo 2026</option>
              <option value="Agosto 2026">Agosto 2026 (En curso)</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="font-bold text-slate-700">Año Correspondiente:</label>
            <input
              type="text"
              value={periodConfig.year}
              onChange={(e) => setPeriodConfig({ ...periodConfig, year: e.target.value })}
              className="bg-white border border-slate-200 rounded-xl p-2.5 font-bold text-slate-800 outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <label className="font-bold text-slate-700">Fecha Inicial:</label>
            <input
              type="date"
              value={periodConfig.startDate}
              onChange={(e) => setPeriodConfig({ ...periodConfig, startDate: e.target.value })}
              className="bg-white border border-slate-200 rounded-xl p-2.5 font-medium text-slate-800 outline-none"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="font-bold text-slate-700">Fecha Final:</label>
            <input
              type="date"
              value={periodConfig.endDate}
              onChange={(e) => setPeriodConfig({ ...periodConfig, endDate: e.target.value })}
              className="bg-white border border-slate-200 rounded-xl p-2.5 font-medium text-slate-800 outline-none"
            />
          </div>
        </div>

        {/* Opciones de Comparación */}
        <div className="flex flex-col gap-2 pt-2 border-t border-slate-200">
          <label className="flex items-center gap-2 cursor-pointer font-medium">
            <input
              type="checkbox"
              checked={periodConfig.comparePrevious}
              onChange={(e) => setPeriodConfig({ ...periodConfig, comparePrevious: e.target.checked })}
              className="rounded border-slate-300 text-indigo-600 focus:ring-0 cursor-pointer"
            />
            <span>Incluir comparación porcentual respecto al mes anterior</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer font-medium">
            <input
              type="checkbox"
              checked={periodConfig.includeAnnualAccumulated}
              onChange={(e) => setPeriodConfig({ ...periodConfig, includeAnnualAccumulated: e.target.checked })}
              className="rounded border-slate-300 text-indigo-600 focus:ring-0 cursor-pointer"
            />
            <span>Incluir datos de avance acumulado anual (Enero - Presente)</span>
          </label>
        </div>
      </div>
    </div>
  );
}
