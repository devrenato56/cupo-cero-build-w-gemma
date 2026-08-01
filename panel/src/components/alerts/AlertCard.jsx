import React from 'react';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { MapPin, Clock, FileText, ChevronRight } from 'lucide-react';

export function AlertCard({ alert, onSelect, onGoToMap, onStatusChange, onGeneratePress }) {
  // Borde superior sutil de 3px para prioridad crítica o alta
  const priorityAccents = {
    critica: 'border-t-4 border-t-rose-600 border-[#D8E1EE] bg-white shadow-2xs',
    alta: 'border-t-4 border-t-amber-500 border-[#D8E1EE] bg-white shadow-2xs',
    media: 'border-t-4 border-t-[#4D78B8] border-[#D8E1EE] bg-white shadow-2xs',
    baja: 'border-t-4 border-t-[#DCE8F7] border-[#D8E1EE] bg-white shadow-2xs'
  };

  const priorityBadges = {
    critica: <Badge variant="danger">CRÍTICA</Badge>,
    alta: <Badge variant="warning">ALTA</Badge>,
    media: <Badge variant="primary">MEDIA</Badge>,
    baja: <Badge variant="secondary">BAJA</Badge>
  };

  const statusBadges = {
    nueva: <span className="bg-[#EDF4FC] text-[#2459A9] text-[10px] font-extrabold px-2 py-0.5 rounded-full border border-[#DCE8F7] uppercase">Nueva</span>,
    en_revision: <span className="bg-[#EDF4FC] text-[#4D78B8] text-[10px] font-extrabold px-2 py-0.5 rounded-full border border-[#DCE8F7] uppercase">En revisión</span>,
    asignada: <span className="bg-[#EDF4FC] text-[#0B1E52] text-[10px] font-extrabold px-2 py-0.5 rounded-full border border-[#DCE8F7] uppercase">Asignada</span>,
    en_atencion: <span className="bg-[#EDF4FC] text-[#123B7A] text-[10px] font-extrabold px-2 py-0.5 rounded-full border border-[#DCE8F7] uppercase">En atención</span>,
    atendida: <span className="bg-emerald-50 text-emerald-800 text-[10px] font-extrabold px-2 py-0.5 rounded-full border border-emerald-200 uppercase">Atendida</span>,
    descartada: <span className="bg-slate-100 text-slate-600 text-[10px] font-extrabold px-2 py-0.5 rounded-full border border-slate-200 uppercase">Descartada</span>
  };

  const typeLabels = {
    incremento: 'Aumento inusual',
    nueva_zona: 'Nueva zona crítica',
    numero_recurrente: 'Número telefónico',
    mensajes_similares: 'Patrón de amenaza',
    sector_ataque: 'Sector en riesgo',
    infraestructura_sensible: 'Entorno sensible'
  };

  return (
    <div className={`rounded-2xl p-5 hover:shadow-md transition-all flex flex-col justify-between gap-4 ${priorityAccents[alert.nivel] || priorityAccents.media}`}>
      {/* Encabezado de la Tarjeta */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {priorityBadges[alert.nivel]}
            <span className="text-[11px] font-bold text-[#0B1E52] bg-[#EDF4FC] px-2.5 py-0.5 rounded-md border border-[#DCE8F7]">
              {typeLabels[alert.tipo] || alert.tipo}
            </span>
          </div>
          {statusBadges[alert.estado] || statusBadges.nueva}
        </div>

        <h3 className="font-extrabold text-base text-[#0B1E52] leading-snug mt-1">{alert.titulo}</h3>

        <p className="text-xs text-[#52627C] leading-relaxed line-clamp-2">
          {alert.descripcion}
        </p>

        {/* Bloque de Métricas Rediseñado en Azul Institucional */}
        <div className="grid grid-cols-3 gap-2 bg-[#EDF4FC] border border-[#D8E1EE] p-2.5 rounded-xl text-center my-1">
          <div>
            <span className="text-[10px] text-[#52627C] font-semibold uppercase block">Denuncias</span>
            <span className="text-sm font-extrabold text-[#0B1E52]">{alert.denunciasVinculadas}</span>
          </div>
          {/* Una alerta derivada de aportes reales no tiene tendencia ni
              confianza: no hay motor de detección detrás, hay una coincidencia
              de hashes contada en el servidor. Antes salían como "+null%". */}
          <div>
            <span className="text-[10px] text-[#52627C] font-semibold uppercase block">Tendencia</span>
            <span className="text-sm font-extrabold text-[#0B1E52]">
              {typeof alert.variacion === 'number' ? `+${alert.variacion}%` : '—'}
            </span>
          </div>
          <div>
            <span className="text-[10px] text-[#52627C] font-semibold uppercase block">Confianza</span>
            <span className="text-sm font-extrabold text-[#123B7A]">
              {typeof alert.confianza === 'number' ? `${alert.confianza}%` : '—'}
            </span>
          </div>
        </div>

        {/* Ubicación y tiempo */}
        <div className="flex items-center justify-between text-xs text-[#52627C] pt-1">
          <span className="flex items-center gap-1 font-semibold text-[#111B3A]">
            <MapPin className="w-3.5 h-3.5 text-[#4D78B8]" />
            {alert.sector}
          </span>
          <span className="flex items-center gap-1 text-[#52627C]">
            <Clock className="w-3.5 h-3.5 text-[#4D78B8]" />
            {alert.fechaDeteccion}
          </span>
        </div>

        {/* Bloque Institucional de Acción Recomendada en Azul #EDF4FC */}
        <div className="bg-[#EDF4FC] border border-[#DCE8F7] p-3 rounded-xl text-xs text-[#111B3A] mt-1">
          <strong className="block text-[11px] font-bold text-[#0B1E52] uppercase mb-0.5">Acción Recomendada:</strong>
          <span className="text-[#52627C] font-medium leading-relaxed">{alert.accionRecomendada}</span>
        </div>
      </div>

      {/* Botones de Acción */}
      <div className="flex flex-col gap-2 pt-3 border-t border-[#D8E1EE]">
        <div className="flex items-center gap-2">
          <Button
            variant="primary"
            size="sm"
            className="flex-1 text-xs"
            onClick={() => onGoToMap(alert)}
          >
            <MapPin className="w-3.5 h-3.5 mr-1" />
            Ver en el mapa
          </Button>

          <Button
            variant="secondary"
            size="sm"
            className="flex-1 text-xs"
            onClick={() => onSelect(alert)}
          >
            Ver detalle
            <ChevronRight className="w-3.5 h-3.5 ml-1" />
          </Button>
        </div>

        <div className="flex items-center justify-between gap-2">
          <button
            onClick={() => onGeneratePress(alert)}
            className="text-xs font-bold text-[#123B7A] hover:text-[#0B1E52] flex items-center gap-1 p-1 hover:underline cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-[#4D78B8]" />
            Generar comunicado
          </button>

          <select
            value={alert.estado}
            onChange={(e) => onStatusChange(alert.id, e.target.value)}
            className="bg-[#EDF4FC] text-xs font-bold text-[#0B1E52] rounded-lg px-2 py-1 border border-[#DCE8F7] outline-none cursor-pointer"
          >
            <option value="nueva">Estado: Nueva</option>
            <option value="en_revision">En revisión</option>
            <option value="asignada">Asignada</option>
            <option value="en_atencion">En atención</option>
            <option value="atendida">Marcar Atendida</option>
            <option value="descartada">Descartar</option>
          </select>
        </div>
      </div>
    </div>
  );
}
