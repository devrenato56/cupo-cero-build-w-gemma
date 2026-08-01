import React from 'react';
import { useMunicipality } from '../../context/MunicipalityContext';
import { useFilters } from '../../context/FiltersContext';
import { useAuth } from '../../context/AuthContext';
import { distritosOrdenados } from '../../utils/constants';
import { Building2, Calendar, ShieldAlert, LogOut, User } from 'lucide-react';

export function Topbar() {
  const { selectedDistrict } = useMunicipality();
  const { dateRange, setDateRange } = useFilters();
  const { user, logout } = useAuth();

  return (
    <header className="bg-white border-b border-[#D8E1EE] px-6 py-3 flex flex-col gap-2 z-10">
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
          <div className="flex items-center gap-2 bg-[#EDF4FC] border border-[#DCE8F7] px-3 py-1.5 rounded-xl shadow-2xs text-[#111B3A]">
            <Building2 className="w-4 h-4 text-[#123B7A] shrink-0" />
            <span className="text-xs font-extrabold tracking-tight">
              Municipalidad de {selectedDistrict}
            </span>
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
            <div className="w-8 h-8 rounded-xl bg-[#EDF4FC] text-[#0B1E52] border border-[#DCE8F7] flex items-center justify-center font-bold text-xs" title={user?.district || selectedDistrict}>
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
