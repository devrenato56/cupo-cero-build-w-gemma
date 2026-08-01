import React, { useState } from 'react';
import { X, Activity, MapPin, Clock, Phone, CreditCard, User, Truck, FileText, Send, Bell, ArrowRight } from 'lucide-react';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { MODALIDADES } from '../../utils/constants';

export function PatternDetailModal({ pattern, onClose, onGoToMap, onCreateAlert, onAddNote, onStatusChange }) {
  const [noteText, setNoteText] = useState('');

  if (!pattern) return null;

  const handleSaveNote = (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    onAddNote(pattern.id, noteText);
    setNoteText('');
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header Modal */}
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 border border-indigo-200 text-indigo-700 flex items-center justify-center">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-slate-400">{pattern.id}</span>
                <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md">
                  {pattern.tipoLabel || pattern.tipo}
                </span>
              </div>
              <h3 className="font-extrabold text-base text-[#0a113a] leading-tight">{pattern.titulo}</h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex flex-col gap-6 text-xs text-slate-600">
          {/* Fila Principal de Resumen */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 border border-slate-200 p-3.5 rounded-2xl text-center">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Riesgo Potencial</span>
              <span className="text-sm font-extrabold uppercase text-rose-600">{pattern.riesgo}</span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Nivel de Confianza</span>
              {/* Sin un modelo que la calcule no hay confianza que reportar.
                  Un patrón real es una coincidencia exacta de hash SHA-256. */}
              <span className="text-sm font-extrabold text-emerald-600">
                {typeof pattern.confianza === 'number'
                  ? `${pattern.confianza}%`
                  : <span className="text-slate-500">Coincidencia exacta de hash</span>}
              </span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Denuncias Vinculadas</span>
              <span className="text-sm font-extrabold text-[#0a113a]">{pattern.denunciasVinculadas} casos</span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Estado</span>
              <select
                value={pattern.estado}
                onChange={(e) => onStatusChange(pattern.id, e.target.value)}
                className="mt-0.5 bg-white border border-slate-300 rounded px-2 py-0.5 font-bold text-slate-700 text-xs outline-none cursor-pointer"
              >
                <option value="nuevo">Nuevo</option>
                <option value="en_revision">En revisión</option>
                <option value="confirmado">Confirmado</option>
                <option value="en_seguimiento">En seguimiento</option>
                <option value="derivado">Derivado PNP</option>
                <option value="cerrado">Cerrado</option>
              </select>
            </div>
          </div>

          {/* Resumen Analítico */}
          <div className="bg-indigo-50/70 border border-indigo-100 p-4 rounded-2xl flex flex-col gap-1 text-indigo-950">
            <strong className="text-xs font-bold text-indigo-900 uppercase">Resumen Analítico del Patrón:</strong>
            <p className="leading-relaxed">{pattern.descripcionResumida}</p>
          </div>

          {/* Bloques de Coincidencias */}
          <div className="flex flex-col gap-2">
            <h4 className="font-bold text-sm text-[#0a113a]">Coincidencias Detectadas (Anonimizadas)</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl">
                <span className="flex items-center gap-1.5 font-semibold text-slate-500 text-[11px] mb-1">
                  <Phone className="w-3.5 h-3.5 text-indigo-600" /> Teléfonos Recurrentes
                </span>
                <span className="font-mono font-bold text-slate-800">{pattern.coincidencias?.telefonos?.join(', ') || 'Sin coincidencia'}</span>
              </div>

              <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl">
                <span className="flex items-center gap-1.5 font-semibold text-slate-500 text-[11px] mb-1">
                  <CreditCard className="w-3.5 h-3.5 text-indigo-600" /> Cuentas de Pago
                </span>
                <span className="font-mono font-bold text-slate-800">{pattern.coincidencias?.cuentas?.join(', ') || 'Sin coincidencia'}</span>
              </div>

              <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl">
                <span className="flex items-center gap-1.5 font-semibold text-slate-500 text-[11px] mb-1">
                  <User className="w-3.5 h-3.5 text-indigo-600" /> Alias Coincidentes
                </span>
                <span className="font-semibold text-slate-800">{pattern.coincidencias?.alias?.join(', ') || 'Sin alias'}</span>
              </div>

              <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl">
                <span className="flex items-center gap-1.5 font-semibold text-slate-500 text-[11px] mb-1">
                  <FileText className="w-3.5 h-3.5 text-indigo-600" /> Similitud Textual
                </span>
                {/* El texto del mensaje nunca sale del teléfono, así que sobre
                    un aporte real no hay similitud textual que medir. El 85 %
                    por defecto se mostraba igual. */}
                <span className="font-bold text-emerald-600">
                  {typeof pattern.coincidencias?.similitudTextual === 'number'
                    ? `${pattern.coincidencias.similitudTextual}% coincidencia`
                    : <span className="text-slate-500 font-medium">No medible: el texto no sale del dispositivo</span>}
                </span>
              </div>

              <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl">
                <span className="flex items-center gap-1.5 font-semibold text-slate-500 text-[11px] mb-1">
                  <Truck className="w-3.5 h-3.5 text-indigo-600" /> Vehículos
                </span>
                <span className="font-medium text-slate-700">{pattern.coincidencias?.vehiculos?.join(', ') || 'No registrado'}</span>
              </div>

              <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl">
                <span className="flex items-center gap-1.5 font-semibold text-slate-500 text-[11px] mb-1">
                  <Clock className="w-3.5 h-3.5 text-indigo-600" /> Horarios Recurrentes
                </span>
                <span className="font-medium text-slate-700">{pattern.coincidencias?.horarios || 'No forma parte del aporte'}</span>
              </div>
            </div>
          </div>

          {/* Desplazamiento Territorial */}
          {pattern.desplazamiento && (
            <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl flex flex-col gap-2">
              <h4 className="font-bold text-xs text-[#0a113a]">Secuencia de Desplazamiento Territorial</h4>
              <div className="flex items-center gap-2 flex-wrap">
                {pattern.desplazamiento.map((sec, idx) => (
                  <React.Fragment key={sec}>
                    <span className="bg-white border border-slate-300 px-3 py-1.5 rounded-xl font-bold text-slate-800 shadow-sm">
                      {idx + 1}. {sec}
                    </span>
                    {idx < pattern.desplazamiento.length - 1 && <ArrowRight className="w-4 h-4 text-indigo-600" />}
                  </React.Fragment>
                ))}
              </div>
            </div>
          )}

          {/* Tabla de Denuncias Relacionadas */}
          <div className="flex flex-col gap-2">
            <h4 className="font-bold text-sm text-[#0a113a]">Denuncias Vinculadas al Patrón ({pattern.denunciasDetalle?.length || 0})</h4>
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 border-b border-slate-200 font-bold text-slate-700">
                  <tr>
                    <th className="p-3">Expediente</th>
                    <th className="p-3">Fecha</th>
                    <th className="p-3">Sector</th>
                    <th className="p-3">Modalidad</th>
                    <th className="p-3">Nivel de Coincidencia</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pattern.denunciasDetalle?.map((d) => (
                    <tr key={d.id}>
                      <td className="p-3 font-mono font-bold text-[#0a113a]">{d.id}</td>
                      <td className="p-3">{d.fecha}</td>
                      <td className="p-3 font-medium">{d.sector}</td>
                      <td className="p-3">{MODALIDADES[d.modalidad] || d.modalidad}</td>
                      <td className="p-3 font-bold text-indigo-600">{d.nivelRelacion}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Línea de Tiempo */}
          {pattern.lineaTiempo && (
            <div className="flex flex-col gap-2">
              <h4 className="font-bold text-xs text-[#0a113a]">Evolución Cronológica del Patrón</h4>
              <div className="border-l-2 border-slate-200 ml-2 pl-4 flex flex-col gap-2">
                {pattern.lineaTiempo.map((item, idx) => (
                  <div key={idx} className="relative">
                    <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-indigo-600" />
                    <span className="text-[11px] font-bold text-slate-400">{item.fecha}</span>
                    <p className="text-xs font-medium text-slate-700">{item.evento}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Notas de Seguimiento */}
          <div className="flex flex-col gap-2 border-t border-slate-200 pt-4">
            <h4 className="font-bold text-xs text-[#0a113a]">Notas de Coordinación Municipal</h4>
            {pattern.notas && pattern.notas.length > 0 ? (
              <div className="flex flex-col gap-1.5">
                {pattern.notas.map((n, i) => (
                  <div key={i} className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs">
                    {n}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">No hay notas de seguimiento aún.</p>
            )}

            <form onSubmit={handleSaveNote} className="flex gap-2 mt-1">
              <input
                type="text"
                placeholder="Agregar nota analítica..."
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 outline-none"
              />
              <Button type="submit" variant="primary" size="sm">
                <Send className="w-3.5 h-3.5 mr-1" />
                Guardar Nota
              </Button>
            </form>
          </div>
        </div>

        {/* Footer Modal */}
        <div className="bg-slate-50 border-t border-slate-200 px-6 py-4 flex items-center justify-between">
          <Button variant="secondary" onClick={onClose}>
            Cerrar
          </Button>

          <div className="flex items-center gap-2">
            <Button variant="danger" size="sm" onClick={() => { onClose(); onCreateAlert(pattern); }}>
              <Bell className="w-3.5 h-3.5 mr-1" />
              Convertir en Alerta
            </Button>
            <Button variant="primary" size="sm" onClick={() => { onClose(); onGoToMap(pattern); }}>
              <MapPin className="w-3.5 h-3.5 mr-1" />
              Ver Secuencia en Mapa
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
