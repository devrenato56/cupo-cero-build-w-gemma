import React from 'react';
import { Inbox } from 'lucide-react';

export function EmptyState({ title = 'Sin datos registrados', description = 'No se encontraron resultados para la selección actual.' }) {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center bg-slate-50 border border-dashed border-slate-200 rounded-xl gap-2">
      <Inbox className="w-10 h-10 text-slate-300" />
      <h3 className="text-sm font-semibold text-slate-700">{title}</h3>
      <p className="text-xs text-slate-400 max-w-sm">{description}</p>
    </div>
  );
}
