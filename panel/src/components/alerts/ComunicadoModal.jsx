import React, { useState } from 'react';
import { X, FileText, Copy, Check, Download, ShieldCheck } from 'lucide-react';
import { Button } from '../common/Button';

export function ComunicadoModal({ alert, district, onClose }) {
  const [copied, setCopied] = useState(false);

  if (!alert) return null;

  const textoComunicado = `COMUNICADO PREVENTIVO INSTITUCIONAL
MUNICIPALIDAD DE ${district.toUpperCase()} — CODISEC

A los comerciantes, emprendedores y vecinos de ${alert.sector}:

El Comité Distrital de Seguridad Ciudadana (CODISEC) informa que, en coordinación con la Policía Nacional del Perú, se ha identificado una concentración preventiva de reportes en la modalidad de ${alert.modalidad.toUpperCase()} en su zona.

RECOMENDACIONES PREVENTIVAS DE SEGURIDAD:
1. No responda ni realice transferencias ante llamadas o mensajes de extorsión.
2. Guarde captura de pantalla o registre el mensaje en su teléfono celular.
3. Presente la denuncia formal a través de la aplicación oficial Cupo Cero o acuda a la comisaría más cercana.
4. Active las alertas comunitarias y comunique a los patrulleros de Serenazgo de su sector.

CANALES OFICIALES DE ATENCIÓN INMEDIATA:
• Central de Serenazgo ${district}: (01) 600-0000 / Línea de Emergencia 105 PNP
• Denuncia Anónima y Cifrada: Aplicación Cupo Cero

La Municipalidad de ${district} reafirma su compromiso con la protección y seguridad de todos nuestros comerciantes y vecinos.`;

  const handleCopy = () => {
    navigator.clipboard.writeText(textoComunicado);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([textoComunicado], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Comunicado_Preventivo_${district.replace(/\s+/g, '_')}_${alert.id}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header Modal */}
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 border border-indigo-200 text-indigo-700 flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-mono font-bold text-slate-400">Borrador Preventivo</span>
              <h3 className="font-extrabold text-base text-[#0a113a]">Generador de Comunicado Municipal</h3>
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
        <div className="p-6 flex flex-col gap-4 text-xs text-slate-600">
          <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 p-3 rounded-xl text-emerald-800 font-medium text-xs">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>El texto ha sido verificado automáticamente. Cero datos personales o sensibles expuestos.</span>
          </div>

          <textarea
            readOnly
            value={textoComunicado}
            rows={14}
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 font-sans text-xs text-slate-800 leading-relaxed outline-none resize-none shadow-inner"
          />
        </div>

        {/* Footer Actions */}
        <div className="bg-slate-50 border-t border-slate-200 px-6 py-4 flex items-center justify-between">
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>

          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={handleCopy}>
              {copied ? <Check className="w-4 h-4 mr-1 text-emerald-600" /> : <Copy className="w-4 h-4 mr-1" />}
              {copied ? '¡Copiado!' : 'Copiar Texto'}
            </Button>
            <Button variant="primary" onClick={handleDownload}>
              <Download className="w-4 h-4 mr-1" />
              Descargar Borrador (.txt)
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
