import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { distritosOrdenados } from '../utils/constants';
import { Shield, ShieldAlert } from 'lucide-react';

export function LoginPage() {
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuth();
  const [district, setDistrict] = useState('San Juan de Lurigancho');
  const [credential, setCredential] = useState('');
  const [error, setError] = useState('');

  if (isAuthenticated) {
    navigate('/mapa', { replace: true });
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    try {
      login(district, credential);
      navigate('/mapa');
    } catch (err) {
      setError(err.message || 'Credencial no válida.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F7FB] flex flex-col justify-between">
      {/* Permanent synthetic notice banner (RF-32) - Soft neutral blue style */}
      <div className="bg-[#EDF4FC] border-b border-[#D8E1EE] text-[#52627C] text-xs py-2 px-4 text-center font-medium flex items-center justify-center gap-2">
        <ShieldAlert className="w-4 h-4 text-[#123B7A] shrink-0" />
        <span>
          <strong>Datos sintéticos de demostración:</strong> Información agregada y anonimizada. Ningún dato identifica a una víctima real.
        </span>
      </div>

      <main className="flex-1 flex items-center justify-center p-6">
        <form onSubmit={handleSubmit} className="w-full max-w-md bg-white border border-[#D8E1EE] rounded-3xl p-8 shadow-xl flex flex-col gap-4">
          <div className="flex items-center gap-3 text-[#0B1E52]">
            <div className="w-10 h-10 rounded-xl bg-[#0B1E52] text-white flex items-center justify-center shadow-sm">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <span className="font-black text-lg text-[#0B1E52] leading-none block">Cupo Cero</span>
              <span className="text-xs font-semibold text-[#52627C]">Inteligencia Municipal</span>
            </div>
          </div>

          <div className="mt-2">
            <h1 className="text-2xl font-black text-[#0B1E52]">Panel CODISEC</h1>
            <p className="text-xs text-[#52627C] font-medium leading-relaxed mt-1">
              Acceso institucional para comités distritales de seguridad ciudadana.
            </p>
          </div>

          <div className="flex flex-col gap-1 mt-2">
            <label className="text-xs font-bold text-[#111B3A]">Municipalidad / Distrito</label>
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="bg-[#EDF4FC] border border-[#D8E1EE] text-[#111B3A] text-sm font-semibold rounded-xl p-3 focus:outline-none focus:border-[#2459A9] cursor-pointer"
            >
              {distritosOrdenados().map((d) => (
                <option key={d} value={d}>
                  Municipalidad de {d}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-bold text-[#111B3A]">Credencial asignada</label>
            <input
              type="password"
              required
              placeholder="Credencial de tu municipalidad"
              value={credential}
              onChange={(e) => setCredential(e.target.value)}
              className="bg-[#EDF4FC] border border-[#D8E1EE] text-[#111B3A] text-sm font-semibold rounded-xl p-3 focus:outline-none focus:border-[#2459A9]"
            />
          </div>

          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs p-3 rounded-xl font-bold">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full mt-3 bg-[#0B1E52] hover:bg-[#07143B] text-white font-extrabold text-sm py-3.5 rounded-xl shadow-md transition-all cursor-pointer"
          >
            Entrar al panel
          </button>

          <p className="text-[11px] text-[#52627C] mt-2 leading-relaxed text-center">
            Demostración oficial: la credencial asignada es <code className="bg-[#EDF4FC] border border-[#DCE8F7] px-1.5 py-0.5 rounded text-[#0B1E52] font-mono font-bold">codisec2026</code>.
          </p>
        </form>
      </main>
    </div>
  );
}
