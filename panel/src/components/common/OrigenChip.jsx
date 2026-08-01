import React from 'react';

/*
  Distingue de un vistazo un aporte real de un caso de demostración.

  Va pegado al código del expediente y no en una leyenda al pie, porque la
  pregunta "¿esto pasó de verdad?" se hace mirando una fila concreta, no la
  pantalla completa.
*/
export function OrigenChip({ origen }) {
  if (origen === 'real') {
    return (
      <span
        className="inline-flex items-center px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[9px] font-extrabold uppercase tracking-wide"
        title="Aporte anónimo recibido desde la app Cupo Cero."
      >
        Real
      </span>
    );
  }

  return (
    <span
      className="inline-flex items-center px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 text-[9px] font-extrabold uppercase tracking-wide"
      title="Caso generado para la demostración. No corresponde a un hecho ocurrido."
    >
      Demo
    </span>
  );
}
