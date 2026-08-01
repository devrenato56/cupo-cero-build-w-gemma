import React, { useState } from 'react';
import { X, ShieldAlert, MapPin, Clock, FileText, CheckCircle2, User, Phone, MessageSquare, Send } from 'lucide-react';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';

export function AlertDetailModal({ alert, onClose, onGoToMap, onAddNote }) {
  const [newNote, setNewNote] = useState('');

  if (!alert) return null;

  const handleSaveNote = (e) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    onAddNote(alert.id, newNote);
    setNewNote('');
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 w-full max-w-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header Modal */}
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-100 border border-rose-200 text-rose-700 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-mono font-bold text-slate-400">{alert.id}</span>
              <h3 className="font-extrabold text-base text-[#0a113a] leading-tight">{alert.titulo}</h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body Modal Scrollable */}
        <div className="p-6 overflow-y-auto flex flex-col gap-6 text-xs text-slate-600">
          {/* Fila Principal de Resumen */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 border border-slate-200 p-3.5 rounded-2xl text-center">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Denuncias</span>
              <span className="text-base font-extrabold text-[#0a113a]">{alert.denunciasVinculadas} casos</span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Incremento</span>
              <span className="text-base font-extrabold text-rose-600">
                {typeof alert.variacion === 'number' ? `+${alert.variacion}%` : '—'}
              </span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Confianza</span>
              <span className="text-base font-extrabold text-emerald-600">
                {typeof alert.confianza === 'number' ? `${alert.confianza}%` : '—'}
              </span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Número Emisor</span>
              <span className="text-base font-mono font-extrabold text-[#0a113a]">{alert.numeroAnonimizado}</span>
            </div>
          </div>

          {/* Ubicación y Descripción */}
          <div className="flex flex-col gap-2">
            <h4 className="font-bold text-sm text-[#0a113a]">Detalle del Patrón Detectado</h4>
            <p className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl leading-relaxed text-slate-700">
              {alert.descripcion}
            </p>
          </div>

          {/* Acción Recomendada */}
          <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl flex flex-col gap-1 text-amber-900">
            <strong className="text-xs font-bold text-amber-800 uppercase">Acción Preventiva Sugerida:</strong>
            <p className="leading-relaxed">{alert.accionRecomendada}</p>
          </div>

          {/* Casos e Identificadores Vinculados */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white border border-slate-200 p-4 rounded-2xl flex flex-col gap-2">
              <h5 className="font-bold text-xs text-[#0a113a] flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-indigo-600" />
                Expedientes Relacionados
              </h5>
              <div className="flex flex-wrap gap-1.5 mt-1">
                {alert.casosRelacionados?.map((exp) => (
                  <span key={exp} className="bg-slate-100 text-[#0a113a] font-mono font-bold text-[11px] px-2.5 py-1 rounded-lg border border-slate-200">
                    {exp}
                  </span>
                ))}
              </div>
            </div>

            <div className="bg-white border border-slate-200 p-4 rounded-2xl flex flex-col gap-2">
              <h5 className="font-bold text-xs text-[#0a113a] flex items-center gap-1.5">
                <User className="w-4 h-4 text-indigo-600" />
                Responsable Asignado
              </h5>
              <p className="text-xs text-slate-700 font-semibold">{alert.responsable || 'Sin asignar'}</p>
            </div>
          </div>

          {/* Línea de Tiempo */}
          {alert.lineaTiempo && (
            <div className="flex flex-col gap-2">
              <h5 className="font-bold text-xs text-[#0a113a] flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-slate-500" />
                Línea de Tiempo de Detección
              </h5>
              <div className="border-l-2 border-slate-200 ml-2 pl-4 flex flex-col gap-2">
                {alert.lineaTiempo.map((item, idx) => (
                  <div key={idx} className="relative">
                    <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-indigo-600" />
                    <span className="text-[11px] font-bold text-slate-400">{item.hora}</span>
                    <p className="text-xs font-medium text-slate-700">{item.evento}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Notas Internas */}
          <div className="flex flex-col gap-2 border-t border-slate-200 pt-4">
            <h5 className="font-bold text-xs text-[#0a113a] flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4 text-slate-500" />
              Notas Internas de Seguimiento
            </h5>

            {alert.notas && alert.notas.length > 0 ? (
              <div className="flex flex-col gap-1.5">
                {alert.notas.map((nota, i) => (
                  <div key={i} className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs">
                    {nota}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">No hay notas registradas todavía.</p>
            )}

            <form onSubmit={handleSaveNote} className="flex gap-2 mt-2">
              <input
                type="text"
                placeholder="Agregar nota interna de coordinación..."
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 outline-none"
              />
              <Button type="submit" variant="primary" size="sm">
                <Send className="w-3.5 h-3.5 mr-1" />
                Guardar
              </Button>
            </form>
          </div>
        </div>

        {/* Footer Modal */}
        <div className="bg-slate-50 border-t border-slate-200 px-6 py-4 flex items-center justify-between">
          <Button variant="secondary" onClick={onClose}>
            Cerrar
          </Button>
          <Button variant="primary" onClick={() => { onClose(); onGoToMap(alert); }}>
            <MapPin className="w-4 h-4 mr-1.5" />
            Ver en el Mapa
          </Button>
        </div>
      </div>
    </div>
  );
}
