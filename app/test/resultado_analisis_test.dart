/// Tests del parseo de la respuesta de Gemma.
///
/// Corren en la laptop con `flutter test`, sin celular y sin modelo cargado.
/// Lo que se prueba aca es la barrera entre "lo que el modelo devolvio" y "lo
/// que termina escrito en una denuncia formal": es donde un dato inventado
/// haria dano real, y no depende del hardware.
library;

import 'package:cupo_cero/gemma/resultado_analisis.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  group('Un campo ausente nunca se rellena', () {
    test('la llave que no viene queda en null', () {
      final r = ResultadoAnalisis.desdeLlamadaFuncion({
        'clasificacion': 'EXTORSION',
        'confianza': 0.9,
      });

      expect(r.numeroEmisor, isNull);
      expect(r.monto.valor, isNull);
      expect(r.plazo, isNull);
      expect(r.cuentaDestino, isNull);
      expect(r.tipoAmenaza, isNull);
      expect(r.fechaRecepcion, isNull);
    });

    test('la cadena vacia no cuenta como dato', () {
      final r = ResultadoAnalisis.desdeLlamadaFuncion({
        'clasificacion': 'AMENAZA',
        'confianza': 0.5,
        'plazo': '',
        'cuenta_destino': '   ',
      });

      expect(r.plazo, isNull);
      expect(r.cuentaDestino, isNull);
    });

    test('los rellenos con los que un modelo simula haber encontrado algo '
        'se descartan', () {
      // Un LLM pequenio muchas veces escribe "no especificado" en vez de
      // omitir el campo. Eso llegaria al PDF como si fuera un dato.
      for (final relleno in ['null', 'N/A', 'no especificado', '-', 'ninguno']) {
        final r = ResultadoAnalisis.desdeLlamadaFuncion({
          'clasificacion': 'EXTORSION',
          'confianza': 0.8,
          'numero_emisor': relleno,
        });
        expect(r.numeroEmisor, isNull, reason: 'fallo con "$relleno"');
      }
    });
  });

  group('Clasificacion', () {
    test('reconoce los cuatro valores del contrato', () {
      // Fuente de verdad: prompts/schema.json
      expect(Clasificacion.desdeTexto('EXTORSION'), Clasificacion.extorsion);
      expect(Clasificacion.desdeTexto('AMENAZA'), Clasificacion.amenaza);
      expect(Clasificacion.desdeTexto('ESTAFA'), Clasificacion.estafa);
      expect(
        Clasificacion.desdeTexto('NO_CONCLUYENTE'),
        Clasificacion.noConcluyente,
      );
    });

    test('una categoria inventada por el modelo cae en NO_CONCLUYENTE', () {
      // Ante la duda el sistema admite que no sabe. Nunca elige por su cuenta.
      expect(
        Clasificacion.desdeTexto('SECUESTRO'),
        Clasificacion.noConcluyente,
      );
      expect(Clasificacion.desdeTexto(null), Clasificacion.noConcluyente);
    });
  });

  group('Monto', () {
    test('acepta el numero venga como sea', () {
      num? montoDe(Object? crudo) => ResultadoAnalisis.desdeLlamadaFuncion({
            'clasificacion': 'EXTORSION',
            'confianza': 1.0,
            'monto_valor': crudo,
          }).monto.valor;

      expect(montoDe(500), 500);
      expect(montoDe('500'), 500);
      expect(montoDe('S/ 500'), 500);
      // Formato peruano: la coma separa miles.
      expect(montoDe('S/. 2,000.00'), 2000);
    });

    test('un mensaje que amenaza sin cifra deja el monto vacio', () {
      // Caso M11 del dataset: "que bonito le esta quedando su local...".
      final r = ResultadoAnalisis.desdeLlamadaFuncion({
        'clasificacion': 'EXTORSION',
        'confianza': 0.7,
        'tipo_amenaza': 'danio al negocio',
      });

      expect(r.clasificacion, Clasificacion.extorsion);
      expect(r.monto.valor, isNull);
    });

    test('la moneda por defecto es soles', () {
      final r = ResultadoAnalisis.desdeLlamadaFuncion({
        'clasificacion': 'EXTORSION',
        'confianza': 1.0,
        'monto_valor': 300,
      });
      expect(r.monto.moneda, 'PEN');
    });
  });

  group('Fecha', () {
    test('acepta YYYY-MM-DD', () {
      final r = ResultadoAnalisis.desdeLlamadaFuncion({
        'clasificacion': 'EXTORSION',
        'confianza': 1.0,
        'fecha_recepcion': '2026-07-15',
      });
      expect(r.fechaRecepcion, '2026-07-15');
    });

    test('rechaza otros formatos', () {
      final r = ResultadoAnalisis.desdeLlamadaFuncion({
        'clasificacion': 'EXTORSION',
        'confianza': 1.0,
        'fecha_recepcion': '15/07/2026',
      });
      expect(r.fechaRecepcion, isNull);
    });

    test('rechaza una fecha con formato correcto que no existe', () {
      // 31 de febrero pasa el patron YYYY-MM-DD pero no es una fecha.
      final r = ResultadoAnalisis.desdeLlamadaFuncion({
        'clasificacion': 'EXTORSION',
        'confianza': 1.0,
        'fecha_recepcion': '2026-02-31',
      });
      expect(r.fechaRecepcion, isNull);
    });
  });

  group('Confianza', () {
    test('se acota entre 0 y 1', () {
      double confianzaDe(Object? crudo) =>
          ResultadoAnalisis.desdeLlamadaFuncion({
            'clasificacion': 'EXTORSION',
            'confianza': crudo,
          }).confianza;

      expect(confianzaDe(0.85), 0.85);
      expect(confianzaDe(95), 1.0);
      expect(confianzaDe(-1), 0.0);
      expect(confianzaDe('ilegible'), 0.0);
    });
  });

  group('Contrato de salida', () {
    test('toJson tiene exactamente la forma de prompts/schema.json', () {
      final json = const ResultadoAnalisis.noConcluyente().toJson();

      expect(
        json.keys.toSet(),
        {
          'clasificacion',
          'confianza',
          'numero_emisor',
          'monto',
          'plazo',
          'cuenta_destino',
          'tipo_amenaza',
          'fecha_recepcion',
        },
      );
      expect(json['monto'], {'valor': null, 'moneda': 'PEN'});
    });

    test('origen no viaja en el JSON del contrato', () {
      // Es un campo interno de la app, no parte del esquema acordado.
      expect(
        const ResultadoAnalisis.noConcluyente().toJson().containsKey('origen'),
        isFalse,
      );
    });

    test('el resultado no concluyente sale con todo vacio', () {
      const r = ResultadoAnalisis.noConcluyente();

      expect(r.clasificacion, Clasificacion.noConcluyente);
      expect(r.confianza, 0.0);
      expect(r.monto.valor, isNull);
      expect(r.numeroEmisor, isNull);
    });
  });

  group('Edicion manual (RF-11)', () {
    ResultadoAnalisis original() => ResultadoAnalisis.desdeLlamadaFuncion({
          'clasificacion': 'EXTORSION',
          'confianza': 0.6,
          'numero_emisor': '987654321',
          'monto_valor': 50,
          'plazo': '24 horas',
          'cuenta_destino': 'BCP 191',
          'tipo_amenaza': 'dano al negocio',
          'fecha_recepcion': '2026-07-15',
        });

    test('copyWith corrige un campo sin tocar los demas', () {
      // El usuario ve en pantalla que el modelo leyo mal el monto.
      final corregido = original().copyWith(monto: const Monto(valor: 500));

      expect(corregido.monto.valor, 500);
      expect(corregido.numeroEmisor, '987654321');
      expect(corregido.clasificacion, Clasificacion.extorsion);
    });

    group('borrar un campo lo deja vacio', () {
      // Un copyWith normal usa `?? this.campo`, con lo cual pasar null
      // significa "no lo toques" y el dato borrado reaparecia intacto. Esto
      // se vio en el dispositivo: el usuario borraba un dato inventado por el
      // modelo, guardaba, y el dato volvia.

      test('numero_emisor', () {
        expect(original().copyWith(numeroEmisor: null).numeroEmisor, isNull);
      });

      test('plazo', () {
        expect(original().copyWith(plazo: null).plazo, isNull);
      });

      test('cuenta_destino', () {
        expect(original().copyWith(cuentaDestino: null).cuentaDestino, isNull);
      });

      test('tipo_amenaza', () {
        expect(original().copyWith(tipoAmenaza: null).tipoAmenaza, isNull);
      });

      test('fecha_recepcion', () {
        expect(
          original().copyWith(fechaRecepcion: null).fechaRecepcion,
          isNull,
        );
      });

      test('el monto', () {
        expect(
          original().copyWith(monto: const Monto(valor: null)).monto.valor,
          isNull,
        );
      });
    });

    test('no pasar un campo lo conserva; pasar null lo borra', () {
      final r = original();

      // Sin mencionar numeroEmisor: se conserva.
      expect(r.copyWith(plazo: 'hoy').numeroEmisor, '987654321');
      // Mencionandolo con null: se borra.
      expect(r.copyWith(numeroEmisor: null).plazo, '24 horas');
    });

    test('borrar un campo no arrastra a los demas', () {
      final sinNumero = original().copyWith(numeroEmisor: null);

      expect(sinNumero.numeroEmisor, isNull);
      expect(sinNumero.plazo, '24 horas');
      expect(sinNumero.cuentaDestino, 'BCP 191');
      expect(sinNumero.tipoAmenaza, 'dano al negocio');
      expect(sinNumero.fechaRecepcion, '2026-07-15');
      expect(sinNumero.monto.valor, 50);
    });

    test('un campo borrado sale null en el JSON del contrato', () {
      // Es lo que despues hace que la frase se omita en el PDF.
      final json = original().copyWith(cuentaDestino: null).toJson();

      expect(json['cuenta_destino'], isNull);
      expect(json.containsKey('cuenta_destino'), isTrue);
    });
  });
}
