import React from 'react';
import { FileText, Clock, ShieldAlert, Activity, Share2, CheckCircle2, Timer } from 'lucide-react';

export function ComplaintSummaryCards({ complaints = [] }) {
  const total = complaints.length;
  const pendientes = complaints.filter(c => c.estado === 'Pendiente de validación' || c.estado === 'Recibida').length;
  const criticas = complaints.filter(c => c.riesgo === 'critico' || c.riesgo === 'Alto' || c.riesgo === 'Crítico').length;
  const enSeguimiento = complaints.filter(c => c.estado === 'En seguimiento' || c.estado === 'En investigación' || c.estado === 'En análisis').length;
  const derivadas = complaints.filter(c => c.estado === 'Derivada PNP' || c.estado === 'Derivado PNP' || c.derivacionEntity).length;
  const cerradas = complaints.filter(c => c.estado === 'Resuelto' || c.estado === 'Atendida' || c.estado === 'Cerrada').length;
  const tiempoPromedio = '1.8 hrs';

  const cards = [
    {
      title: 'Total Recibidas',
      value: total,
      sub: 'Acumulado distrito',
      icon: FileText,
      color: 'text-[#0a113a]',
      bg: 'bg-slate-100 border-slate-300'
    },
    {
      title: 'Pendientes Validación',
      value: pendientes,
      sub: 'Requieren revisión',
      icon: Clock,
      color: 'text-amber-600',
      bg: 'bg-amber-50 border-amber-200'
    },
    {
      title: 'Riesgo Crítico',
      value: criticas,
      sub: 'Prioridad inmediata',
      icon: ShieldAlert,
      color: 'text-rose-600',
      bg: 'bg-rose-50 border-rose-200'
    },
    {
      title: 'En Seguimiento',
      value: enSeguimiento,
      sub: 'En atención activa',
      icon: Activity,
      color: 'text-indigo-600',
      bg: 'bg-indigo-50 border-indigo-200'
    },
    {
      title: 'Derivadas PNP / Fiscalía',
      value: derivadas,
      sub: 'Trámite externo',
      icon: Share2,
      color: 'text-purple-600',
      bg: 'bg-purple-50 border-purple-200'
    },
    {
      title: 'Atendidas / Cerradas',
      value: cerradas,
      sub: 'Casos concluidos',
      icon: CheckCircle2,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50 border-emerald-200'
    },
    {
      title: 'Tiempo Prom. Atención',
      value: tiempoPromedio,
      sub: 'Respuesta municipal',
      icon: Timer,
      color: 'text-blue-600',
      bg: 'bg-blue-50 border-blue-200'
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
      {cards.map((c, i) => {
        const Icon = c.icon;
        return (
          <div key={i} className="bg-white border border-slate-200 rounded-2xl p-3.5 shadow-sm flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold text-slate-500">{c.title}</span>
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center border ${c.bg} ${c.color}`}>
                <Icon className="w-3.5 h-3.5" />
              </div>
            </div>
            <div>
              <span className="text-xl font-extrabold text-[#0a113a] block">{c.value}</span>
              <span className="text-[9px] font-bold text-slate-400">{c.sub}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
