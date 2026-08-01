import React, { useState } from 'react';
import { X, FileText, MapPin, Clock, ShieldAlert, Phone, CreditCard, User, Share2, Send, Activity, Bell, CheckCircle2, ArrowRight } from 'lucide-react';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { MODALIDADES, RANGOS } from '../../utils/constants';

export function ComplaintDetailModal({
  complaint,
  onClose,
  onGoToMap,
  onOpenDerive,
  onOpenAssign,
  onAddNote,
  onStatusChange
}) {
  const [noteText, setNoteText] = useState('');

  if (!complaint) return null;

  const handleSaveNote = (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    onAddNote(complaint.id, noteText);
    setNoteText('');
  };

  const riskBadge = {
    critico: <Badge variant="danger">RIESGO CRÍTICO</Badge>,
    Alto: <Badge variant="warning">RIESGO ALTO</Badge>,
    Medio: <Badge variant="warning">RIESGO MEDIO</Badge>,
    Bajo: <Badge variant="primary">RIESGO BAJO</Badge>
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header Modal */}
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0a113a] text-white flex items-center justify-center font-mono font-bold text-xs">
              DEN
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-slate-500">{complaint.id}</span>
                {riskBadge[complaint.riesgo] || <Badge variant="warning">{complaint.riesgo || 'Alto'}</Badge>}
              </div>
              <h3 className="font-extrabold text-base text-[#0a113a] leading-tight mt-0.5">
                Denuncia por {MODALIDADES[complaint.modalidad] || 'Extorsión'} — {complaint.lugar}
              </h3>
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
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Fecha Recepción</span>
              <span className="text-xs font-extrabold text-[#0a113a]">{complaint.fecha}</span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Canal de Ingreso</span>
              <span className="text-xs font-bold text-indigo-700">App Cupo Cero (Cifrado)</span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Responsable</span>
              <span className="text-xs font-extrabold text-slate-800">{complaint.responsable || 'Sin asignar'}</span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Estado</span>
              <select
                value={complaint.estado}
                onChange={(e) => onStatusChange(complaint.id, e.target.value)}
                className="mt-0.5 bg-white border border-slate-300 rounded px-2 py-0.5 font-bold text-slate-700 text-xs outline-none cursor-pointer"
              >
                <option value="Recibida">Recibida</option>
                <option value="Pendiente de validación">Pendiente de validación</option>
                <option value="Validada">Validada</option>
                <option value="En investigación">En investigación</option>
                <option value="Asignada">Asignada</option>
                <option value="Derivado PNP">Derivada PNP</option>
                <option value="En seguimiento">En seguimiento</option>
                <option value="Resuelto">Atendida / Cerrada</option>
                <option value="Duplicada">Duplicada</option>
              </select>
            </div>
          </div>

          {/* Información del Caso */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white border border-slate-200 p-4 rounded-2xl flex flex-col gap-2">
              <h4 className="font-bold text-xs text-[#0a113a] flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-indigo-600" />
                Información del Hecho
              </h4>
              <div className="flex flex-col gap-1 text-slate-700">
                <div><strong>Sector:</strong> {complaint.lugar}</div>
                <div><strong>Modalidad:</strong> {MODALIDADES[complaint.modalidad] || complaint.modalidad}</div>
                <div><strong>Monto Exigido:</strong> {RANGOS[complaint.rango] || 'S/ 500 - S/ 1,500'}</div>
                <div><strong>Rubro Afectado:</strong> Bodegas / Comercio Local</div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 p-4 rounded-2xl flex flex-col gap-2">
              <h4 className="font-bold text-xs text-[#0a113a] flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-rose-600" />
                Derivación Institucional
              </h4>
              <div className="flex flex-col gap-1 text-slate-700">
                <div><strong>Entidad:</strong> {complaint.derivacionEntity || 'Pendiente de derivar'}</div>
                <div><strong>Código Trámite:</strong> {complaint.derivacionCode || 'No registrado'}</div>
                <div><strong>Estado Trámite:</strong> {complaint.derivacionState || 'No derivado'}</div>
              </div>
              <Button variant="outline" size="sm" className="mt-1" onClick={() => onOpenDerive(complaint)}>
                <Share2 className="w-3.5 h-3.5 mr-1" />
                Registrar / Actualizar Derivación
              </Button>
            </div>
          </div>

          {/* Coincidencias e Identificadores Anonimizados */}
          <div className="flex flex-col gap-2">
            <h4 className="font-bold text-xs text-[#0a113a]">Elementos Anonimizados Extraídos por Gemma 4 Local</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl">
                <span className="flex items-center gap-1.5 font-semibold text-slate-500 text-[11px] mb-1">
                  <Phone className="w-3.5 h-3.5 text-indigo-600" /> Teléfono Emisor (Hash)
                </span>
                <span className="font-mono font-bold text-slate-800">*** *** 4821</span>
              </div>
              <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl">
                <span className="flex items-center gap-1.5 font-semibold text-slate-500 text-[11px] mb-1">
                  <CreditCard className="w-3.5 h-3.5 text-indigo-600" /> Cuenta Pago (Hash)
                </span>
                <span className="font-mono font-bold text-slate-800">YAPE **** 7392</span>
              </div>
              <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl">
                <span className="flex items-center gap-1.5 font-semibold text-slate-500 text-[11px] mb-1">
                  <User className="w-3.5 h-3.5 text-indigo-600" /> Alias Detectado
                </span>
                <span className="font-semibold text-slate-800">"El Ingeniero"</span>
              </div>
            </div>
          </div>

          {/* Relaciones con el Sistema */}
          <div className="flex items-center justify-between bg-indigo-50/70 border border-indigo-100 p-3.5 rounded-2xl">
            <div className="flex items-center gap-3">
              <Activity className="w-5 h-5 text-indigo-700" />
              <div>
                <strong className="text-xs text-indigo-950 font-bold block">Vinculación con Inteligencia:</strong>
                <span className="text-[11px] text-indigo-800">Esta denuncia está vinculada al Patrón PTR-00892 y a la Alerta ALT-101.</span>
              </div>
            </div>
          </div>

          {/* Línea de Tiempo de Trazabilidad Completa */}
          <div className="flex flex-col gap-2 border-t border-slate-200 pt-4">
            <h4 className="font-bold text-xs text-[#0a113a] flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-slate-500" />
              Línea de Tiempo de Trazabilidad (Inmodificable)
            </h4>

            <div className="border-l-2 border-slate-200 ml-2 pl-4 flex flex-col gap-3 py-1">
              <div className="relative">
                <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-emerald-600" />
                <span className="text-[10px] font-mono font-bold text-slate-400">{complaint.fecha} 09:42</span>
                <p className="text-xs font-bold text-slate-800">Denuncia recibida vía App Cupo Cero</p>
                <span className="text-[11px] text-slate-500">Procesada íntegramente en dispositivo con Gemma 4. Hash anonimizado.</span>
              </div>

              <div className="relative">
                <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-indigo-600" />
                <span className="text-[10px] font-mono font-bold text-slate-400">{complaint.fecha} 10:15</span>
                <p className="text-xs font-bold text-slate-800">Validación y evaluación de riesgo inicial</p>
                <span className="text-[11px] text-slate-500">Evaluado como Riesgo Alto por concentración territorial en {complaint.lugar}.</span>
              </div>

              <div className="relative">
                <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-purple-600" />
                <span className="text-[10px] font-mono font-bold text-slate-400">{complaint.fecha} 11:30</span>
                <p className="text-xs font-bold text-slate-800">Vinculación con Patrón PTR-00892</p>
                <span className="text-[11px] text-slate-500">Coincidencia automática por similitud de hash telefónico.</span>
              </div>

              {complaint.trazabilidadNotas?.map((t, idx) => (
                <div key={idx} className="relative">
                  <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-slate-400" />
                  <span className="text-[10px] font-mono font-bold text-slate-400">{t.timestamp || complaint.fecha}</span>
                  <p className="text-xs font-bold text-slate-800">{t.titulo || 'Nota interna'}</p>
                  <span className="text-[11px] text-slate-500">{t.texto}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Formulario de Notas Internas */}
          <div className="flex flex-col gap-2 border-t border-slate-200 pt-4">
            <h4 className="font-bold text-xs text-[#0a113a]">Agregar Observación de Seguimiento</h4>
            <form onSubmit={handleSaveNote} className="flex gap-2">
              <input
                type="text"
                placeholder="Escribir nota de coordinación interna..."
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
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

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => onOpenAssign(complaint)}>
              <User className="w-3.5 h-3.5 mr-1" />
              Asignar Responsable
            </Button>
            <Button variant="primary" size="sm" onClick={() => { onClose(); onGoToMap(complaint); }}>
              <MapPin className="w-3.5 h-3.5 mr-1" />
              Ver en Mapa
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
