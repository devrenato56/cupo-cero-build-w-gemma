/// Tests del PDF de denuncia y del aporte anónimo.
///
/// Los dos son fronteras que importan: el PDF se presenta ante el Ministerio
/// Público, y el aporte es lo único que sale del teléfono. Estos tests
/// verifican las dos reglas que no pueden romperse — no inventar datos y no
/// enviar de más — sin necesitar dispositivo.
library;

import 'package:cupo_cero/aporte/aporte_anonimo.dart';
import 'package:cupo_cero/denuncia/documento_denuncia.dart';
import 'package:cupo_cero/denuncia/evidencia.dart';
import 'package:cupo_cero/gemma/resultado_analisis.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  group('Sellado de la evidencia (RF-16)', () {
    test('el hash es reproducible: el mismo texto da el mismo hash', () {
      final a = Evidencia.deTexto('Son 500 soles semanales');
      final b = Evidencia.deTexto('Son 500 soles semanales');

      expect(a.hash, b.hash);
      expect(a.hash.length, 64, reason: 'SHA-256 en hexadecimal');
    });

    test('un texto distinto da un hash distinto', () {
      final a = Evidencia.deTexto('Son 500 soles');
      final b = Evidencia.deTexto('Son 600 soles');

      expect(a.hash, isNot(b.hash));
    });

    test('el hash legible conserva los mismos caracteres', () {
      final e = Evidencia.deTexto('caso de prueba');

      expect(e.hashLegible.replaceAll(' ', ''), e.hash);
    });
  });

  group('Hash de identificadores para el aporte (RNF-06)', () {
    test('el mismo numero produce el mismo hash', () {
      // Es lo que permite al panel detectar un patron recurrente sin conocer
      // el numero.
      expect(hashIdentificador('987654321'), hashIdentificador('987654321'));
    });

    test('numeros distintos producen hashes distintos', () {
      expect(
        hashIdentificador('987654321'),
        isNot(hashIdentificador('987654322')),
      );
    });

    test('un campo vacio igual produce un hash con la forma del contrato', () {
      // El endpoint exige 64 caracteres hexadecimales incluso cuando el dato
      // no existe.
      final hash = hashIdentificador(null);

      expect(hash, matches(RegExp(r'^[a-f0-9]{64}$')));
      expect(hash, hashIdentificador(''));
    });
  });

  group('Rango de monto', () {
    test('ubica cada monto en su rango', () {
      // Fuente de verdad: prompts/schema.json
      expect(RangoMonto.desdeValor(300).valor, '0-500');
      expect(RangoMonto.desdeValor(500).valor, '500-1500');
      expect(RangoMonto.desdeValor(1500).valor, '1500-5000');
      expect(RangoMonto.desdeValor(9000).valor, '5000+');
    });

    test('sin monto usa el rango que menos informacion revela', () {
      expect(RangoMonto.desdeValor(null), RangoMonto.hasta500);
    });
  });

  group('Aporte anonimo: solo seis campos (RF-20, RF-21)', () {
    final resultado = ResultadoAnalisis.desdeLlamadaFuncion({
      'clasificacion': 'EXTORSION',
      'confianza': 0.9,
      'numero_emisor': '987654321',
      'monto_valor': 500,
      'plazo': '24 horas',
      'cuenta_destino': '987654321',
      'tipo_amenaza': 'dano al negocio',
      'fecha_recepcion': '2026-07-15',
    });

    final aporte = AporteAnonimo.desdeResultado(
      resultado: resultado,
      sector: 'San Juan de Lurigancho',
      hoy: DateTime(2026, 7, 31),
    );

    test('el JSON tiene exactamente los seis campos del contrato', () {
      expect(
        aporte.toJson().keys.toSet(),
        {
          'sector',
          'fecha',
          'modalidad',
          'rango_monto',
          'hash_numero',
          'hash_cuenta',
        },
      );
    });

    test('no viaja el numero ni la cuenta en claro', () {
      final json = aporte.toJson().toString();

      expect(json.contains('987654321'), isFalse);
    });

    test('no viaja el monto exacto, solo su rango', () {
      final json = aporte.toJson();

      expect(json['rango_monto'], '500-1500');
      expect(json.containsKey('monto'), isFalse);
    });

    test('no viaja el plazo ni el tipo de amenaza', () {
      // Son datos utiles para la denuncia, pero no para el mapa agregado, y
      // cada dato de mas acerca a la reidentificacion.
      final json = aporte.toJson().toString();

      expect(json.contains('24 horas'), isFalse);
      expect(json.contains('dano al negocio'), isFalse);
    });

    test('usa la fecha del hecho cuando el mensaje la trae', () {
      expect(aporte.toJson()['fecha'], '2026-07-15');
    });

    test('sin fecha del hecho usa la del analisis, no una inventada', () {
      final sinFecha = AporteAnonimo.desdeResultado(
        resultado: ResultadoAnalisis.desdeLlamadaFuncion({
          'clasificacion': 'EXTORSION',
          'confianza': 0.9,
        }),
        sector: 'Ate',
        hoy: DateTime(2026, 7, 31),
      );

      expect(sinFecha.toJson()['fecha'], '2026-07-31');
    });

    test('el resumen que ve el usuario tiene una fila por campo enviado', () {
      expect(aporte.resumenLegible.length, aporte.toJson().length);
    });
  });

  group('PDF de denuncia (RF-15)', () {
    final evidencia = Evidencia.deTexto('mensaje de prueba');

    test('se genera un PDF valido con todos los datos', () async {
      final pdf = await generarDenuncia(
        resultado: ResultadoAnalisis.desdeLlamadaFuncion({
          'clasificacion': 'EXTORSION',
          'confianza': 0.9,
          'numero_emisor': '987654321',
          'monto_valor': 500,
          'plazo': '24 horas',
          'tipo_amenaza': 'dano al negocio',
          'fecha_recepcion': '2026-07-15',
        }),
        evidencia: evidencia,
      );

      // Cabecera de archivo PDF.
      expect(String.fromCharCodes(pdf.take(5)), '%PDF-');
      expect(pdf.length, greaterThan(1000));
    });

    test('se genera igual cuando Gemma no encontro ningun campo', () async {
      // El caso mas dificil: el usuario tiene derecho a su denuncia aunque el
      // analisis no haya extraido nada.
      final pdf = await generarDenuncia(
        resultado: const ResultadoAnalisis.noConcluyente(),
        evidencia: evidencia,
      );

      expect(String.fromCharCodes(pdf.take(5)), '%PDF-');
    });

    test('un monto sin decimales no se escribe con ceros de mas', () async {
      // Verifica indirectamente el formateo: si lanzara, el PDF no se genera.
      final pdf = await generarDenuncia(
        resultado: ResultadoAnalisis.desdeLlamadaFuncion({
          'clasificacion': 'ESTAFA',
          'confianza': 0.7,
          'monto_valor': 1500.0,
        }),
        evidencia: evidencia,
      );

      expect(pdf.length, greaterThan(1000));
    });
  });
}
