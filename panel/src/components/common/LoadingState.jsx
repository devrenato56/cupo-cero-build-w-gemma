import React from 'react';
import { Loader2 } from 'lucide-react';

export function LoadingState({ message = 'Cargando información...' }) {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center gap-3">
      <Loader2 className="w-8 h-8 text-[#0a113a] animate-spin" />
      <p className="text-sm font-medium text-slate-500">{message}</p>
    </div>
  );
}
