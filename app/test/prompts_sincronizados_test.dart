/// Verifica que los prompts documentados y los ejecutados sean el mismo texto.
///
/// El repositorio de Cupo Cero es publico y se usa para validar la autenticidad
/// del proyecto: un juez va a abrir `prompts/extraccion.md` y `prompts/
/// clasificacion.md` y va a asumir que eso es lo que corre en el telefono.
///
/// Si alguien edita el .md y se olvida del .dart (o al reves), esa suposicion
/// deja de ser cierta y el repositorio pasa a afirmar algo falso, que es causal
/// de descalificacion. Este test convierte ese riesgo en un error de build.
library;

import 'dart:io';

import 'package:cupo_cero/gemma/prompts.dart';
import 'package:flutter_test/flutter_test.dart';

/// Saca el texto del prompt de un archivo .md.
///
/// El prompt vive entre dos marcadores HTML, que en markdown renderizado son
/// invisibles. Todo lo que esta fuera de ellos es documentacion para humanos y
/// no se le manda al modelo.
String prompt(String rutaRelativa) {
  final archivo = File(rutaRelativa);
  if (!archivo.existsSync()) {
    fail(
      'No se encontro $rutaRelativa. Los tests corren desde app/, '
      'asi que la ruta a los prompts sube un nivel.',
    );
  }

  final contenido = archivo.readAsStringSync();
  final desde = contenido.indexOf('<!-- PROMPT:INICIO -->');
  final hasta = contenido.indexOf('<!-- PROMPT:FIN -->');

  if (desde == -1 || hasta == -1) {
    fail('$rutaRelativa no tiene los marcadores PROMPT:INICIO / PROMPT:FIN.');
  }

  return contenido
      .substring(desde + '<!-- PROMPT:INICIO -->'.length, hasta)
      // Git en Windows deja los .md con CRLF, mientras que las constantes de
      // prompts.dart siempre traen LF. Sin esta linea el test fallaba en las
      // maquinas del equipo por el final de linea, no por el contenido — y un
      // guardian que falla siempre deja de vigilar nada, porque se ignora.
      .replaceAll('\r\n', '\n')
      .trim();
}

/// Deja el texto comparable: en mayusculas y en una sola linea.
///
/// Sirve para que los tests de contenido no dependan de donde cae un salto de
/// linea ni de si una palabra se escribio en mayuscula o minuscula.
String normalizar(String texto) =>
    texto.toUpperCase().replaceAll(RegExp(r'\s+'), ' ');

void main() {
  const ayuda = 'El .md y prompts.dart se desincronizaron. '
      'Copia el texto de uno al otro: el repositorio publico tiene que '
      'mostrar exactamente lo que corre en el dispositivo.';

  test('prompts/extraccion.md coincide con promptExtraccion', () {
    expect(prompt('../prompts/extraccion.md'), promptExtraccion, reason: ayuda);
  });

  test('prompts/clasificacion.md coincide con promptClasificacion', () {
    expect(
      prompt('../prompts/clasificacion.md'),
      promptClasificacion,
      reason: ayuda,
    );
  });

  group('Contenido que no se puede perder en una edicion', () {
    test('la instruccion de sistema junta las dos partes', () {
      expect(instruccionSistema, contains(promptExtraccion));
      expect(instruccionSistema, contains(promptClasificacion));
    });

    // Estos tests buscan la INTENCION de cada regla, no una frase literal: los
    // prompts se reescriben seguido para ajustar precision o velocidad, y un
    // test atado a la redaccion exacta se rompe en cada edicion sin que se haya
    // perdido nada. Lo que no puede desaparecer es la regla.
    //
    // Por eso se compara sobre el texto normalizado: en mayusculas y con los
    // saltos de linea convertidos en espacios, para que una frase partida en
    // dos renglones ("pagar o no\npagar") siga contando como presente.
    final extraccion = normalizar(promptExtraccion);
    final clasificacion = normalizar(promptClasificacion);

    test('sigue prohibido inventar datos (regla no negociable #9)', () {
      expect(extraccion, contains('NO INVENTE'));
      expect(extraccion, contains('NULL'));
    });

    test('sigue prohibido aconsejar a la victima (RF-19)', () {
      expect(extraccion, contains('NO ACONSEJE'));
      expect(extraccion, contains('PAGAR O NO PAGAR'));
    });

    test('sigue diciendo que los datos son del remitente (RF-12)', () {
      expect(extraccion, contains('REMITENTE'));
      expect(extraccion, contains('EXTORSIONADOR'));
    });

    test('sigue estando la regla de Yape que arreglo el bug del caso M01', () {
      expect(extraccion, contains('YAPE'));
      expect(
        extraccion,
        contains('NUMERO_EMISOR'),
        reason: 'Sin esta regla el numero de Yape solo llena cuenta_destino.',
      );
      expect(
        extraccion,
        contains('CUENTA_DESTINO'),
        reason: 'La regla tiene que nombrar los dos campos que se llenan.',
      );
    });

    test('sigue estando el criterio de cupo disfrazado (caso M03)', () {
      // Lo que hizo que M03 pasara de NO_CONCLUYENTE a EXTORSION.
      expect(clasificacion, contains('ENCARGADO DE LA ZONA'));
      expect(clasificacion, contains('APORTE'));
    });

    test('NO_CONCLUYENTE sigue siendo una categoria valida (RF-09)', () {
      expect(promptClasificacion, contains('NO_CONCLUYENTE'));
    });

    test('las cuatro categorias del contrato siguen presentes', () {
      // Fuente de verdad: prompts/schema.json
      for (final categoria in [
        'EXTORSION',
        'AMENAZA',
        'ESTAFA',
        'NO_CONCLUYENTE',
      ]) {
        expect(promptClasificacion, contains(categoria));
      }
    });
  });
}
