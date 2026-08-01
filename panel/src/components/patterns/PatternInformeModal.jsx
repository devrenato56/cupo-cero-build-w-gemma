import React, { useState } from 'react';
import { X, FileSpreadsheet, Copy, Check, Download, ShieldCheck } from 'lucide-react';
import { Button } from '../common/Button';

export function PatternInformeModal({ pattern, district, onClose }) {
  const [copied, setCopied] = useState(false);

  if (!pattern) return null;

  const textoInforme = `INFORME TÉCNICO ANALÍTICO DE PATRÓN RECURRENTE
UNIDAD DE INTELIGENCIA MUNICIPAL — CODISEC ${district.toUpperCase()}
EXPEDIENTE DE INTELIGENCIA N.º ${pattern.id}

1. RESUMEN DEL PATRÓN
• Código Identificador: ${pattern.id}
• Título del Patrón: ${pattern.titulo}
• Categoría de Coincidencia: ${pattern.tipoLabel || pattern.tipo}
• Nivel de Riesgo Evaluado: ${pattern.riesgo.toUpperCase()}
• Nivel de Confianza Algorítmica: ${typeof pattern.confianza === 'number' ? `${pattern.confianza}%` : 'No aplica — coincidencia exacta de hash SHA-256'}
• Total Denuncias Vinculadas: ${pattern.denunciasVinculadas} denuncias
• Periodo Registrado: Del ${pattern.primeraAparicion} al ${pattern.ultimaAparicion}

2. ELEMENTOS Y COINCIDENCIAS DETECTADAS (DATOS ANONIMIZADOS)
• Números Telefónicos Recurrentes: ${pattern.coincidencias?.telefonos?.join(', ') || 'En proceso'}
• Cuentas de Pago Coincidentes: ${pattern.coincidencias?.cuentas?.join(', ') || 'En proceso'}
• Alias Identificado: ${pattern.coincidencias?.alias?.join(', ') || 'No registrado'}
• Similitud Textual de Amenaza: ${typeof pattern.coincidencias?.similitudTextual === 'number' ? `${pattern.coincidencias.similitudTextual}%` : 'No medible — el texto del mensaje no sale del dispositivo'}
• Coincidencia de Vehículos: ${pattern.coincidencias?.vehiculos?.join(', ') || 'No registrado'}

3. SECTORES Y JURISDICCIONES AFECTADAS
• Sectores en ${district}: ${pattern.sectores?.join(', ')}
• Secuencia de Desplazamiento: ${pattern.desplazamiento?.join(' -> ') || district}

4. RECOMENDACIONES TÉCNICAS Y OPERATIVAS
• Elevar el presente informe analítico a la División de Investigación de Extorsiones (DIRINCRI / PNP).
• Consolidar los hashes de las evidencias digitales para cotejo en investigación fiscal.
• Reforzar el patrullaje focalizado e inspección de cámaras en los sectores de mayor recurrencia.

Documento generado por el Sistema Cupo Cero el ${new Date().toLocaleDateString()} a las ${new Date().toLocaleTimeString()}.
Información anonimizada bajo la Ley de Protección de Datos Personales.`;

  const handleCopy = () => {
    navigator.clipboard.writeText(textoInforme);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([textoInforme], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Informe_Analitico_${pattern.id}_${district.replace(/\s+/g, '_')}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header Modal */}
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0a113a] text-white flex items-center justify-center">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-mono font-bold text-slate-400">Informe de Inteligencia</span>
              <h3 className="font-extrabold text-base text-[#0a113a]">Informe Técnico del Patrón {pattern.id}</h3>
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
            <span>Informe institucional anonimizado preparado para derivación a Policía / Fiscalía.</span>
          </div>

          <textarea
            readOnly
            value={textoInforme}
            rows={15}
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 font-mono text-xs text-slate-800 leading-relaxed outline-none resize-none shadow-inner"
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
              {copied ? '¡Copiado!' : 'Copiar Informe'}
            </Button>
            <Button variant="primary" onClick={handleDownload}>
              <Download className="w-4 h-4 mr-1" />
              Descargar (.txt)
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
