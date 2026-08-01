/// Tests del historial de reportes (RF-18).
///
/// Verifican que un caso guardado se pueda reconstruir tal cual, porque un
/// reporte que se corrompe al leerlo es evidencia perdida, y que el estado que
/// se le muestra al usuario refleje lo que realmente hizo.
library;

import 'package:cupo_cero/denuncia/evidencia.dart';
import 'package:cupo_cero/gemma/resultado_analisis.dart';
import 'package:cupo_cero/reportes/reporte.dart';
import 'package:cupo_cero/reportes/repositorio_reportes.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:flutter_test/flutter_test.dart';

Reporte _reporteDePrueba() => Reporte(
      id: 'abc123',
      creadoEn: DateTime(2026, 7, 31, 20, 15),
      resultado: ResultadoAnalisis.desdeLlamadaFuncion({
        'clasificacion': 'EXTORSION',
        'confianza': 0.9,
        'numero_emisor': '987654321',
        'monto_valor': 500,
        'plazo': '24 horas',
        'cuenta_destino': '987654321',
        'tipo_amenaza': 'dano al negocio',
        'fecha_recepcion': '2026-07-15',
      }),
      evidencia: Evidencia.deTexto('mensaje de prueba'),
    );

void main() {
  group('Ida y vuelta a JSON', () {
    test('un reporte se reconstruye igual despues de guardarlo', () {
      final original = _reporteDePrueba();
      final recuperado = Reporte.desdeJson(original.toJson());

      expect(recuperado.id, original.id);
      expect(recuperado.creadoEn, original.creadoEn);
      expect(recuperado.denunciado, original.denunciado);
      expect(recuperado.aportado, original.aportado);
    });

    test('los seis campos del analisis sobreviven al guardado', () {
      final r = Reporte.desdeJson(_reporteDePrueba().toJson()).resultado;

      expect(r.clasificacion, Clasificacion.extorsion);
      expect(r.numeroEmisor, '987654321');
      expect(r.monto.valor, 500);
      expect(r.monto.moneda, 'PEN');
      expect(r.plazo, '24 horas');
      expect(r.cuentaDestino, '987654321');
      expect(r.tipoAmenaza, 'dano al negocio');
      expect(r.fechaRecepcion, '2026-07-15');
    });

    test('un campo vacio sigue vacio despues de guardarlo', () {
      // Si al recuperar apareciera un valor donde no habia ninguno, seria un
      // dato inventado con un rodeo.
      final vacio = Reporte(
        id: 'x',
        creadoEn: DateTime(2026, 7, 31),
        resultado: const ResultadoAnalisis.noConcluyente(),
        evidencia: Evidencia.deTexto('sin datos'),
      );

      final r = Reporte.desdeJson(vacio.toJson()).resultado;

      expect(r.numeroEmisor, isNull);
      expect(r.monto.valor, isNull);
      expect(r.plazo, isNull);
      expect(r.clasificacion, Clasificacion.noConcluyente);
    });

    test('la huella de la evidencia se conserva intacta', () {
      // Es lo que sostiene la cadena de custodia: si cambia, el PDF ya emitido
      // deja de corresponder con el caso guardado.
      final original = _reporteDePrueba();
      final recuperado = Reporte.desdeJson(original.toJson());

      expect(recuperado.evidencia.hash, original.evidencia.hash);
      expect(recuperado.evidencia.momento, original.evidencia.momento);
      expect(recuperado.evidencia.tipo, TipoEvidencia.texto);
    });
  });

  group('Estado que ve el usuario', () {
    test('recien guardado dice Guardado', () {
      expect(_reporteDePrueba().estado, 'Guardado');
    });

    test('con denuncia generada dice Denunciado', () {
      expect(
        _reporteDePrueba().copyWith(denunciado: true).estado,
        'Denunciado',
      );
    });

    test('solo aportado dice Aportado', () {
      expect(_reporteDePrueba().copyWith(aportado: true).estado, 'Aportado');
    });

    test('las dos cosas se pueden dar a la vez', () {
      // Denunciar y aportar dejaron de ser excluyentes: el estado tiene que
      // poder reflejarlo.
      final ambas =
          _reporteDePrueba().copyWith(denunciado: true, aportado: true);

      expect(ambas.estado, 'Denunciado y aportado');
    });
  });

  group('copyWith', () {
    test('marcar denunciado no altera el resto del caso', () {
      final original = _reporteDePrueba();
      final marcado = original.copyWith(denunciado: true);

      expect(marcado.id, original.id);
      expect(marcado.creadoEn, original.creadoEn);
      expect(marcado.evidencia.hash, original.evidencia.hash);
      expect(marcado.resultado.monto.valor, 500);
      expect(marcado.aportado, isFalse);
    });
  });

  group('Identificador local', () {
    test('dos reportes creados seguidos no comparten id', () async {
      final a = nuevoIdReporte();
      await Future<void>.delayed(const Duration(milliseconds: 2));
      final b = nuevoIdReporte();

      expect(a, isNot(b));
    });
  });

  // ---------------------------------------------------------------------
  // Trazabilidad: archivado, papelera y deshacer.
  //
  // Lo que se protege aquí es que ninguna de estas operaciones destruya
  // evidencia por accidente. Un caso guardado documenta un delito que la
  // víctima puede no haber denunciado todavía: archivar y mandar a la papelera
  // tienen que ser reversibles, y el único borrado real tiene que costar un
  // gesto explícito.
  // ---------------------------------------------------------------------
  group('Historial de eventos', () {
    test('deshacer una accion agrega un evento, no borra el anterior', () {
      final r = _reporteDePrueba()
          .con(TipoEvento.creado)
          .con(TipoEvento.guardado)
          .con(TipoEvento.guardadoDeshecho);

      expect(r.eventos.map((e) => e.tipo), [
        TipoEvento.creado,
        TipoEvento.guardado,
        TipoEvento.guardadoDeshecho,
      ]);
    });

    test('el historial sobrevive al guardado en disco', () {
      final original = _reporteDePrueba().con(TipoEvento.creado);
      final recuperado = Reporte.desdeJson(original.toJson());

      expect(recuperado.eventos, hasLength(1));
      expect(recuperado.eventos.single.tipo, TipoEvento.creado);
      expect(
        recuperado.eventos.single.cuando,
        original.eventos.single.cuando,
      );
    });

    test('un evento ilegible se omite sin tumbar el resto del historial', () {
      // Una version futura podria agregar tipos de evento. Un telefono con la
      // version vieja tiene que seguir abriendo sus casos.
      final json = _reporteDePrueba().con(TipoEvento.guardado).toJson();
      (json['eventos'] as List).insert(0, {'tipo': 'inventado', 'cuando': 'x'});

      expect(Reporte.desdeJson(json).eventos.map((e) => e.tipo),
          [TipoEvento.guardado]);
    });

    test('un reporte de una version anterior se lee como activo y sin eventos',
        () {
      final json = _reporteDePrueba().toJson()
        ..remove('estado_archivo')
        ..remove('eventos');

      final r = Reporte.desdeJson(json);

      expect(r.estadoArchivo, EstadoArchivo.activo);
      expect(r.eventos, isEmpty);
    });
  });

  group('Repositorio: bandejas y deshacer', () {
    late RepositorioReportes repositorio;

    setUp(() {
      FlutterSecureStorage.setMockInitialValues({});
      repositorio = RepositorioReportes();
    });

    test('guardar deja constancia de la creacion y del guardado', () async {
      final guardado = await repositorio.registrarGuardado(_reporteDePrueba());

      expect(guardado.eventos.map((e) => e.tipo),
          [TipoEvento.creado, TipoEvento.guardado]);
      expect(await repositorio.buscar('abc123'), isNotNull);
    });

    test('deshacer el guardado borra el caso', () async {
      await repositorio.registrarGuardado(_reporteDePrueba());
      await repositorio.deshacerGuardado('abc123');

      expect(await repositorio.buscar('abc123'), isNull);
    });

    test('no se puede deshacer el guardado de un caso ya denunciado', () async {
      // Borrarlo entero dejaria a la persona sin registro de algo que si
      // ocurrio. A partir de ahi lo que corresponde es archivar o papelera.
      await repositorio.marcarDenunciado(_reporteDePrueba());
      await repositorio.deshacerGuardado('abc123');

      expect(await repositorio.buscar('abc123'), isNotNull);
    });

    test('deshacer la denuncia quita la marca pero conserva el caso', () async {
      await repositorio.marcarDenunciado(_reporteDePrueba());
      final tras = await repositorio.deshacerDenuncia('abc123');

      expect(tras, isNotNull);
      expect(tras!.denunciado, isFalse);
      expect(tras.eventos.map((e) => e.tipo), contains(TipoEvento.denunciado));
      expect(
        tras.eventos.map((e) => e.tipo),
        contains(TipoEvento.denunciaDeshecha),
      );
    });

    test('archivar no borra: el caso cambia de bandeja', () async {
      await repositorio.registrarGuardado(_reporteDePrueba());
      await repositorio.mover('abc123', EstadoArchivo.archivado);

      expect(await repositorio.listar(estado: EstadoArchivo.activo), isEmpty);
      expect(
        await repositorio.listar(estado: EstadoArchivo.archivado),
        hasLength(1),
      );
    });

    test('sacar de la papelera se registra como restauracion', () async {
      await repositorio.registrarGuardado(_reporteDePrueba());
      await repositorio.mover('abc123', EstadoArchivo.papelera);
      final restaurado =
          await repositorio.mover('abc123', EstadoArchivo.activo);

      expect(restaurado!.estadoArchivo, EstadoArchivo.activo);
      expect(restaurado.eventos.last.tipo, TipoEvento.restaurado);
    });

    test('vaciar la papelera no toca los activos ni los archivados', () async {
      for (final (id, destino) in [
        ('activo', EstadoArchivo.activo),
        ('archivado', EstadoArchivo.archivado),
        ('basura', EstadoArchivo.papelera),
      ]) {
        await repositorio.guardar(
          Reporte(
            id: id,
            creadoEn: DateTime(2026, 7, 31),
            resultado: const ResultadoAnalisis.noConcluyente(),
            evidencia: Evidencia.deTexto(id),
            estadoArchivo: destino,
          ),
        );
      }

      expect(await repositorio.vaciarPapelera(), 1);
      expect(
        (await repositorio.listar()).map((r) => r.id),
        unorderedEquals(['activo', 'archivado']),
      );
    });

    test('aportar no se puede deshacer, y por eso no existe el metodo', () async {
      // El aporte ya llego al servidor y alla no hay identificador que permita
      // encontrarlo de vuelta: esa es justamente la propiedad que lo vuelve
      // anonimo. Lo que si tiene que quedar es la constancia local.
      final aportado = await repositorio.marcarAportado(_reporteDePrueba());

      expect(aportado.aportado, isTrue);
      expect(aportado.eventos.last.tipo, TipoEvento.aportado);
    });
  });
}
