import React from 'react';
import { ShieldAlert, User, Building, Lock } from 'lucide-react';

export function Step4RecipientSelect({ recipientConfig, setRecipientConfig }) {
  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      <div>
        <h3 className="text-base font-extrabold text-[#0a113a]">Paso 4: Destinatario y Clasificación de Confidencialidad</h3>
        <p className="text-xs text-slate-500 mt-0.5">
          Define la institución receptora y el nivel de restricción de datos del documento.
        </p>
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 flex flex-col gap-4 text-xs text-slate-700">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <label className="font-bold text-slate-700">Institución Destinataria:</label>
            <select
              value={recipientConfig.recipientInstitution}
              onChange={(e) => setRecipientConfig({ ...recipientConfig, recipientInstitution: e.target.value })}
              className="bg-white border border-slate-200 rounded-xl p-2.5 font-semibold text-slate-800 outline-none"
            >
              <option value="Comité Distrital de Seguridad Ciudadana (CODISEC)">CODISEC Distrital</option>
              <option value="Despacho de Alcaldía">Despacho de Alcaldía</option>
              <option value="Gerencia de Seguridad Ciudadana / Serenazgo">Gerencia de Seguridad Ciudadana</option>
              <option value="Policía Nacional del Perú - Comisaría Sectorial">Policía Nacional del Perú (PNP)</option>
              <option value="Fiscalía Provincial Penal de Turno">Fiscalía Provincial Penal</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="font-bold text-slate-700">Nombre / Cargo del Destinatario (Opcional):</label>
            <input
              type="text"
              placeholder="Ej. Cmdte. PNP Fernando Ramos"
              value={recipientConfig.recipientName}
              onChange={(e) => setRecipientConfig({ ...recipientConfig, recipientName: e.target.value })}
              className="bg-white border border-slate-200 rounded-xl p-2.5 font-medium text-slate-800 outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <label className="font-bold text-slate-700">Oficial / Analista Responsable:</label>
            <input
              type="text"
              value={recipientConfig.author}
              onChange={(e) => setRecipientConfig({ ...recipientConfig, author: e.target.value })}
              className="bg-white border border-slate-200 rounded-xl p-2.5 font-bold text-slate-800 outline-none"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="font-bold text-slate-700">Área Emisora:</label>
            <input
              type="text"
              value={recipientConfig.area}
              onChange={(e) => setRecipientConfig({ ...recipientConfig, area: e.target.value })}
              className="bg-white border border-slate-200 rounded-xl p-2.5 font-bold text-slate-800 outline-none"
            />
          </div>
        </div>

        {/* Nivel de Confidencialidad */}
        <div className="flex flex-col gap-2 pt-2 border-t border-slate-200">
          <label className="font-bold text-slate-700 flex items-center gap-1.5">
            <Lock className="w-4 h-4 text-amber-600" />
            Nivel de Clasificación del Documento:
          </label>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { id: 'uso_publico', label: 'Uso Público', desc: 'Sin hashes ni anexos' },
              { id: 'uso_interno', label: 'Uso Interno', desc: 'Uso municipal general' },
              { id: 'restringido', label: 'Restringido', desc: 'CODISEC / Serenazgo' },
              { id: 'confidencial', label: 'Confidencial', desc: 'PNP / Fiscalía' },
            ].map((lvl) => (
              <div
                key={lvl.id}
                onClick={() => setRecipientConfig({ ...recipientConfig, classification: lvl.id })}
                className={`p-3 rounded-xl border cursor-pointer text-center transition-all ${
                  recipientConfig.classification === lvl.id
                    ? 'bg-white border-amber-500 ring-2 ring-amber-100 font-bold text-[#0a113a]'
                    : 'bg-white border-slate-200 text-slate-600'
                }`}
              >
                <div className="font-extrabold text-xs">{lvl.label}</div>
                <div className="text-[10px] text-slate-400 mt-0.5">{lvl.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
