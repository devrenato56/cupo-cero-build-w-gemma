/// Un caso guardado en el teléfono (RF-18).
library;

import '../denuncia/evidencia.dart';
import '../gemma/resultado_analisis.dart';

/// Un reporte guardado, con lo que el usuario hizo con él.
///
/// Denunciar y aportar dejaron de ser opciones excluyentes, así que el estado
/// no es un valor único sino dos hechos independientes: si se generó la
/// denuncia y si se aportó el patrón. Un caso puede ser las dos cosas, una, o
/// ninguna.
class Reporte {
  const Reporte({
    required this.id,
    required this.creadoEn,
    required this.resultado,
    required this.evidencia,
    this.denunciado = false,
    this.aportado = false,
  });

  factory Reporte.desdeJson(Map<String, dynamic> json) => Reporte(
        id: json['id'] as String,
        creadoEn: DateTime.parse(json['creado_en'] as String),
        resultado: ResultadoAnalisis.desdeJson(
          Map<String, dynamic>.from(json['resultado'] as Map),
        ),
        evidencia: Evidencia.desdeJson(
          Map<String, dynamic>.from(json['evidencia'] as Map),
        ),
        denunciado: json['denunciado'] as bool? ?? false,
        aportado: json['aportado'] as bool? ?? false,
      );

  /// Identificador local. Nunca sale del teléfono: no viaja en el aporte.
  final String id;

  final DateTime creadoEn;
  final ResultadoAnalisis resultado;
  final Evidencia evidencia;

  /// Si se generó el PDF de denuncia para este caso.
  final bool denunciado;

  /// Si se envió el patrón al mapa distrital.
  final bool aportado;

  Map<String, dynamic> toJson() => {
        'id': id,
        'creado_en': creadoEn.toIso8601String(),
        'resultado': resultado.toJson(),
        'evidencia': evidencia.toJson(),
        'denunciado': denunciado,
        'aportado': aportado,
      };

  Reporte copyWith({
    ResultadoAnalisis? resultado,
    bool? denunciado,
    bool? aportado,
  }) =>
      Reporte(
        id: id,
        creadoEn: creadoEn,
        resultado: resultado ?? this.resultado,
        evidencia: evidencia,
        denunciado: denunciado ?? this.denunciado,
        aportado: aportado ?? this.aportado,
      );

  /// Cómo se le nombra el estado al usuario.
  String get estado => switch ((denunciado, aportado)) {
        (true, true) => 'Denunciado y aportado',
        (true, false) => 'Denunciado',
        (false, true) => 'Aportado',
        (false, false) => 'Guardado',
      };
}
