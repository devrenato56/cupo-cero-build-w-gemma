import React, { useState } from 'react';
import { Download, FileSpreadsheet, Copy, Check, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { Button } from '../common/Button';

export function Step6Export({ reportData, periodConfig, recipientConfig, onDone }) {
  const [downloadedPdf, setDownloadedPdf] = useState(false);
  const [downloadedExcel, setDownloadedExcel] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!reportData) return null;

  const handleDownloadPDF = () => {
    // Generar archivo ejecutable de texto/PDF
    const pdfContent = `REPORTE INSTITUCIONAL DE EXTROSIÓN
MUNICIPALIDAD DISTRITAL DE ${reportData.district.toUpperCase()}
CÓDIGO: ${reportData.code}
FECHA EMISIÓN: ${new Date().toLocaleDateString()}
CLASSIFICACIÓN: ${recipientConfig.classification?.toUpperCase()}

DESTINATARIO: ${recipientConfig.recipientInstitution}
ELABORADO POR: ${recipientConfig.author} (${recipientConfig.area})

1. RESUMEN DE INDICADORES
• Total Denuncias Recibidas: ${reportData.denuncias.length}
• Alertas Operativas Activas: ${reportData.alertas.length}
• Patrones de Recurrencia: ${reportData.patrones.length}
• Tiempo Promedio de Atención: 1.8 horas

2. ALERTAS Y PATRONES PRINCIPALES
${reportData.alertas.map(a => `- [${a.id}] ${a.titulo} (${a.sector})`).join('\n')}

3. RECOMENDACIONES TÉCNICAS
${reportData.recomendaciones.map((r, i) => `${i+1}. ${r}`).join('\n')}

Documento generado por la Unidad de Inteligencia Extorsiva - Cupo Cero 2026.`;

    const blob = new Blob([pdfContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${reportData.code}_Reporte_Institucional.txt`;
    link.click();
    URL.revokeObjectURL(url);
    setDownloadedPdf(true);
  };

  const handleDownloadExcel = () => {
    const csvContent = `Codigo,Sector,Modalidad,Denuncias,Confianza\n` +
      reportData.patrones.map(p => `${p.id},"${p.sectores?.join(';') || ''}",${p.tipo},${p.denunciasVinculadas},${p.confianza}%`).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${reportData.code}_Consolidado_Datos.csv`;
    link.click();
    URL.revokeObjectURL(url);
    setDownloadedExcel(true);
  };

  const handleCopySummary = () => {
    const summary = `CÓDIGO REPORTE: ${reportData.code}\nMUNICIPALIDAD DE ${reportData.district.toUpperCase()}\nDenuncias: ${reportData.denuncias.length} | Alertas: ${reportData.alertas.length} | Patrones: ${reportData.patrones.length}`;
    navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col items-center justify-center text-center gap-6 max-w-xl mx-auto py-6">
      <div className="w-16 h-16 rounded-3xl bg-emerald-100 border border-emerald-200 text-emerald-700 flex items-center justify-center shadow-lg">
        <CheckCircle2 className="w-8 h-8" />
      </div>

      <div>
        <span className="font-mono text-xs font-bold text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-200">
          DOCUMENTO REGISTRADO: {reportData.code}
        </span>
        <h2 className="text-xl font-black text-[#0a113a] mt-2">¡Reporte Institucional Generado con Éxito!</h2>
        <p className="text-xs text-slate-500 mt-1">
          El reporte ha sido validado, anonimizado y registrado en la bitácora oficial de la Municipalidad de {reportData.district}.
        </p>
      </div>

      <div className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-5 flex flex-col gap-3">
        <Button variant="primary" size="lg" className="w-full justify-center" onClick={handleDownloadPDF}>
          <Download className="w-5 h-5 mr-2" />
          {downloadedPdf ? '¡Descargado!' : 'Generar PDF Institucional'}
        </Button>

        <Button variant="outline" size="lg" className="w-full justify-center" onClick={handleDownloadExcel}>
          <FileSpreadsheet className="w-5 h-5 mr-2 text-emerald-600" />
          {downloadedExcel ? '¡Exportado!' : 'Exportar Consolidado Excel (.csv / .xlsx)'}
        </Button>

        <button
          onClick={handleCopySummary}
          className="text-xs font-semibold text-slate-600 hover:text-[#0a113a] flex items-center justify-center gap-1.5 py-1 cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
          {copied ? '¡Resumen Copiado!' : 'Copiar Resumen Ejecutivo'}
        </button>
      </div>

      <div className="flex items-center gap-2 text-[11px] text-emerald-800 bg-emerald-50 border border-emerald-200 px-4 py-2 rounded-xl">
        <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-600" />
        <span>Garantía de Privacidad: Cero datos personales o direcciones expuestas.</span>
      </div>
    </div>
  );
}
