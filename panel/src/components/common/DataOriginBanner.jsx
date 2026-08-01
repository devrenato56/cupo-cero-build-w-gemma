import React from 'react';
import { Radio, FlaskConical, EyeOff } from 'lucide-react';

/*
  Declara de dónde salieron los datos que se están viendo.

  Las bases del concurso tratan la información falsa como causal de
  descalificación, y una pantalla llena de casos de demostración sin decirlo lo
  es. Pero el motivo de fondo no es el reglamento: quien mira este panel decide
  dónde poner el serenazgo, y necesita saber cuántos de esos puntos corresponden
  a personas que de verdad enviaron un aporte.

  Tres cifras, siempre separadas:

  - aportes reales recibidos desde la app,
  - casos sintéticos de demostración,
  - aportes que existen pero no se entregaron por no alcanzar el umbral de
    k-anonimato. Este último importa: sin él, un comité podría leer un distrito
    vacío como "aquí no pasa nada", cuando lo que dice el sistema es "todavía no
    puedo mostrarlo sin arriesgar a quien lo reportó".
*/
export function DataOriginBanner({ connection }) {
  if (!connection) return null;

  const { backend, aportesReales = 0, aportesSinteticos = 0, reportesOcultos = 0, umbral } = connection;

  return (
    <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border ${
          backend
            ? 'bg-[#EDF4FC] text-[#0B1E52] border-[#DCE8F7]'
            : 'bg-slate-100 text-slate-500 border-slate-200'
        }`}
        title={backend
          ? 'El panel está leyendo los aportes recibidos en Cloud Run.'
          : 'No se pudo contactar al servidor de aportes: todo lo que se ve es de demostración.'}
      >
        <Radio className="w-3.5 h-3.5" />
        {backend
          ? `${aportesReales} ${aportesReales === 1 ? 'aporte real' : 'aportes reales'}`
          : 'Sin conexión al servidor'}
      </span>

      <span
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200"
        title="Casos generados para la demostración. No corresponden a hechos ocurridos."
      >
        <FlaskConical className="w-3.5 h-3.5" />
        {aportesSinteticos} sintéticos de demostración
      </span>

      {reportesOcultos > 0 && (
        <span
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 border border-slate-200"
          title={`Aportes de sectores que todavía no llegan a ${umbral || 3} reportes. No se entregan al panel para no volver identificable un caso concreto.`}
        >
          <EyeOff className="w-3.5 h-3.5" />
          {reportesOcultos} ocultos por k-anonimato (k ≥ {umbral || 3})
        </span>
      )}
    </div>
  );
}
