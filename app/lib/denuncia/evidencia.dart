/// Sellado de la evidencia para cadena de custodia (RF-16).
///
/// El PDF de denuncia no adjunta la captura original: adjunta su **huella
/// digital**. Un hash SHA-256 permite demostrar despues que el archivo que la
/// victima conserva es exactamente el mismo que existia cuando se generó la
/// denuncia, sin que el archivo tenga que salir del teléfono ni viajar dentro
/// del documento.
///
/// Es la misma idea que usa un notario al sellar un documento: no se queda con
/// el papel, deja constancia de cómo era.
library;

import 'dart:convert';
import 'dart:typed_data';

import 'package:crypto/crypto.dart';

/// La evidencia analizada, con su huella y el momento del análisis.
class Evidencia {
  const Evidencia({
    required this.hash,
    required this.momento,
    required this.tipo,
    required this.bytes,
  });

  /// Sella una captura de pantalla.
  factory Evidencia.deImagen(Uint8List imagen) => Evidencia(
        hash: sha256.convert(imagen).toString(),
        momento: DateTime.now(),
        tipo: TipoEvidencia.imagen,
        bytes: imagen.length,
      );

  /// Sella un mensaje escrito o pegado a mano.
  ///
  /// Se sella el texto en UTF-8 para que el hash sea reproducible: quien
  /// verifique debe poder recalcularlo y obtener el mismo valor.
  factory Evidencia.deTexto(String texto) {
    final datos = utf8.encode(texto);
    return Evidencia(
      hash: sha256.convert(datos).toString(),
      momento: DateTime.now(),
      tipo: TipoEvidencia.texto,
      bytes: datos.length,
    );
  }

  /// Reconstruye una evidencia guardada en el dispositivo.
  ///
  /// Se guarda la huella, no el archivo: la captura original nunca se copia a
  /// ningún almacén de la app, se queda donde el usuario la tiene.
  factory Evidencia.desdeJson(Map<String, dynamic> json) => Evidencia(
        hash: json['hash'] as String? ?? '',
        momento: DateTime.tryParse(json['momento'] as String? ?? '') ??
            DateTime.now(),
        tipo: TipoEvidencia.values.firstWhere(
          (t) => t.name == json['tipo'],
          orElse: () => TipoEvidencia.texto,
        ),
        bytes: json['bytes'] as int? ?? 0,
      );

  /// SHA-256 en minúsculas, 64 caracteres hexadecimales.
  final String hash;

  /// Cuándo se analizó. Es la marca temporal de la cadena de custodia.
  final DateTime momento;

  final TipoEvidencia tipo;

  /// Tamaño en bytes de lo que se selló.
  final int bytes;

  Map<String, dynamic> toJson() => {
        'hash': hash,
        'momento': momento.toIso8601String(),
        'tipo': tipo.name,
        'bytes': bytes,
      };

  /// El hash partido en bloques de ocho, para poder leerlo en voz alta o
  /// compararlo a simple vista sobre el papel impreso.
  String get hashLegible {
    final bloques = <String>[];
    for (var i = 0; i < hash.length; i += 8) {
      bloques.add(hash.substring(i, i + 8));
    }
    return bloques.join(' ');
  }
}

enum TipoEvidencia {
  imagen('Captura de pantalla del mensaje'),
  texto('Transcripción del mensaje');

  const TipoEvidencia(this.descripcion);

  final String descripcion;
}

/// Hash de un identificador para el aporte anónimo (RNF-06).
///
/// El número de teléfono y la cuenta bancaria del extorsionador nunca viajan
/// en claro: viaja su SHA-256. El panel puede así reconocer que dos reportes
/// distintos vienen del mismo número —que es lo que permite detectar un patrón
/// recurrente— sin conocer nunca ese número.
///
/// La operación es de una sola dirección: del hash no se puede volver al
/// número.
String hashIdentificador(String? valor) {
  // Un campo vacío igual necesita un hash con la forma correcta, porque el
  // esquema del endpoint exige 64 caracteres hexadecimales. Se sella la cadena
  // vacía, que produce siempre el mismo hash conocido y no identifica a nadie.
  final normalizado = (valor ?? '').trim().toLowerCase();
  return sha256.convert(utf8.encode(normalizado)).toString();
}
