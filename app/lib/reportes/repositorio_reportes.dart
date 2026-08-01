/// Almacén local cifrado de reportes (RNF-17).
///
/// ## Dónde se guarda y con qué cifrado
///
/// Se usa `flutter_secure_storage`. En Android cifra cada valor con AES y
/// guarda la llave en el **Android Keystore**, respaldado por hardware en los
/// equipos que lo tienen. La llave nunca aparece en el código ni en el APK, y
/// no se puede extraer del dispositivo.
///
/// (El paquete usaba antes `EncryptedSharedPreferences`, de la librería
/// Jetpack Security. Google la descontinuó y desde la versión 10 el paquete
/// aplica sus propios cifradores; por eso no se pasa `AndroidOptions`, el
/// parámetro está deprecado y se ignora.)
///
/// En la práctica: alguien que saque el almacenamiento del teléfono encuentra
/// datos ilegibles. Y como la app declara `allowBackup=false` y excluye todo
/// en `reglas_de_extraccion.xml`, tampoco salen en una copia de seguridad ni
/// en una transferencia a otro equipo.
///
/// ## Qué NO se guarda
///
/// La imagen original del mensaje no se copia a ningún almacén de la app. Del
/// análisis se conserva su huella SHA-256 y la marca temporal; la captura se
/// queda donde el usuario la tenga. Guardar una copia sería crear una segunda
/// ubicación con material sensible sin ninguna necesidad.
library;

import 'dart:convert';

import 'package:flutter_secure_storage/flutter_secure_storage.dart';

import 'reporte.dart';

class RepositorioReportes {
  RepositorioReportes({FlutterSecureStorage? almacen})
      : _almacen = almacen ?? const FlutterSecureStorage();

  final FlutterSecureStorage _almacen;

  /// Prefijo de las llaves, para distinguir los reportes de cualquier otra
  /// cosa que la app llegue a guardar.
  static const _prefijo = 'reporte:';

  /// Todos los reportes, del más reciente al más antiguo.
  Future<List<Reporte>> listar() async {
    final todo = await _almacen.readAll();
    final reportes = <Reporte>[];

    for (final entrada in todo.entries) {
      if (!entrada.key.startsWith(_prefijo)) continue;
      try {
        reportes.add(
          Reporte.desdeJson(
            jsonDecode(entrada.value) as Map<String, dynamic>,
          ),
        );
      } on Object {
        // Una entrada corrupta o de una versión anterior no debe tumbar el
        // historial completo: se omite y el resto se muestra igual.
        continue;
      }
    }

    reportes.sort((a, b) => b.creadoEn.compareTo(a.creadoEn));
    return reportes;
  }

  Future<Reporte?> buscar(String id) async {
    final crudo = await _almacen.read(key: '$_prefijo$id');
    if (crudo == null) return null;
    try {
      return Reporte.desdeJson(jsonDecode(crudo) as Map<String, dynamic>);
    } on Object {
      return null;
    }
  }

  Future<void> guardar(Reporte reporte) async {
    await _almacen.write(
      key: '$_prefijo${reporte.id}',
      value: jsonEncode(reporte.toJson()),
    );
  }

  Future<void> eliminar(String id) async {
    await _almacen.delete(key: '$_prefijo$id');
  }

  /// Marca que se generó la denuncia. Si el caso no estaba guardado, lo crea.
  Future<void> marcarDenunciado(Reporte reporte) async {
    final existente = await buscar(reporte.id);
    await guardar((existente ?? reporte).copyWith(denunciado: true));
  }

  /// Marca que se envió el aporte.
  Future<void> marcarAportado(Reporte reporte) async {
    final existente = await buscar(reporte.id);
    await guardar((existente ?? reporte).copyWith(aportado: true));
  }
}

/// Identificador local para un reporte nuevo.
///
/// Solo tiene que ser único dentro del teléfono. Se arma con la marca temporal
/// en milisegundos, que además deja los reportes ordenados por creación.
String nuevoIdReporte() =>
    DateTime.now().millisecondsSinceEpoch.toRadixString(36);
