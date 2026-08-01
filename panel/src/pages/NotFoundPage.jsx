import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-6 text-center">
      <div className="bg-white border border-slate-200 rounded-3xl p-10 max-w-md shadow-xl flex flex-col items-center gap-4">
        <div className="w-16 h-16 bg-rose-50 border border-rose-200 rounded-2xl flex items-center justify-center text-rose-600">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <h1 className="text-4xl font-extrabold text-[#0a113a]">404</h1>
        <h2 className="text-lg font-bold text-slate-800">Página no encontrada</h2>

        <p className="text-xs text-slate-500 leading-relaxed">
          La ruta ingresada no existe o no tienes permisos suficientes para acceder a ella dentro del Panel CODISEC.
        </p>

        <button
          onClick={() => navigate('/mapa')}
          className="mt-2 inline-flex items-center gap-2 bg-[#0a113a] hover:bg-[#1e2e92] text-white font-bold text-sm px-6 py-3 rounded-xl shadow-md transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver al Mapa Principal
        </button>
      </div>
    </div>
  );
}
