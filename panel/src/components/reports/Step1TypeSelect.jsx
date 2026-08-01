import React from 'react';
import { Star, Calendar, FileText, BarChart3, ShieldCheck, Cpu, Settings } from 'lucide-react';
import { Badge } from '../common/Badge';

export function Step1TypeSelect({ selectedType, onSelectType }) {
  const types = [
    {
      id: 'mensual',
      isPrimary: true,
      title: 'Reporte mensual de extorsión',
      tag: 'RECOMENDADO PRINCIPAL',
      desc: 'Resumen institucional consolidado de denuncias, zonas críticas, modalidades, alertas, patrones y acciones desarrolladas durante el mes.',
      ext: '12-18 páginas',
      usage: 'Evaluación mensual para Alcaldía, Gerencia Municipal y CODISEC.',
      icon: Star,
      accent: 'border-2 border-indigo-600 bg-indigo-50/50 shadow-md'
    },
    {
      id: 'semanal',
      title: 'Reporte semanal operativo',
      desc: 'Resumen operativo de los últimos 7 días con enfoque en zonas críticas y alertas recientes.',
      ext: '4-6 páginas',
      usage: 'Reuniones semanales de coordinación de Serenazgo y Comisaría.',
      icon: Calendar,
      accent: 'border border-slate-200 hover:border-slate-300'
    },
    {
      id: 'avance',
      title: 'Reporte de avance acumulado',
      desc: 'Muestra la situación acumulada a la fecha y el progreso de atención de las denuncias registradas.',
      ext: '8-12 páginas',
      usage: 'Informes de progreso de gestión y cumplimiento de metas.',
      icon: BarChart3,
      accent: 'border border-slate-200 hover:border-slate-300'
    },
    {
      id: 'trimestral',
      title: 'Reporte trimestral comparativo',
      desc: 'Análisis comparativo de tres meses para evaluación de tendencias a mediano plazo.',
      ext: '15-22 páginas',
      usage: 'Planeamiento estratégico distrital e informes presupuestales.',
      icon: FileText,
      accent: 'border border-slate-200 hover:border-slate-300'
    },
    {
      id: 'ejecutivo',
      title: 'Reporte ejecutivo de alta dirección',
      desc: 'Versión ejecutiva de alto nivel enfocada exclusivamente en decisiones clave e indicadores macro.',
      ext: '2-3 páginas',
      usage: 'Alcaldía y despacho de alta dirección.',
      icon: ShieldCheck,
      accent: 'border border-slate-200 hover:border-slate-300'
    },
    {
      id: 'operativo',
      title: 'Reporte operativo detallado',
      desc: 'Versión extensa con detalle de expedientes, sectores de patrullaje y seguimiento de alertas.',
      ext: '10-15 páginas',
      usage: 'Seguridad Ciudadana, Serenazgo y equipo legal.',
      icon: Cpu,
      accent: 'border border-slate-200 hover:border-slate-300'
    },
    {
      id: 'personalizado',
      title: 'Reporte personalizado libre',
      desc: 'Permite seleccionar libremente el rango de fechas, filtros y secciones específicas.',
      ext: 'Ajustable',
      usage: 'Requerimientos específicos de auditoría o Fiscalía.',
      icon: Settings,
      accent: 'border border-slate-200 hover:border-slate-300'
    }
  ];

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h3 className="text-base font-extrabold text-[#0a113a]">Paso 1: Selecciona el Tipo de Reporte</h3>
        <p className="text-xs text-slate-500 mt-0.5">
          Elige el formato de documento institucional acorde con la audiencia y objetivo.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {types.map((t) => {
          const Icon = t.icon;
          const isSelected = selectedType === t.id;
          return (
            <div
              key={t.id}
              onClick={() => onSelectType(t.id)}
              className={`p-5 rounded-2xl cursor-pointer transition-all flex flex-col justify-between gap-3 relative ${
                isSelected ? 'border-2 border-indigo-600 bg-white ring-4 ring-indigo-50 shadow-lg' : t.accent
              }`}
            >
              {t.isPrimary && (
                <div className="absolute -top-3 right-4">
                  <Badge variant="primary" className="bg-indigo-600 text-white font-extrabold text-[10px] px-2.5 py-0.5 shadow-sm">
                    ⭐ RECOMENDADO
                  </Badge>
                </div>
              )}

              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2.5">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h4 className="font-extrabold text-sm text-[#0a113a] leading-snug">{t.title}</h4>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed mt-1">{t.desc}</p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-col gap-1 text-[11px] text-slate-500">
                <div><strong>Extensión:</strong> {t.ext}</div>
                <div><strong>Uso:</strong> {t.usage}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
