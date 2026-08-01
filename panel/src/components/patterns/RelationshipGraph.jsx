import React, { useState } from 'react';
import { Network, Phone, CreditCard, MapPin, FileText, AlertTriangle } from 'lucide-react';

export function RelationshipGraph({ patterns = [], onSelectPattern }) {
  const [selectedNode, setSelectedNode] = useState(null);

  if (!patterns || patterns.length === 0) return null;

  const currentPattern = selectedNode?.pattern || patterns[0];

  // Coordenadas calculadas para la red de nodos
  const center = { x: 350, y: 220 };
  const nodeRadius = 26;

  const connectedNodes = [
    { id: 'tel1', label: currentPattern.coincidencias?.telefonos?.[0] || '*** *** 4821', type: 'telefono', icon: Phone, x: 160, y: 110, color: '#ef4444' },
    { id: 'acc1', label: currentPattern.coincidencias?.cuentas?.[0] || 'YAPE **** 7392', type: 'cuenta', icon: CreditCard, x: 540, y: 110, color: '#8b5cf6' },
    { id: 'sec1', label: currentPattern.sectores?.[0] || 'Mercado Central', type: 'sector', icon: MapPin, x: 160, y: 330, color: '#3b82f6' },
    { id: 'sec2', label: currentPattern.sectores?.[1] || 'Av. Comercial', type: 'sector', icon: MapPin, x: 540, y: 330, color: '#10b981' },
    { id: 'exp1', label: 'EXP-2026-1002', type: 'expediente', icon: FileText, x: 350, y: 70, color: '#64748b' },
    { id: 'exp2', label: 'EXP-2026-1005', type: 'expediente', icon: FileText, x: 350, y: 370, color: '#64748b' },
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col gap-4">
      {/* Header del Grafo */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
            <Network className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-base text-[#0a113a]">Red de Relaciones del Patrón</h3>
            <p className="text-xs text-slate-500">Visualización interactiva de conexiones entre teléfonos, cuentas y denuncias.</p>
          </div>
        </div>

        {/* Selector de Patrón a Inspeccionar */}
        <select
          value={currentPattern.id}
          onChange={(e) => {
            const p = patterns.find(item => item.id === e.target.value);
            if (p) setSelectedNode({ pattern: p });
          }}
          className="bg-slate-50 border border-slate-200 text-slate-800 text-xs font-bold rounded-xl px-3 py-2 outline-none cursor-pointer"
        >
          {patterns.map((p) => (
            <option key={p.id} value={p.id}>
              {p.id} — {p.titulo}
            </option>
          ))}
        </select>
      </div>

      {/* SVG Canvas del Grafo */}
      <div className="relative w-full h-[440px] bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden flex items-center justify-center">
        <svg className="w-full h-full" viewBox="0 0 700 440">
          {/* Líneas de conexión */}
          {connectedNodes.map((node) => (
            <line
              key={`line-${node.id}`}
              x1={center.x}
              y1={center.y}
              x2={node.x}
              y2={node.y}
              stroke="#cbd5e1"
              strokeWidth="2"
              strokeDasharray="4, 4"
            />
          ))}

          {/* Nodo Central (Patrón) */}
          <g className="cursor-pointer" onClick={() => onSelectPattern(currentPattern)}>
            <circle cx={center.x} cy={center.y} r="42" fill="#0a113a" className="drop-shadow-lg" />
            <circle cx={center.x} cy={center.y} r="38" fill="#1e2e92" />
            <text x={center.x} y={center.y - 4} textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="bold">
              {currentPattern.id}
            </text>
            <text x={center.x} y={center.y + 12} textAnchor="middle" fill="#93c5fd" fontSize="9" fontWeight="600">
              Patrón Central
            </text>
          </g>

          {/* Nodos Conectados */}
          {connectedNodes.map((node) => {
            const Icon = node.icon;
            return (
              <g
                key={node.id}
                className="cursor-pointer transition-all hover:scale-105"
                onClick={() => setSelectedNode({ node, pattern: currentPattern })}
              >
                <circle cx={node.x} cy={node.y} r={nodeRadius} fill="#ffffff" stroke={node.color} strokeWidth="3" className="shadow-md" />
                <foreignObject x={node.x - 12} y={node.y - 12} width="24" height="24">
                  <div style={{ color: node.color, display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                    <Icon className="w-4 h-4" />
                  </div>
                </foreignObject>
                <rect x={node.x - 55} y={node.y + 32} width="110" height="20" rx="6" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1" />
                <text x={node.x} y={node.y + 45} textAnchor="middle" fill="#1e293b" fontSize="9" fontWeight="bold">
                  {node.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Pie Informativo */}
      <div className="flex items-center justify-between text-xs text-slate-500 px-2">
        <span className="flex items-center gap-1.5 font-medium">
          <AlertTriangle className="w-4 h-4 text-amber-500" />
          Haz clic en el nodo central para ver el análisis completo del patrón.
        </span>
        <button
          onClick={() => onSelectPattern(currentPattern)}
          className="font-bold text-indigo-600 hover:underline cursor-pointer"
        >
          Ver Detalle del Patrón
        </button>
      </div>
    </div>
  );
}
