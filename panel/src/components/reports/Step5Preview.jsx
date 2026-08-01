import React from 'react';
import { Shield, FileText, Calendar, MapPin, CheckCircle2, AlertTriangle, Activity, Lock } from 'lucide-react';
import { MODALIDADES, RANGOS } from '../../utils/constants';

export function Step5Preview({ reportData, periodConfig, recipientConfig, selectedSections }) {
  if (!reportData) return null;

  return (
    <div className="flex flex-col gap-4 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-extrabold text-[#0a113a]">Paso 5: Vista Previa del Documento Institucional</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Verifica el maquetado final del reporte consolidado antes de exportarlo a PDF o Excel.
          </p>
        </div>
      </div>

      {/* DOCUMENT CANVAS */}
      <div className="bg-white border-2 border-slate-300 rounded-3xl p-8 shadow-2xl flex flex-col gap-8 text-xs text-slate-700 font-sans relative">
        {/* Marca de agua de confidencialidad */}
        <div className="absolute top-4 right-6 text-[11px] font-mono font-bold text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full uppercase flex items-center gap-1">
          <Lock className="w-3 h-3" />
          Clasificación: {recipientConfig.classification?.replace('_', ' ') || 'Confidencial'}
        </div>

        {/* 1. PORTADA INSTITUCIONAL */}
        {selectedSections.includes('portada') && (
          <div className="border-b-2 border-[#0a113a] pb-6 flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#0a113a] text-white flex items-center justify-center font-bold shadow-md">
                <Shield className="w-7 h-7" />
              </div>
              <div>
                <span className="font-extrabold text-sm text-[#0a113a] uppercase block">
                  Municipalidad Distrital de {reportData.district}
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  Comité Distrital de Seguridad Ciudadana (CODISEC) • Unidad de Inteligencia Extorsiva
                </span>
              </div>
            </div>

            <div className="mt-4">
              <span className="font-mono text-xs font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-md">
                CÓDIGO: {reportData.code}
              </span>
              <h1 className="text-2xl font-black text-[#0a113a] mt-2 leading-tight">
                REPORTE INSTITUCIONAL DE EXTROSIÓN — {periodConfig.month?.toUpperCase() || 'JULIO 2026'}
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Consolidado distrital de denuncias, mapa de calor, alertas operativas, patrones de recurrencia y derivaciones.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 border border-slate-200 p-3 rounded-xl text-[11px] mt-2">
              <div><strong>Destinatario:</strong> {recipientConfig.recipientInstitution}</div>
              <div><strong>Elaborado por:</strong> {recipientConfig.author}</div>
              <div><strong>Fecha Emisión:</strong> {new Date().toLocaleDateString()}</div>
              <div><strong>Periodo:</strong> {periodConfig.startDate} al {periodConfig.endDate}</div>
            </div>
          </div>
        )}

        {/* 2. RESUMEN EJECUTIVO */}
        {selectedSections.includes('resumen') && (
          <div className="flex flex-col gap-2">
            <h2 className="font-extrabold text-sm text-[#0a113a] uppercase border-l-4 border-[#0a113a] pl-2.5">
              1. Resumen Ejecutivo
            </h2>
            <div className="bg-indigo-50/60 border border-indigo-100 p-4 rounded-2xl text-xs text-indigo-950 leading-relaxed">
              Durante el periodo analizado ({periodConfig.month}), el distrito de <strong>{reportData.district}</strong> registró un total de <strong>{reportData.denuncias.length} denuncias</strong> procesadas de forma anónima mediante la plataforma Cupo Cero. La modalidad predominante fue <strong>Cobro de Cupo / Extorsión Sistemática</strong> en un 65%, concentrándose el 66% de la incidencia en los sectores <em>Mercado Principal</em> y <em>Av. Comercial</em>. Se activaron <strong>{reportData.alertas.length} alertas operativas</strong> y se consolidaron <strong>{reportData.patrones.length} patrones de recurrencia</strong> derivados a la Policía Nacional del Perú.
            </div>
          </div>
        )}

        {/* 3. INDICADORES GENERALES */}
        {selectedSections.includes('indicadores') && (
          <div className="flex flex-col gap-2">
            <h2 className="font-extrabold text-sm text-[#0a113a] uppercase border-l-4 border-[#0a113a] pl-2.5">
              2. Indicadores Consolidados del Periodo
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Denuncias Recibidas</span>
                <span className="text-xl font-black text-[#0a113a]">{reportData.denuncias.length}</span>
              </div>
              <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Alertas Activas</span>
                <span className="text-xl font-black text-rose-600">{reportData.alertas.length}</span>
              </div>
              <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Patrones Identificados</span>
                <span className="text-xl font-black text-indigo-600">{reportData.patrones.length}</span>
              </div>
              <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Tiempo Atención</span>
                <span className="text-xl font-black text-emerald-600">1.8 horas</span>
              </div>
            </div>
          </div>
        )}

        {/* 4. ALERTAS OPERATIVAS RELEVANTES */}
        {selectedSections.includes('alertas') && (
          <div className="flex flex-col gap-2">
            <h2 className="font-extrabold text-sm text-[#0a113a] uppercase border-l-4 border-[#0a113a] pl-2.5">
              3. Alertas Operativas Relevantes
            </h2>
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 font-bold text-slate-700">
                  <tr>
                    <th className="p-3">Código</th>
                    <th className="p-3">Título / Patrón</th>
                    <th className="p-3">Nivel</th>
                    <th className="p-3">Sector Afiliado</th>
                    <th className="p-3">Casos Vinculados</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {reportData.alertas.map((a) => (
                    <tr key={a.id}>
                      <td className="p-3 font-mono font-bold text-[#0a113a]">{a.id}</td>
                      <td className="p-3 font-bold">{a.titulo}</td>
                      <td className="p-3 font-bold uppercase text-rose-600">{a.nivel}</td>
                      <td className="p-3">{a.sector}</td>
                      <td className="p-3 font-extrabold">{a.denunciasVinculadas} denuncias</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 5. RECOMENDACIONES TÉCNICAS */}
        {selectedSections.includes('recomendaciones') && (
          <div className="flex flex-col gap-2">
            <h2 className="font-extrabold text-sm text-[#0a113a] uppercase border-l-4 border-[#0a113a] pl-2.5">
              4. Recomendaciones de Acción Institucional
            </h2>
            <div className="bg-amber-50/80 border border-amber-200 p-4 rounded-2xl flex flex-col gap-2 text-amber-950">
              {reportData.recomendaciones.map((rec, i) => (
                <div key={i} className="flex items-start gap-2 text-xs">
                  <CheckCircle2 className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <span>{rec}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PIE DE PÁGINA DEL DOCUMENTO */}
        <div className="border-t border-slate-200 pt-4 flex items-center justify-between text-[10px] text-slate-400 font-mono">
          <span>Página 1 de 1 • Reporte Consolidado Cupo Cero</span>
          <span>{reportData.code} • Privacidad Garantizada</span>
        </div>
      </div>
    </div>
  );
}
