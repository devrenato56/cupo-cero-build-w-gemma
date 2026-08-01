/// Un caso guardado en el teléfono (RF-18).
library;

import '../denuncia/evidencia.dart';
import '../gemma/resultado_analisis.dart';

/// Dónde vive un reporte dentro del historial.
///
/// Archivar y mandar a la papelera son dos cosas distintas a propósito:
/// archivar es "ya no lo miro seguido", la papelera es "creo que ya no lo
/// quiero". Ninguna de las dos borra nada; el borrado definitivo es un tercer
/// gesto, explícito, y solo se puede hacer desde la papelera.
enum EstadoArchivo {
  activo('Activo'),
  archivado('Archivado'),
  papelera('En la papelera');

  const EstadoArchivo(this.etiqueta);

  final String etiqueta;

  static EstadoArchivo desdeNombre(String? nombre) => switch (nombre) {
        'archivado' => EstadoArchivo.archivado,
        'papelera' => EstadoArchivo.papelera,
        _ => EstadoArchivo.activo,
      };
}

/// Cada cosa que le pasó a un reporte.
///
/// La lista completa se le muestra al usuario en la ficha del caso. Existe por
/// trazabilidad: si alguien deshace un guardado o restaura un caso de la
/// papelera, tiene que poder ver después qué hizo y cuándo. El historial **no
/// se recorta ni se reescribe**: deshacer una acción agrega un evento nuevo, no
/// borra el anterior.
enum TipoEvento {
  creado('Caso creado'),
  guardado('Guardado en el teléfono'),
  guardadoDeshecho('Se deshizo el guardado'),
  denunciado('Denuncia en PDF generada'),
  denunciaDeshecha('Se deshizo la denuncia'),
  aportado('Patrón aportado al mapa del distrito'),
  archivado('Archivado'),
  desarchivado('Sacado del archivo'),
  enviadoAPapelera('Enviado a la papelera'),
  restaurado('Restaurado desde la papelera');

  const TipoEvento(this.etiqueta);

  final String etiqueta;

  static TipoEvento? desdeNombre(String? nombre) {
    for (final t in TipoEvento.values) {
      if (t.name == nombre) return t;
    }
    return null;
  }
}

/// Una entrada del historial: qué pasó y cuándo.
class EventoReporte {
  const EventoReporte({required this.tipo, required this.cuando});

  factory EventoReporte.ahora(TipoEvento tipo) =>
      EventoReporte(tipo: tipo, cuando: DateTime.now());

  final TipoEvento tipo;
  final DateTime cuando;

  Map<String, dynamic> toJson() => {
        'tipo': tipo.name,
        'cuando': cuando.toIso8601String(),
      };

  /// Devuelve `null` si la entrada no se puede leer, para que una versión
  /// anterior del formato no tumbe el historial completo.
  static EventoReporte? desdeJson(Map<String, dynamic> json) {
    final tipo = TipoEvento.desdeNombre(json['tipo'] as String?);
    if (tipo == null) return null;
    final cuando = DateTime.tryParse(json['cuando'] as String? ?? '');
    if (cuando == null) return null;
    return EventoReporte(tipo: tipo, cuando: cuando);
  }
}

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
    this.estadoArchivo = EstadoArchivo.activo,
    this.eventos = const [],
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
        estadoArchivo:
            EstadoArchivo.desdeNombre(json['estado_archivo'] as String?),
        eventos: [
          for (final e in (json['eventos'] as List? ?? const []))
            ?EventoReporte.desdeJson(Map<String, dynamic>.from(e as Map)),
        ],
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

  /// Si está a la vista, archivado o en la papelera.
  final EstadoArchivo estadoArchivo;

  /// Historial completo, del evento más antiguo al más reciente.
  final List<EventoReporte> eventos;

  Map<String, dynamic> toJson() => {
        'id': id,
        'creado_en': creadoEn.toIso8601String(),
        'resultado': resultado.toJson(),
        'evidencia': evidencia.toJson(),
        'denunciado': denunciado,
        'aportado': aportado,
        'estado_archivo': estadoArchivo.name,
        'eventos': [for (final e in eventos) e.toJson()],
      };

  Reporte copyWith({
    ResultadoAnalisis? resultado,
    bool? denunciado,
    bool? aportado,
    EstadoArchivo? estadoArchivo,
    List<EventoReporte>? eventos,
  }) =>
      Reporte(
        id: id,
        creadoEn: creadoEn,
        resultado: resultado ?? this.resultado,
        evidencia: evidencia,
        denunciado: denunciado ?? this.denunciado,
        aportado: aportado ?? this.aportado,
        estadoArchivo: estadoArchivo ?? this.estadoArchivo,
        eventos: eventos ?? this.eventos,
      );

  /// Agrega un evento al historial sin tocar los anteriores.
  Reporte con(TipoEvento tipo) =>
      copyWith(eventos: [...eventos, EventoReporte.ahora(tipo)]);

  /// El evento más reciente, para mostrarlo en la lista sin abrir la ficha.
  EventoReporte? get ultimoEvento => eventos.isEmpty ? null : eventos.last;

  /// Cómo se le nombra el estado al usuario.
  String get estado => switch ((denunciado, aportado)) {
        (true, true) => 'Denunciado y aportado',
        (true, false) => 'Denunciado',
        (false, true) => 'Aportado',
        (false, false) => 'Guardado',
      };
}
