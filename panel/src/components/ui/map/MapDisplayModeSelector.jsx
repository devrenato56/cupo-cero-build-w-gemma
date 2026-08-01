import React from 'react';
import { Sparkles, Flame, Layers, CircleDot } from 'lucide-react';
import { cn } from '../../../utils/cn';

export function MapDisplayModeSelector({ displayMode = 'auto', onChangeMode, currentZoom = 13 }) {
  const modes = [
    { id: 'auto', label: 'Automático', icon: Sparkles, desc: 'Cambio progresivo según zoom' },
    { id: 'heatmap', label: 'Mapa de Calor', icon: Flame, desc: 'Ver densidad general' },
    { id: 'clusters', label: 'Clústeres', icon: Layers, desc: 'Ver grupos de denuncias' },
    { id: 'points', label: 'Puntos', icon: CircleDot, desc: 'Ver denuncias individuales' },
  ];

  return (
    <div className="absolute top-4 right-5 z-[500] flex flex-col items-end gap-1.5">
      <div className="bg-white/95 backdrop-blur-md border border-slate-200/80 rounded-2xl p-1 shadow-lg flex items-center gap-1">
        <span className="text-[11px] font-black text-[#0B1E52] px-2.5 py-1">
          Visualización:
        </span>
        {modes.map((m) => {
          const Icon = m.icon;
          const isActive = displayMode === m.id;
          return (
            <button
              key={m.id}
              onClick={() => onChangeMode?.(m.id)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer",
                isActive
                  ? "bg-[#0B1E52] text-white shadow-sm"
                  : "text-slate-600 hover:bg-[#EDF4FC] hover:text-[#0B1E52]"
              )}
              title={m.desc}
            >
              <Icon className={cn("w-3.5 h-3.5", isActive ? "text-amber-400" : "text-slate-400")} />
              <span>{m.label}</span>
            </button>
          );
        })}
      </div>

      {displayMode === 'points' && currentZoom < 14.5 && (
        <div className="bg-amber-50 border border-amber-200 text-amber-900 text-[11px] font-bold px-3 py-1 rounded-xl shadow-md animate-in fade-in duration-200">
          ⚠️ Acerca el mapa para visualizar las denuncias individuales.
        </div>
      )}
    </div>
  );
}
