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
}
