import React, { useState } from 'react';
import { X, User, CheckCircle2 } from 'lucide-react';
import { Button } from '../common/Button';

export function AssignResponsibleModal({ complaint, onClose, onSave }) {
  const [responsible, setResponsible] = useState('Analista M. Gómez');
  const [area, setArea] = useState('Unidad de Extorsión');
  const [priority, setPriority] = useState('Alta');
  const [deadline, setDeadline] = useState('24 horas');

  if (!complaint) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(complaint.id, { responsible, area, priority, deadline });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-3xl border border-slate-200 w-full max-w-md shadow-2xl overflow-hidden flex flex-col">
        {/* Header Modal */}
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 border border-indigo-200 text-indigo-700 flex items-center justify-center">
              <User className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-mono font-bold text-slate-400">{complaint.id}</span>
              <h3 className="font-extrabold text-base text-[#0a113a]">Asignar Responsable Municipal</h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4 text-xs text-slate-600">
          <div className="flex flex-col gap-1">
            <label className="font-bold text-slate-700">Analista / Oficial Encargado:</label>
            <select
              value={responsible}
              onChange={(e) => setResponsible(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-semibold text-slate-800 outline-none"
            >
              <option value="Analista M. Gómez">Analista M. Gómez</option>
              <option value="Cmdte. R. Pérez">Cmdte. R. Pérez</option>
              <option value="Of. Serenazgo J. Robles">Of. Serenazgo J. Robles</option>
              <option value="Central de Inteligencia CODISEC">Central de Inteligencia CODISEC</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="font-bold text-slate-700">Área Municipal:</label>
            <input
              type="text"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-bold text-slate-800 outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label className="font-bold text-slate-700">Prioridad:</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl p-2 font-semibold text-slate-800 outline-none"
              >
                <option value="Crítica">Crítica</option>
                <option value="Alta">Alta</option>
                <option value="Media">Media</option>
                <option value="Baja">Baja</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-bold text-slate-700">Plazo Límite:</label>
              <select
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl p-2 font-semibold text-slate-800 outline-none"
              >
                <option value="12 horas">12 horas</option>
                <option value="24 horas">24 horas</option>
                <option value="48 horas">48 horas</option>
              </select>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary">
              <CheckCircle2 className="w-4 h-4 mr-1" />
              Guardar Asignación
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
