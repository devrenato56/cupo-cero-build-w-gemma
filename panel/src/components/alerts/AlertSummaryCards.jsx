import React from 'react';
import { AlertCircle, AlertTriangle, Clock, CheckCircle2 } from 'lucide-react';

export function AlertSummaryCards({ alerts = [] }) {
  const activas = alerts.filter(a => a.estado !== 'atendida' && a.estado !== 'descartada').length;
  const criticas = alerts.filter(a => a.nivel === 'critica' && a.estado !== 'atendida').length;
  const nuevas24h = alerts.filter(a => a.estado === 'nueva').length;
  const atendidasSemana = alerts.filter(a => a.estado === 'atendida').length;

  const cards = [
    {
      title: 'Alertas Activas',
      value: activas,
      change: '+15%',
      isUp: true,
      icon: AlertCircle,
      color: 'text-[#123B7A]',
      bg: 'bg-[#EDF4FC] border-[#DCE8F7]'
    },
    {
      title: 'Alertas Críticas',
      value: criticas,
      change: '+25%',
      isUp: true,
      icon: AlertTriangle,
      color: 'text-rose-600',
      bg: 'bg-rose-50 border-rose-200'
    },
    {
      title: 'Nuevas (Últimas 24h)',
      value: nuevas24h,
      change: '+8%',
      isUp: true,
      icon: Clock,
      color: 'text-[#4D78B8]',
      bg: 'bg-[#EDF4FC] border-[#DCE8F7]'
    },
    {
      title: 'Atendidas esta semana',
      value: atendidasSemana,
      change: '+40%',
      isUp: false,
      icon: CheckCircle2,
      color: 'text-emerald-700',
      bg: 'bg-emerald-50 border-emerald-200'
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((c, i) => {
        const Icon = c.icon;
        return (
          <div key={i} className="bg-white border border-[#D8E1EE] rounded-2xl p-4 shadow-2xs flex items-center justify-between">
            <div className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-[#52627C]">{c.title}</span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-[#0B1E52]">{c.value}</span>
                <span className={`text-[11px] font-bold px-1.5 py-0.5 rounded ${c.isUp ? 'bg-[#EDF4FC] text-[#123B7A]' : 'bg-emerald-50 text-emerald-700'}`}>
                  {c.change}
                </span>
              </div>
            </div>
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center border ${c.bg} ${c.color}`}>
              <Icon className="w-5 h-5" />
            </div>
          </div>
        );
      })}
    </div>
  );
}
