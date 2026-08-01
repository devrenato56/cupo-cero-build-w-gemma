import React, { useState } from 'react';
import { X, Share2, CheckCircle2 } from 'lucide-react';
import { Button } from '../common/Button';

export function DerivationModal({ complaint, onClose, onSave }) {
  const [institution, setInstitution] = useState('Comisaría PNP del Sector');
  const [trackingCode, setTrackingCode] = useState(`OF-PNP-2026-${Math.floor(1000 + Math.random() * 9000)}`);
  const [reason, setReason] = useState('Investigación penal especializada por extorsión sistemática.');

  if (!complaint) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(complaint.id, { institution, trackingCode, reason });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-3xl border border-slate-200 w-full max-w-lg shadow-2xl overflow-hidden flex flex-col">
        {/* Header Modal */}
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-100 border border-purple-200 text-purple-700 flex items-center justify-center">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-mono font-bold text-slate-400">{complaint.id}</span>
              <h3 className="font-extrabold text-base text-[#0a113a]">Registrar Derivación Institucional</h3>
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
            <label className="font-bold text-slate-700">Entidad Destinataria:</label>
            <select
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-semibold text-slate-800 outline-none"
            >
              <option value="Comisaría PNP del Sector">Comisaría PNP del Sector</option>
              <option value="DIRINCRI - División de Extorsiones">DIRINCRI - División de Extorsiones</option>
              <option value="Fiscalía Provincial Penal">Fiscalía Provincial Penal</option>
              <option value="Subprefectura Distrital">Subprefectura Distrital</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="font-bold text-slate-700">Código de Trámite / Oficio:</label>
            <input
              type="text"
              value={trackingCode}
              onChange={(e) => setTrackingCode(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-mono font-bold text-slate-800 outline-none"
              required
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="font-bold text-slate-700">Motivo de la Derivación:</label>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-sans text-slate-800 outline-none resize-none"
            />
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary">
              <CheckCircle2 className="w-4 h-4 mr-1" />
              Guardar Derivación
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
