import React, { useState } from 'react';
import { Plus, Minus, LocateFixed, Layers, Sun, Moon, Map as MapIcon } from 'lucide-react';
import { cn } from '../../../utils/cn';

export function MapControls({
  onZoomIn,
  onZoomOut,
  onResetView,
  activeTheme = 'voyager',
  onThemeChange
}) {
  const [showThemeMenu, setShowThemeMenu] = useState(false);

  const themes = [
    { id: 'voyager', label: 'Mapa Claro', icon: Sun, desc: 'Carto Voyager' },
    { id: 'dark', label: 'Modo Oscuro', icon: Moon, desc: 'Carto Dark Matter' },
    { id: 'osm', label: 'Estándar OSM', icon: MapIcon, desc: 'OpenStreetMap' }
  ];

  return (
    <div className="absolute bottom-6 right-6 z-[500] flex flex-col items-end gap-2.5">
      {/* Selector desplegable de temas de mapa */}
      {showThemeMenu && (
        <div className="bg-white/95 backdrop-blur-md border border-slate-200/80 rounded-2xl p-2 shadow-xl flex flex-col gap-1 w-44 animate-in fade-in slide-in-from-bottom-2 duration-150">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 px-2 py-1">
            Estilo de mapa
          </span>
          {themes.map((t) => {
            const Icon = t.icon;
            const isActive = activeTheme === t.id;
            return (
              <button
                key={t.id}
                onClick={() => {
                  onThemeChange?.(t.id);
                  setShowThemeMenu(false);
                }}
                className={cn(
                  "flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left w-full",
                  isActive
                    ? "bg-[#EDF4FC] text-[#0B1E52] font-bold border border-[#DCE8F7]"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                )}
              >
                <Icon className={cn("w-4 h-4", isActive ? "text-[#123B7A]" : "text-slate-400")} />
                <div className="flex flex-col">
                  <span>{t.label}</span>
                  <span className="text-[9px] text-slate-400 font-normal">{t.desc}</span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Botones de control estilo mapcn / shadcn */}
      <div className="bg-white/95 backdrop-blur-md border border-slate-200/80 rounded-2xl p-1.5 shadow-lg flex flex-col gap-1">
        <button
          onClick={onZoomIn}
          className="p-2.5 text-slate-700 hover:text-[#0B1E52] hover:bg-[#EDF4FC] rounded-xl transition-all cursor-pointer active:scale-95"
          title="Acercar (Zoom +)"
          aria-label="Acercar mapa"
        >
          <Plus className="w-4 h-4" />
        </button>

        <button
          onClick={onZoomOut}
          className="p-2.5 text-slate-700 hover:text-[#0B1E52] hover:bg-[#EDF4FC] rounded-xl transition-all cursor-pointer active:scale-95"
          title="Alejar (Zoom -)"
          aria-label="Alejar mapa"
        >
          <Minus className="w-4 h-4" />
        </button>

        <div className="w-full h-px bg-slate-200/80 my-0.5" />

        <button
          onClick={onResetView}
          className="p-2.5 text-slate-700 hover:text-[#0B1E52] hover:bg-[#EDF4FC] rounded-xl transition-all cursor-pointer active:scale-95"
          title="Centrar en el distrito"
          aria-label="Re-centrar mapa"
        >
          <LocateFixed className="w-4 h-4 text-[#123B7A]" />
        </button>

        <button
          onClick={() => setShowThemeMenu(!showThemeMenu)}
          className={cn(
            "p-2.5 rounded-xl transition-all cursor-pointer active:scale-95",
            showThemeMenu
              ? "bg-[#EDF4FC] text-[#123B7A]"
              : "text-slate-700 hover:text-[#0B1E52] hover:bg-[#EDF4FC]"
          )}
          title="Cambiar capa de mapa"
          aria-label="Cambiar estilo de mapa"
        >
          <Layers className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
