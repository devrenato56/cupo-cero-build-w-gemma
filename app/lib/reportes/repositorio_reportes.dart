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
  ///
  /// Con [estado] se limita a una bandeja: activos, archivados o papelera. Sin
  /// él vienen todos, que es lo que necesitan los tests y los conteos.
  Future<List<Reporte>> listar({EstadoArchivo? estado}) async {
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
    if (estado == null) return reportes;
    return [for (final r in reportes) if (r.estadoArchivo == estado) r];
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

  /// Borrado definitivo. Solo se llega aquí desde la papelera.
  Future<void> eliminar(String id) async {
    await _almacen.delete(key: '$_prefijo$id');
  }

  /// Guarda el caso por primera vez, dejando constancia en el historial.
  ///
  /// Es lo que corre detrás del botón "Solo guardar la evidencia". Se separa de
  /// [guardar] —que es la escritura cruda— porque esta sí es una acción del
  /// usuario y tiene que quedar registrada.
  Future<Reporte> registrarGuardado(Reporte reporte) async {
    final existente = await buscar(reporte.id);
    final base = (existente ?? reporte).copyWith(resultado: reporte.resultado);
    final actualizado = base.eventos.isEmpty
        ? base.con(TipoEvento.creado).con(TipoEvento.guardado)
        : base.con(TipoEvento.guardado);
    await guardar(actualizado);
    return actualizado;
  }

  /// Deshace el guardado: el caso desaparece del historial por completo.
  ///
  /// Es lo contrario de [registrarGuardado] y por eso borra de verdad, en vez
  /// de mandar a la papelera: si alguien se arrepiente de haber guardado un
  /// caso, dejarlo en una papelera sería no haber deshecho nada. La papelera es
  /// para casos que ya vivieron en el historial, no para uno que el usuario
  /// nunca quiso tener ahí.
  ///
  /// Solo tiene sentido si el caso no llegó a nada más: si ya se generó la
  /// denuncia o se envió el aporte, [puedeDeshacerseElGuardado] es `false` y la
  /// interfaz ofrece archivar o papelera en su lugar.
  Future<void> deshacerGuardado(String id) async {
    final existente = await buscar(id);
    if (existente == null) return;
    if (!puedeDeshacerseElGuardado(existente)) return;
    await eliminar(id);
  }

  /// Marca que se generó la denuncia. Si el caso no estaba guardado, lo crea.
  Future<Reporte> marcarDenunciado(Reporte reporte) async {
    final existente = await buscar(reporte.id);
    final base = (existente ?? reporte).copyWith(resultado: reporte.resultado);
    final actualizado = (base.eventos.isEmpty ? base.con(TipoEvento.creado) : base)
        .copyWith(denunciado: true)
        .con(TipoEvento.denunciado);
    await guardar(actualizado);
    return actualizado;
  }

  /// Deshace la denuncia: el caso deja de figurar como denunciado.
  ///
  /// Lo que **no** hace, y conviene decirlo porque el usuario lo va a suponer:
  /// no borra el PDF que ya se descargó o compartió. Ese archivo salió de la
  /// app y vive en el teléfono o en manos de quien lo recibió; la app no puede
  /// alcanzarlo. La interfaz lo advierte antes de confirmar.
  ///
  /// El caso **no se elimina**: sigue guardado, con su historial completo. Lo
  /// que se deshace es la marca, no la evidencia.
  Future<Reporte?> deshacerDenuncia(String id) async {
    final existente = await buscar(id);
    if (existente == null || !existente.denunciado) return existente;
    final actualizado =
        existente.copyWith(denunciado: false).con(TipoEvento.denunciaDeshecha);
    await guardar(actualizado);
    return actualizado;
  }

  /// Marca que se envió el aporte.
  ///
  /// No existe "deshacer el aporte", y es deliberado: el aporte ya llegó al
  /// servidor y allá no hay identificador que permita encontrarlo de vuelta
  /// —esa es exactamente la propiedad que lo vuelve anónimo—. Prometer un
  /// deshacer que no puede cumplirse sería mentirle al usuario justo en el
  /// punto donde más importa la confianza.
  Future<Reporte> marcarAportado(Reporte reporte) async {
    final existente = await buscar(reporte.id);
    final base = (existente ?? reporte);
    final actualizado = (base.eventos.isEmpty ? base.con(TipoEvento.creado) : base)
        .copyWith(aportado: true)
        .con(TipoEvento.aportado);
    await guardar(actualizado);
    return actualizado;
  }

  /// Mueve el caso a otra bandeja dejando constancia del movimiento.
  Future<Reporte?> mover(String id, EstadoArchivo destino) async {
    final existente = await buscar(id);
    if (existente == null || existente.estadoArchivo == destino) {
      return existente;
    }

    final evento = switch ((existente.estadoArchivo, destino)) {
      (_, EstadoArchivo.archivado) => TipoEvento.archivado,
      (_, EstadoArchivo.papelera) => TipoEvento.enviadoAPapelera,
      (EstadoArchivo.papelera, EstadoArchivo.activo) => TipoEvento.restaurado,
      (_, EstadoArchivo.activo) => TipoEvento.desarchivado,
    };

    final actualizado =
        existente.copyWith(estadoArchivo: destino).con(evento);
    await guardar(actualizado);
    return actualizado;
  }

  /// Vacía la papelera. Es el único borrado masivo de la app.
  Future<int> vaciarPapelera() async {
    final enPapelera = await listar(estado: EstadoArchivo.papelera);
    for (final r in enPapelera) {
      await eliminar(r.id);
    }
    return enPapelera.length;
  }
}

/// Si todavía tiene sentido ofrecer "deshacer el guardado".
///
/// Una vez que el caso produjo una denuncia o un aporte, borrarlo entero
/// dejaría al usuario sin el registro de algo que sí ocurrió. A partir de ahí
/// lo que se ofrece es archivar o mandar a la papelera.
bool puedeDeshacerseElGuardado(Reporte reporte) =>
    !reporte.denunciado && !reporte.aportado;

/// Identificador local para un reporte nuevo.
///
/// Solo tiene que ser único dentro del teléfono. Se arma con la marca temporal
/// en milisegundos, que además deja los reportes ordenados por creación.
String nuevoIdReporte() =>
    DateTime.now().millisecondsSinceEpoch.toRadixString(36);
