import React from 'react';
import { Activity, ShieldAlert, Sparkles, Network, Eye } from 'lucide-react';

export function PatternSummaryCards({ patterns = [] }) {
  const activos = patterns.filter(p => p.estado !== 'cerrado' && p.estado !== 'descartado').length;
  const riesgoAlto = patterns.filter(p => p.riesgo === 'critico' || p.riesgo === 'alto').length;
  const nuevos = patterns.filter(p => p.estado === 'nuevo' || p.estado === 'en_revision').length;
  const denunciasRelacionadas = patterns.reduce((sum, p) => sum + (p.denunciasVinculadas || 0), 0);
  const enRevision = patterns.filter(p => p.estado === 'en_revision').length;

  const cards = [
    {
      title: 'Patrones Activos',
      value: activos,
      change: '+2 este mes',
      icon: Activity,
      color: 'text-indigo-600',
      bg: 'bg-indigo-50 border-indigo-200'
    },
    {
      title: 'Riesgo Alto / Crítico',
      value: riesgoAlto,
      change: 'Prioridad 1',
      icon: ShieldAlert,
      color: 'text-rose-600',
      bg: 'bg-rose-50 border-rose-200'
    },
    {
      title: 'Nuevos Detectados',
      value: nuevos,
      change: 'Últimos 7 días',
      icon: Sparkles,
      color: 'text-amber-600',
      bg: 'bg-amber-50 border-amber-200'
    },
    {
      title: 'Denuncias Vinculadas',
      value: denunciasRelacionadas,
      change: 'Acumuladas',
      icon: Network,
      color: 'text-[#0a113a]',
      bg: 'bg-slate-100 border-slate-300'
    },
    {
      title: 'Patrones en Revisión',
      value: enRevision,
      change: 'En evaluación',
      icon: Eye,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50 border-emerald-200'
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
      {cards.map((c, i) => {
        const Icon = c.icon;
        return (
          <div key={i} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center justify-between">
            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-semibold text-slate-500">{c.title}</span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-extrabold text-[#0a113a]">{c.value}</span>
                <span className="text-[10px] font-bold text-slate-400">{c.change}</span>
              </div>
            </div>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${c.bg} ${c.color}`}>
              <Icon className="w-5 h-5" />
            </div>
          </div>
        );
      })}
    </div>
  );
}
