import React from 'react';
import { CheckSquare, Square } from 'lucide-react';
import { Button } from '../common/Button';

export function Step3SectionsSelect({ selectedSections, setSelectedSections }) {
  const sections = [
    { id: 'portada', label: '1. Portada institucional con clasificación' },
    { id: 'resumen', label: '2. Resumen ejecutivo y principales conclusiones' },
    { id: 'indicadores', label: '3. Indicadores generales y tiempos de atención' },
    { id: 'evolucion', label: '4. Evolución temporal semanal y picos de incidencia' },
    { id: 'territorial', label: '5. Análisis territorial (Mapa de calor y cuadrantes)' },
    { id: 'modalidades', label: '6. Modalidades de extorsión y variación' },
    { id: 'sectores', label: '7. Sectores y actividades afectadas (bodegas, transportistas)' },
    { id: 'alertas', label: '8. Alertas operativas relevantes activadas' },
    { id: 'patrones', label: '9. Patrones y recurrencias detectados' },
    { id: 'gestion', label: '10. Gestión de denuncias y estados' },
    { id: 'derivaciones', label: '11. Derivaciones institucionales (PNP / Fiscalía)' },
    { id: 'acciones', label: '12. Acciones municipales y patrullaje preventivo' },
    { id: 'resultados', label: '13. Resultados y avances logrados' },
    { id: 'pendientes', label: '14. Asuntos pendientes y derivaciones sin respuesta' },
    { id: 'recomendaciones', label: '15. Recomendaciones técnicas y estratégicas' },
  ];

  const handleToggle = (id) => {
    if (selectedSections.includes(id)) {
      setSelectedSections(selectedSections.filter(s => s !== id));
    } else {
      setSelectedSections([...selectedSections, id]);
    }
  };

  const handleSelectAll = () => {
    setSelectedSections(sections.map(s => s.id));
  };

  const handleDeselectAll = () => {
    setSelectedSections(['portada', 'resumen', 'indicadores', 'recomendaciones']);
  };

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-extrabold text-[#0a113a]">Paso 3: Selecciona las Secciones del Reporte</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Las 15 secciones recomendadas para el Reporte Mensual están seleccionadas por defecto.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleSelectAll}>
            Marcar todas
          </Button>
          <Button variant="secondary" size="sm" onClick={handleDeselectAll}>
            Mínimo recomendado
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {sections.map((sec) => {
          const isChecked = selectedSections.includes(sec.id);
          return (
            <div
              key={sec.id}
              onClick={() => handleToggle(sec.id)}
              className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-center gap-3 text-xs font-semibold ${
                isChecked
                  ? 'bg-white border-indigo-600 text-[#0a113a] shadow-sm'
                  : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-white'
              }`}
            >
              {isChecked ? (
                <CheckSquare className="w-4 h-4 text-indigo-600 shrink-0" />
              ) : (
                <Square className="w-4 h-4 text-slate-400 shrink-0" />
              )}
              <span>{sec.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
