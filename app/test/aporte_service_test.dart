/// Tests del canal de aporte.
///
/// Incluye una prueba estructural poco común: verifica que ningún otro archivo
/// de la app importe un cliente de red. Esa regla es la que permite auditar la
/// promesa de privacidad leyendo un archivo en vez de toda la aplicación, y
/// hasta ahora dependía de que alguien recordara respetarla.
library;

import 'dart:convert';
import 'dart:io';

import 'package:cupo_cero/aporte/aporte_anonimo.dart';
import 'package:cupo_cero/aporte/aporte_service.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';

const _hashA = 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa';
const _hashB = 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb';

const _aporte = AporteAnonimo(
  sector: 'San Juan de Lurigancho',
  fecha: '2026-07-15',
  modalidad: 'extorsion',
  rangoMonto: RangoMonto.hasta1500,
  hashNumero: _hashA,
  hashCuenta: _hashB,
);

AporteService _servicioQueResponde(
  int codigo, {
  void Function(http.Request)? alRecibir,
}) {
  return AporteService(
    url: 'https://ejemplo.test',
    cliente: MockClient((peticion) async {
      alRecibir?.call(peticion);
      return http.Response('{"registrado": true}', codigo);
    }),
  );
}

void main() {
  group('Lo que se envía', () {
    test('el cuerpo tiene exactamente los seis campos del contrato', () async {
      Map<String, dynamic>? enviado;
      final servicio = _servicioQueResponde(
        201,
        alRecibir: (p) =>
            enviado = jsonDecode(p.body) as Map<String, dynamic>,
      );

      await servicio.enviar(_aporte);

      expect(enviado!.keys.toSet(), {
        'sector',
        'fecha',
        'modalidad',
        'rango_monto',
        'hash_numero',
        'hash_cuenta',
      });
    });

    test('no viaja el número ni la cuenta en claro', () async {
      String? cuerpo;
      final servicio =
          _servicioQueResponde(201, alRecibir: (p) => cuerpo = p.body);

      await servicio.enviar(_aporte);

      expect(cuerpo!.contains('987654321'), isFalse);
      expect(cuerpo, contains(_hashA));
    });

    test('va al endpoint de aporte, por POST', () async {
      http.Request? peticion;
      final servicio =
          _servicioQueResponde(201, alRecibir: (p) => peticion = p);

      await servicio.enviar(_aporte);

      expect(peticion!.method, 'POST');
      expect(peticion!.url.path, '/aporte');
    });
  });

  group('Respuestas del servidor', () {
    test('201 termina sin error', () async {
      await _servicioQueResponde(201).enviar(_aporte);
    });

    test('422 no se puede resolver reintentando', () async {
      // Significa que la app y backend/schemas.py dejaron de estar de acuerdo:
      // es un error de programación, no algo que el usuario arregle.
      await expectLater(
        _servicioQueResponde(422).enviar(_aporte),
        throwsA(
          isA<AporteException>()
              .having((e) => e.reintentable, 'reintentable', isFalse),
        ),
      );
    });

    test('429 avisa que se envió de más y sí se puede reintentar', () async {
      await expectLater(
        _servicioQueResponde(429).enviar(_aporte),
        throwsA(
          isA<AporteException>()
              .having((e) => e.mensaje, 'mensaje', contains('demasiados'))
              .having((e) => e.reintentable, 'reintentable', isTrue),
        ),
      );
    });

    test('500 avisa que el aporte no se envió', () async {
      await expectLater(
        _servicioQueResponde(500).enviar(_aporte),
        throwsA(
          isA<AporteException>()
              .having((e) => e.mensaje, 'mensaje', contains('no se envio')),
        ),
      );
    });
  });

  group('Fallos de red', () {
    test('sin conexión lo dice con esas palabras', () async {
      final servicio = AporteService(
        url: 'https://ejemplo.test',
        cliente: MockClient(
          (_) async => throw const SocketException('sin red'),
        ),
      );

      await expectLater(
        servicio.enviar(_aporte),
        throwsA(
          isA<AporteException>()
              .having((e) => e.mensaje, 'mensaje', contains('conexion')),
        ),
      );
    });

    test('sin endpoint configurado no se intenta nada', () async {
      final servicio = AporteService(
        url: '',
        cliente: MockClient((_) async {
          fail('No debería salir ninguna peticion sin endpoint configurado.');
        }),
      );

      await expectLater(
        servicio.enviar(_aporte),
        throwsA(
          isA<AporteException>()
              .having((e) => e.reintentable, 'reintentable', isFalse),
        ),
      );
    });
  });

  group('La red vive en un solo archivo', () {
    // AGENTS.md: aporte_service.dart es el unico archivo que hace red. Sin
    // este test, la regla dependia de que alguien la recordara.
    test('ningun otro archivo de lib/ importa un cliente de red', () {
      final culpables = <String>[];

      for (final entidad in Directory('lib').listSync(recursive: true)) {
        if (entidad is! File || !entidad.path.endsWith('.dart')) continue;
        if (entidad.path.replaceAll(r'\', '/').endsWith(
              'aporte/aporte_service.dart',
            )) {
          continue;
        }

        final codigo = entidad.readAsStringSync();
        final haceRed = codigo.contains("package:http/") ||
            codigo.contains('HttpClient(') ||
            codigo.contains('Socket.connect') ||
            codigo.contains('WebSocket.connect');

        if (haceRed) culpables.add(entidad.path);
      }

      expect(
        culpables,
        isEmpty,
        reason: 'Estos archivos hacen red y no deberian. Toda peticion tiene '
            'que pasar por aporte_service.dart, que es lo que hace auditable '
            'la promesa de privacidad.',
      );
    });
  });
}
