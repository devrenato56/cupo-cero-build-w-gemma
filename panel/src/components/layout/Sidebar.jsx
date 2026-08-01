import React from 'react';
import { NavLink as RouterNavLink } from 'react-router-dom';
import { Shield, Map, Bell, Activity, FileText, FileSpreadsheet } from 'lucide-react';

export function Sidebar() {
  const navItems = [
    { to: '/mapa', label: 'Mapa de calor', icon: Map },
    { to: '/alertas', label: 'Alertas', icon: Bell },
    { to: '/patrones', label: 'Patrones y recurrencias', icon: Activity },
    { to: '/reportes', label: 'Denuncias', icon: FileText },
    { to: '/generar-reporte', label: 'Generar reporte', icon: FileSpreadsheet },
  ];

  return (
    <aside className="w-60 min-w-[240px] bg-white border-r border-[#D8E1EE] flex flex-col p-5 z-20">
      {/* Brand Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-[#0B1E52] text-white flex items-center justify-center shadow-sm">
          <Shield className="w-6 h-6" />
        </div>
        <div className="flex flex-col">
          <span className="font-extrabold text-sm text-[#0B1E52] leading-tight">Inteligencia Municipal</span>
          <span className="text-[11px] text-[#52627C] font-semibold">Unidad de Extorsión</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-1.5 flex-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <RouterNavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-[#EDF4FC] text-[#0B1E52] font-extrabold border-l-4 border-[#123B7A] shadow-2xs'
                    : 'text-[#52627C] hover:bg-[#EDF4FC] hover:text-[#0B1E52]'
                }`
              }
            >
              <Icon className="w-5 h-5 text-[#4D78B8]" />
              <span>{item.label}</span>
            </RouterNavLink>
          );
        })}
      </nav>

      {/* Legal Footer */}
      <div className="pt-4 border-t border-[#D8E1EE]">
        <p className="text-[11px] text-[#52627C] leading-relaxed">
          <strong className="text-[#111B3A]">Aviso de Privacidad:</strong> Clasificado bajo Ley N.º 29733. Uso oficial exclusivo.
        </p>
      </div>
    </aside>
  );
}
