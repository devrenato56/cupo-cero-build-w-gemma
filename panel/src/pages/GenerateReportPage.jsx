import React, { useState, useEffect } from 'react';
import { useMunicipality } from '../context/MunicipalityContext';
import { reportsGeneratorService } from '../services/reportsGeneratorService';
import { Step1TypeSelect } from '../components/reports/Step1TypeSelect';
import { Step2PeriodSelect } from '../components/reports/Step2PeriodSelect';
import { Step3SectionsSelect } from '../components/reports/Step3SectionsSelect';
import { Step4RecipientSelect } from '../components/reports/Step4RecipientSelect';
import { Step5Preview } from '../components/reports/Step5Preview';
import { Step6Export } from '../components/reports/Step6Export';
import { LoadingState } from '../components/common/LoadingState';
import { Button } from '../components/common/Button';
import { FileSpreadsheet, ChevronRight, ChevronLeft, Eye, Download, CheckCircle2 } from 'lucide-react';

export function GenerateReportPage() {
  const { selectedDistrict } = useMunicipality();
  const [currentStep, setCurrentStep] = useState(1);
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Estados del Wizard
  const [selectedType, setSelectedType] = useState('mensual');
  const [periodConfig, setPeriodConfig] = useState({
    month: 'Julio 2026',
    year: '2026',
    startDate: '2026-07-01',
    endDate: '2026-07-31',
    comparePrevious: true,
    includeAnnualAccumulated: false
  });
  const [selectedSections, setSelectedSections] = useState([
    'portada', 'resumen', 'indicadores', 'evolucion', 'territorial',
    'modalidades', 'sectores', 'alertas', 'patrones', 'gestion',
    'derivaciones', 'acciones', 'resultados', 'pendientes', 'recomendaciones'
  ]);
  const [recipientConfig, setRecipientConfig] = useState({
    recipientInstitution: 'Comité Distrital de Seguridad Ciudadana (CODISEC)',
    recipientName: '',
    author: 'Analista M. Gómez',
    area: 'Unidad de Inteligencia Extorsiva',
    classification: 'confidencial'
  });

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const data = await reportsGeneratorService.getReportData(selectedDistrict);
      setReportData(data);
      setLoading(false);
    }
    loadData();
  }, [selectedDistrict]);

  const steps = [
    { num: 1, name: 'Tipo' },
    { num: 2, name: 'Periodo' },
    { num: 3, name: 'Contenido' },
    { num: 4, name: 'Destinatario' },
    { num: 5, name: 'Vista Previa' },
    { num: 6, name: 'Exportar' }
  ];

  if (loading || !reportData) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingState message={`Consolidando datos de inteligencia de ${selectedDistrict}...`} />
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto flex flex-col gap-6">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2.5 text-[#0a113a] font-extrabold text-xl">
            <FileSpreadsheet className="w-6 h-6 text-indigo-600" />
            <h2>Generador de Reportes Institucionales — {selectedDistrict}</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Elaboración de documentos consolidados sobre denuncias, mapa de calor, alertas, patrones y derivaciones.
          </p>
        </div>
      </div>

      {/* Stepper Wizard Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center justify-between gap-2 overflow-x-auto">
        {steps.map((s) => (
          <div key={s.num} className="flex items-center gap-2 cursor-pointer" onClick={() => setCurrentStep(s.num)}>
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-extrabold transition-all ${
              currentStep === s.num
                ? 'bg-[#0a113a] text-white shadow-md'
                : (currentStep > s.num ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-400')
            }`}>
              {currentStep > s.num ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : s.num}
            </div>
            <span className={`text-xs font-bold whitespace-nowrap ${currentStep === s.num ? 'text-[#0a113a]' : 'text-slate-500'}`}>
              {s.name}
            </span>
            {s.num < 6 && <ChevronRight className="w-4 h-4 text-slate-300 mx-1 shrink-0" />}
          </div>
        ))}
      </div>

      {/* Wizard Content Body */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm min-h-[460px]">
        {currentStep === 1 && (
          <Step1TypeSelect selectedType={selectedType} onSelectType={(t) => setSelectedType(t)} />
        )}

        {currentStep === 2 && (
          <Step2PeriodSelect periodConfig={periodConfig} setPeriodConfig={setPeriodConfig} />
        )}

        {currentStep === 3 && (
          <Step3SectionsSelect selectedSections={selectedSections} setSelectedSections={setSelectedSections} />
        )}

        {currentStep === 4 && (
          <Step4RecipientSelect recipientConfig={recipientConfig} setRecipientConfig={setRecipientConfig} />
        )}

        {currentStep === 5 && (
          <Step5Preview
            reportData={reportData}
            periodConfig={periodConfig}
            recipientConfig={recipientConfig}
            selectedSections={selectedSections}
          />
        )}

        {currentStep === 6 && (
          <Step6Export
            reportData={reportData}
            periodConfig={periodConfig}
            recipientConfig={recipientConfig}
          />
        )}
      </div>

      {/* Stepper Action Controls */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center justify-between">
        <Button
          variant="secondary"
          disabled={currentStep === 1}
          onClick={() => setCurrentStep(prev => Math.max(prev - 1, 1))}
        >
          <ChevronLeft className="w-4 h-4 mr-1" />
          Anterior
        </Button>

        <div className="flex items-center gap-2">
          {currentStep < 5 && (
            <Button variant="outline" onClick={() => setCurrentStep(5)}>
              <Eye className="w-4 h-4 mr-1" />
              Vista Previa
            </Button>
          )}

          {currentStep < 6 ? (
            <Button variant="primary" onClick={() => setCurrentStep(prev => Math.min(prev + 1, 6))}>
              Siguiente
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          ) : (
            <Button variant="primary" onClick={() => setCurrentStep(1)}>
              Crear Nuevo Reporte
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
