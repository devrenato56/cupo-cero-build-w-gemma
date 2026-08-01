import React from 'react';
import { useMunicipality } from '../../context/MunicipalityContext';
import { useFilters } from '../../context/FiltersContext';
import { useAuth } from '../../context/AuthContext';
import { distritosOrdenados } from '../../utils/constants';
import { Building2, Calendar, ShieldAlert, LogOut, User } from 'lucide-react';

export function Topbar() {
  const { selectedDistrict, setSelectedDistrict } = useMunicipality();
  const { dateRange, setDateRange } = useFilters();
  const { user, logout } = useAuth();

  return (
    <header className="bg-white border-b border-[#D8E1EE] px-6 py-3.5 flex flex-col gap-2 z-10">
      {/* Banner discreto de Datos Sintéticos */}
      <div className="bg-[#EDF4FC] border border-[#D8E1EE] text-[#52627C] text-[11px] font-medium px-3.5 py-1 rounded-xl flex items-center justify-between shadow-2xs">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-3.5 h-3.5 text-[#123B7A] shrink-0" />
          <span>
            <strong>Demostración de Inteligencia Municipal:</strong> Información sintética agregada y anonimizada de denuncias en {selectedDistrict}.
          </span>
        </div>
        <span className="text-[10px] text-[#4D78B8] font-bold uppercase tracking-wider">Ley N.º 29733 Compliant</span>
      </div>

      {/* Main Controls Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-black text-[#0B1E52] tracking-tight">Panel Municipal de Extorsión</h1>
          <span className="bg-[#EDF4FC] text-[#123B7A] text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border border-[#DCE8F7]">
            CODISEC 2026
          </span>
        </div>

        {/* Municipality and Date Selectors */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white border border-[#D8E1EE] px-3 py-1.5 rounded-xl shadow-2xs hover:border-[#4D78B8] transition-colors">
            <Building2 className="w-4 h-4 text-[#4D78B8]" />
            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="bg-transparent text-xs font-bold text-[#111B3A] outline-none cursor-pointer"
            >
              {distritosOrdenados().map((muni) => (
                <option key={muni} value={muni}>
                  {muni}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 bg-white border border-[#D8E1EE] px-3 py-1.5 rounded-xl shadow-2xs hover:border-[#4D78B8] transition-colors">
            <Calendar className="w-4 h-4 text-[#4D78B8]" />
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="bg-transparent text-xs font-bold text-[#111B3A] outline-none cursor-pointer"
            >
              <option value="ultimos_7_dias">Últimos 7 días</option>
              <option value="ultimos_30_dias">Últimos 30 días</option>
              <option value="este_mes">Este mes (Julio 2026)</option>
              <option value="trimestre">Este trimestre</option>
            </select>
          </div>

          {/* User badge and logout */}
          <div className="flex items-center gap-2 pl-2 border-l border-[#D8E1EE]">
            <div className="w-8 h-8 rounded-xl bg-[#EDF4FC] text-[#0B1E52] border border-[#DCE8F7] flex items-center justify-center font-bold text-xs" title={user?.district}>
              <User className="w-4 h-4" />
            </div>
            <button
              onClick={logout}
              className="p-1.5 text-[#52627C] hover:text-[#0B1E52] hover:bg-[#EDF4FC] rounded-lg transition-colors cursor-pointer"
              title="Cerrar sesión"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
