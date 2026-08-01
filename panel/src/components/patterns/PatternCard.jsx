import React from 'react';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { Activity, MapPin, Phone, CreditCard, ChevronRight, Bell, FileSpreadsheet, ArrowRight } from 'lucide-react';

export function PatternCard({ pattern, onSelect, onGoToMap, onCreateAlert, onGenerateReport }) {
  const riskBadges = {
    critico: <Badge variant="danger">RIESGO CRÍTICO</Badge>,
    alto: <Badge variant="warning">RIESGO ALTO</Badge>,
    medio: <Badge variant="warning">RIESGO MEDIO</Badge>,
    bajo: <Badge variant="primary">RIESGO BAJO</Badge>
  };

  const statusBadge = {
    nuevo: <span className="bg-amber-100 text-amber-800 text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase">Nuevo</span>,
    en_revision: <span className="bg-indigo-100 text-indigo-800 text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase">En revisión</span>,
    confirmado: <span className="bg-emerald-100 text-emerald-800 text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase">Confirmado</span>,
    en_seguimiento: <span className="bg-blue-100 text-blue-800 text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase">En seguimiento</span>,
    derivado: <span className="bg-purple-100 text-purple-800 text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase">Derivado</span>,
    cerrado: <span className="bg-slate-100 text-slate-600 text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase">Cerrado</span>
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-4">
      {/* Header Tarjeta */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-mono font-bold text-xs text-slate-400">{pattern.id}</span>
            {riskBadges[pattern.riesgo]}
          </div>
          {statusBadge[pattern.estado] || statusBadge.nuevo}
        </div>

        <h3 className="font-extrabold text-base text-[#0a113a] leading-snug mt-1">{pattern.titulo}</h3>

        <p className="text-xs text-slate-600 leading-relaxed">
          {pattern.descripcionResumida}
        </p>

        {/* Métricas clave */}
        <div className="grid grid-cols-2 gap-2 bg-slate-50 border border-slate-200 p-2.5 rounded-xl text-center my-1">
          <div>
            <span className="text-[10px] text-slate-400 font-semibold uppercase block">Denuncias</span>
            <span className="text-sm font-extrabold text-[#0a113a]">{pattern.denunciasVinculadas} vinculadas</span>
          </div>
          <div>
            {/* Un patrón real no tiene "confianza": es una coincidencia exacta
                de hash, contada por el servidor. El porcentaje solo existe en
                los casos de demostración. Ahí donde no lo hay se muestra lo que
                sí es cierto —en cuántos distritos opera— en vez de un número. */}
            {typeof pattern.confianza === 'number' ? (
              <>
                <span className="text-[10px] text-slate-400 font-semibold uppercase block">Confianza</span>
                <span className="text-sm font-extrabold text-emerald-600">{pattern.confianza}%</span>
              </>
            ) : (
              <>
                <span className="text-[10px] text-slate-400 font-semibold uppercase block">Distritos</span>
                <span className="text-sm font-extrabold text-[#0a113a]">
                  {pattern.sectores?.length || 0}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Chips de Coincidencias */}
        <div className="flex flex-col gap-1.5 pt-1">
          {pattern.coincidencias?.telefonos && (
            <div className="flex items-center gap-1.5 text-xs text-slate-600">
              <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="font-semibold text-slate-500">Teléfono:</span>
              <span className="font-mono font-bold text-slate-800">{pattern.coincidencias.telefonos.join(', ')}</span>
            </div>
          )}
          {pattern.coincidencias?.cuentas && (
            <div className="flex items-center gap-1.5 text-xs text-slate-600">
              <CreditCard className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="font-semibold text-slate-500">Cuenta:</span>
              <span className="font-mono font-bold text-slate-800">{pattern.coincidencias.cuentas.join(', ')}</span>
            </div>
          )}
          {pattern.desplazamiento && (
            <div className="flex items-center gap-1 text-[11px] text-indigo-700 bg-indigo-50 border border-indigo-100 p-2 rounded-lg mt-1 font-medium">
              <span>Secuencia:</span>
              {pattern.desplazamiento.map((sec, idx) => (
                <React.Fragment key={sec}>
                  <span className="font-bold">{sec}</span>
                  {idx < pattern.desplazamiento.length - 1 && <ArrowRight className="w-3 h-3 text-indigo-400" />}
                </React.Fragment>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Acciones */}
      <div className="flex flex-col gap-2 pt-3 border-t border-slate-100">
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" className="flex-1 text-xs" onClick={() => onSelect(pattern)}>
            Ver detalle
            <ChevronRight className="w-3.5 h-3.5 ml-1" />
          </Button>
          <Button variant="outline" size="sm" className="flex-1 text-xs" onClick={() => onGoToMap(pattern)}>
            <MapPin className="w-3.5 h-3.5 mr-1" />
            Ver en mapa
          </Button>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <button
            onClick={() => onCreateAlert(pattern)}
            className="text-xs font-semibold text-rose-600 hover:text-rose-800 flex items-center gap-1 p-1 hover:underline cursor-pointer"
          >
            <Bell className="w-3.5 h-3.5" />
            Generar alerta
          </button>
          <button
            onClick={() => onGenerateReport(pattern)}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 p-1 hover:underline cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            Generar informe
          </button>
        </div>
      </div>
    </div>
  );
}
