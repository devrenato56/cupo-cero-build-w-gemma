/// ESTE ES EL UNICO ARCHIVO DE LA APP QUE HACE PETICIONES DE RED.
///
/// Lo dice AGENTS.md y no es una convencion de estilo: es la razon por la que
/// se puede auditar la promesa de privacidad leyendo un archivo en vez de toda
/// la aplicacion. Si aparece una llamada de red en otro lado, la promesa deja
/// de ser verificable.
///
/// ## Que se puede mandar desde aca
///
/// Un [AporteAnonimo] y nada mas. El metodo no acepta texto libre, ni bytes,
/// ni mapas sueltos: solo el tipo que representa los seis campos del contrato.
/// Para colar un dato de mas habria que modificar tambien
/// `aporte_anonimo.dart` y, aun asi, `backend/schemas.py` lo rechazaria del
/// otro lado.
///
/// ## Cuando corre
///
/// Solo cuando la persona toca "Enviar estos seis datos" en la pantalla de
/// confirmacion, despues de ver los valores reales. No hay reintentos
/// automaticos, ni envio en segundo plano, ni sincronizacion diferida: si
/// falla, el usuario se entera y decide.
library;

import 'dart:convert';
import 'dart:io';

import 'package:http/http.dart' as http;

import 'aporte_anonimo.dart';

/// Falla al enviar el aporte, con un mensaje que el usuario pueda entender.
class AporteException implements Exception {
  const AporteException(this.mensaje, {this.reintentable = true});

  /// Explica que paso y, cuando corresponde, que hacer.
  final String mensaje;

  /// Si tiene sentido volver a intentarlo.
  final bool reintentable;

  @override
  String toString() => mensaje;
}

class AporteService {
  AporteService({http.Client? cliente, String? url})
      : _cliente = cliente ?? http.Client(),
        _url = url ?? urlEndpoint;

  final http.Client _cliente;
  final String _url;

  /// Direccion del endpoint en Cloud Run.
  ///
  /// Se pasa al compilar para no dejarla escrita en el codigo:
  ///
  /// ```
  /// flutter build apk --release --dart-define=APORTE_URL=https://...run.app
  /// ```
  ///
  /// Sin ese valor la app no intenta nada y lo dice: es preferible un aviso
  /// claro a una peticion silenciosa contra una direccion que no existe.
  static const urlEndpoint = String.fromEnvironment('APORTE_URL');

  /// `true` si la app se compilo con una direccion de endpoint.
  static bool get configurado => urlEndpoint.isNotEmpty;

  /// Envia el aporte. Termina sin error solo si el servidor lo registro.
  Future<void> enviar(AporteAnonimo aporte) async {
    if (_url.isEmpty) {
      throw const AporteException(
        'La aplicacion no tiene configurado el servidor de aportes.',
        reintentable: false,
      );
    }

    final http.Response respuesta;
    try {
      respuesta = await _cliente
          .post(
            Uri.parse('$_url/aporte'),
            headers: const {'Content-Type': 'application/json'},
            body: jsonEncode(aporte.toJson()),
          )
          // Sin tope, un servidor que no responde deja la pantalla esperando
          // para siempre.
          .timeout(const Duration(seconds: 20));
    } on SocketException {
      throw const AporteException(
        'No hay conexion a internet. Tu aporte no se envio; puedes intentarlo '
        'mas tarde.',
      );
    } on Object {
      throw const AporteException(
        'No se pudo contactar al servidor. Tu aporte no se envio.',
      );
    }

    switch (respuesta.statusCode) {
      case 201:
        return;

      case 422:
        // El servidor rechazo el paquete por no cumplir el contrato. Que esto
        // ocurra significa que la app y `backend/schemas.py` dejaron de estar
        // de acuerdo: es un error de programacion, no algo que el usuario
        // pueda resolver reintentando.
        throw const AporteException(
          'El servidor rechazo el formato del aporte. No se envio nada.',
          reintentable: false,
        );

      case 429:
        throw const AporteException(
          'Se enviaron demasiados aportes desde esta conexion. Intentalo mas '
          'tarde.',
        );

      default:
        throw AporteException(
          'El servidor respondio con un error (${respuesta.statusCode}). '
          'Tu aporte no se envio.',
        );
    }
  }

  void cerrar() => _cliente.close();
}
