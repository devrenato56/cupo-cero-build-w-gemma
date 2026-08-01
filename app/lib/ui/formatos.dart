/// Cómo se escriben fechas, cifras y clasificaciones en toda la app.
///
/// Vivían duplicadas en `mis_reportes.dart`. Al aparecer la ficha del caso
/// (`detalle_reporte.dart`) pasaron a hacer falta en dos sitios, y dos copias
/// de la misma función de formato terminan divergiendo: una pantalla diría
/// "1 de agosto" y la otra "01/08".
library;

import '../gemma/resultado_analisis.dart';

const _meses = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'setiembre', 'octubre', 'noviembre', 'diciembre',
];

/// Fecha y hora en palabras. Nada de formatos numéricos ambiguos: para el
/// público objetivo, "05/08" y "08/05" son la misma cosa.
String fechaLegible(DateTime f) {
  final hh = f.hour.toString().padLeft(2, '0');
  final mm = f.minute.toString().padLeft(2, '0');
  return '${f.day} de ${_meses[f.month - 1]} de ${f.year}, $hh:$mm';
}

/// Un monto sin decimales cuando no los necesita.
String cifraLegible(num valor) => valor == valor.roundToDouble()
    ? valor.round().toString()
    : valor.toStringAsFixed(2);

/// Cómo se le nombra al usuario cada clasificación de Gemma.
///
/// `NO_CONCLUYENTE` se dice "Sin determinar" y no "Error" o "Desconocido": el
/// sistema está autorizado a no saber (RF-09), y no saber no es una falla.
String tituloClasificacion(Clasificacion c) => switch (c) {
      Clasificacion.extorsion => 'Extorsión',
      Clasificacion.amenaza => 'Amenaza',
      Clasificacion.estafa => 'Estafa',
      Clasificacion.noConcluyente => 'Sin determinar',
    };
