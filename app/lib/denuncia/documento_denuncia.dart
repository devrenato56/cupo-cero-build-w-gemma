/// Generación del PDF de denuncia (RF-15).
///
/// Sigue la estructura de seis secciones especificada en
/// `markdowns/FORMATO_DENUNCIA.md`, construida sobre el Art. 328 del NCPP
/// (modificado por Ley 32332) y el Art. 200 del Código Penal.
///
/// ## Los datos del denunciante van en blanco, a propósito
///
/// El Art. 328 exige la identidad del denunciante. RF-01 exige que la app no
/// pida nombre, DNI ni domicilio. Las dos reglas conviven porque el documento
/// **deja esos campos como líneas en blanco** que la persona completa a mano al
/// presentarlo, fuera del sistema.
///
/// Gracias a eso, la afirmación "el sistema no captura datos personales en
/// ningún momento" es literalmente cierta, sin matices ni excepciones.
///
/// ## Un campo que Gemma no encontró se omite
///
/// Si un dato llegó en `null` y el usuario no lo completó en la pantalla de
/// revisión, la frase que lo mencionaría no se escribe. Nunca se rellena con un
/// valor genérico. Vale más una denuncia con un dato menos que una con un dato
/// falso: este documento se presenta ante el Ministerio Público.
library;

import 'dart:typed_data';

import 'package:pdf/pdf.dart';
import 'package:pdf/widgets.dart' as pw;

import '../gemma/resultado_analisis.dart';
import 'evidencia.dart';

/// Construye el PDF de la denuncia y devuelve sus bytes.
Future<Uint8List> generarDenuncia({
  required ResultadoAnalisis resultado,
  required Evidencia evidencia,
}) async {
  final doc = pw.Document(
    title: 'Denuncia penal',
    author: 'Generado con Cupo Cero',
  );

  doc.addPage(
    pw.MultiPage(
      pageFormat: PdfPageFormat.a4,
      margin: const pw.EdgeInsets.fromLTRB(56, 48, 56, 48),
      footer: (context) => pw.Column(
        children: [
          pw.Divider(color: PdfColors.grey400, height: 12),
          pw.Row(
            mainAxisAlignment: pw.MainAxisAlignment.spaceBetween,
            children: [
              pw.Text(
                'Documento generado con Cupo Cero. '
                'El análisis se realizó en el dispositivo del denunciante.',
                style: const pw.TextStyle(fontSize: 7.5, color: PdfColors.grey700),
              ),
              pw.Text(
                'Página ${context.pageNumber} de ${context.pagesCount}',
                style: const pw.TextStyle(fontSize: 7.5, color: PdfColors.grey700),
              ),
            ],
          ),
        ],
      ),
      build: (context) => [
        _encabezado(),
        pw.SizedBox(height: 24),
        _seccionDenunciante(),
        _seccionHechos(resultado, evidencia),
        _seccionResponsable(resultado),
        _seccionFundamentos(resultado),
        _seccionMediosProbatorios(evidencia),
        _seccionPetitorio(),
        pw.SizedBox(height: 28),
        _firma(),
      ],
    ),
  );

  return doc.save();
}

pw.Widget _encabezado() {
  return pw.Column(
    crossAxisAlignment: pw.CrossAxisAlignment.start,
    children: [
      pw.Text(
        'SEÑOR FISCAL PROVINCIAL PENAL DE TURNO DE',
        style: pw.TextStyle(fontSize: 12, fontWeight: pw.FontWeight.bold),
      ),
      pw.SizedBox(height: 10),
      // Distrito fiscal en blanco: depende de dónde se presente la denuncia.
      _lineaEnBlanco(ancho: 320),
      pw.SizedBox(height: 20),
      pw.Center(
        child: pw.Text(
          'DENUNCIA PENAL',
          style: pw.TextStyle(fontSize: 15, fontWeight: pw.FontWeight.bold),
        ),
      ),
    ],
  );
}

pw.Widget _seccionDenunciante() {
  return _seccion(
    'I. DATOS DEL DENUNCIANTE',
    [
      pw.Text(
        'Complete estos datos a mano antes de presentar la denuncia.',
        style: pw.TextStyle(
          fontSize: 9,
          color: PdfColors.grey700,
          fontStyle: pw.FontStyle.italic,
        ),
      ),
      pw.SizedBox(height: 12),
      _campoEnBlanco('Nombres y apellidos'),
      _campoEnBlanco('Documento de identidad (DNI)'),
      _campoEnBlanco('Domicilio'),
      _campoEnBlanco('Teléfono de contacto'),
    ],
  );
}

pw.Widget _seccionHechos(ResultadoAnalisis r, Evidencia evidencia) {
  return _seccion(
    'II. HECHOS DENUNCIADOS',
    [pw.Text(_narrarHechos(r, evidencia), style: _cuerpo, textAlign: pw.TextAlign.justify)],
  );
}

pw.Widget _seccionResponsable(ResultadoAnalisis r) {
  final sinDatos = r.numeroEmisor == null && r.cuentaDestino == null;

  return _seccion(
    'III. DATOS DEL PRESUNTO RESPONSABLE',
    [
      pw.Text(
        'Conforme al Art. 328 del NCPP, se individualiza al presunto '
        'responsable en la medida de lo posible con la información disponible.',
        style: pw.TextStyle(fontSize: 9, color: PdfColors.grey700),
      ),
      pw.SizedBox(height: 10),
      if (sinDatos)
        pw.Text(
          'El mensaje no contiene datos que permitan individualizar al '
          'presunto responsable.',
          style: _cuerpo,
        )
      else ...[
        if (r.numeroEmisor case final numero?)
          _dato('Número desde el que se envió el mensaje', numero),
        if (r.cuentaDestino case final cuenta?)
          _dato('Cuenta o número indicado para el depósito', cuenta),
      ],
    ],
  );
}

pw.Widget _seccionFundamentos(ResultadoAnalisis r) {
  // La clasificación determina qué tipo penal se cita. NO_CONCLUYENTE no cita
  // ningún artículo del Código Penal: el sistema no está en condiciones de
  // afirmar qué delito se configura, y decirlo es más honesto que elegir uno.
  final (articulo, descripcion) = switch (r.clasificacion) {
    Clasificacion.extorsion => (
        'Artículo 200 del Código Penal — Extorsión',
        'Los hechos descritos podrían configurar el delito de extorsión, que '
            'sanciona a quien, mediante violencia o amenaza, obliga a una '
            'persona a otorgar al agente una ventaja económica indebida.',
      ),
    Clasificacion.amenaza => (
        'Artículo 151 del Código Penal — Coacción',
        'Los hechos descritos podrían configurar una amenaza dirigida a '
            'obligar a la persona a hacer lo que la ley no manda.',
      ),
    Clasificacion.estafa => (
        'Artículo 196 del Código Penal — Estafa',
        'Los hechos descritos podrían configurar el delito de estafa, que '
            'sanciona a quien obtiene un provecho ilícito en perjuicio de un '
            'tercero mediante engaño, astucia o ardid.',
      ),
    Clasificacion.noConcluyente => (
        'Calificación jurídica reservada al Ministerio Público',
        'Los hechos se ponen en conocimiento de la autoridad sin proponer una '
            'calificación jurídica, para que sea el Ministerio Público quien '
            'determine el tipo penal que corresponda.',
      ),
  };

  return _seccion(
    'IV. FUNDAMENTOS DE HECHO Y DE DERECHO',
    [
      pw.Text(articulo, style: _cuerpoNegrita),
      pw.SizedBox(height: 6),
      pw.Text(descripcion, style: _cuerpo, textAlign: pw.TextAlign.justify),
      pw.SizedBox(height: 12),
      pw.Text('Artículo 328 del Código Procesal Penal', style: _cuerpoNegrita),
      pw.SizedBox(height: 6),
      pw.Text(
        'La presente denuncia se formula por escrito, conteniendo la identidad '
        'del denunciante, una narración detallada y veraz de los hechos y, en '
        'cuanto ha sido posible, la individualización del presunto '
        'responsable, conforme a lo dispuesto por el citado artículo.',
        style: _cuerpo,
        textAlign: pw.TextAlign.justify,
      ),
    ],
  );
}

pw.Widget _seccionMediosProbatorios(Evidencia evidencia) {
  return _seccion(
    'V. MEDIOS PROBATORIOS',
    [
      pw.Text(
        '1. ${evidencia.tipo.descripcion}, en poder del denunciante.',
        style: _cuerpo,
      ),
      pw.SizedBox(height: 10),
      pw.Text(
        'Para efectos de cadena de custodia se consigna la huella digital '
        'criptográfica de la evidencia, calculada en el dispositivo del '
        'denunciante en el momento del análisis. Esta huella permite verificar '
        'que el archivo conservado no ha sido alterado desde esa fecha.',
        style: _cuerpo,
        textAlign: pw.TextAlign.justify,
      ),
      pw.SizedBox(height: 12),
      pw.Container(
        width: double.infinity,
        padding: const pw.EdgeInsets.all(10),
        decoration: pw.BoxDecoration(
          border: pw.Border.all(color: PdfColors.grey500),
          color: PdfColors.grey100,
        ),
        child: pw.Column(
          crossAxisAlignment: pw.CrossAxisAlignment.start,
          children: [
            pw.Text('Algoritmo: SHA-256', style: _pequeno),
            pw.SizedBox(height: 4),
            pw.Text('Huella digital de la evidencia:', style: _pequeno),
            pw.SizedBox(height: 3),
            pw.Text(
              evidencia.hashLegible,
              style: pw.TextStyle(fontSize: 8.5, font: pw.Font.courier()),
            ),
            pw.SizedBox(height: 6),
            pw.Text(
              'Fecha y hora del análisis: ${_fechaHoraLarga(evidencia.momento)}',
              style: _pequeno,
            ),
          ],
        ),
      ),
    ],
  );
}

pw.Widget _seccionPetitorio() {
  return _seccion(
    'VI. PETITORIO',
    [
      pw.Text(
        'POR TANTO: solicito a usted señor Fiscal admitir la presente denuncia, '
        'disponer las diligencias preliminares que correspondan y darle el '
        'trámite de ley.',
        style: _cuerpo,
        textAlign: pw.TextAlign.justify,
      ),
    ],
  );
}

pw.Widget _firma() {
  return pw.Column(
    crossAxisAlignment: pw.CrossAxisAlignment.start,
    children: [
      pw.Row(
        children: [
          pw.Text('Lugar y fecha: ', style: _cuerpo),
          _lineaEnBlanco(ancho: 240),
        ],
      ),
      pw.SizedBox(height: 40),
      pw.Row(
        mainAxisAlignment: pw.MainAxisAlignment.spaceBetween,
        crossAxisAlignment: pw.CrossAxisAlignment.end,
        children: [
          pw.Column(
            crossAxisAlignment: pw.CrossAxisAlignment.center,
            children: [
              pw.Container(width: 200, height: 1, color: PdfColors.black),
              pw.SizedBox(height: 4),
              pw.Text('Firma del denunciante', style: _pequeno),
            ],
          ),
          pw.Column(
            crossAxisAlignment: pw.CrossAxisAlignment.center,
            children: [
              pw.Container(
                width: 90,
                height: 90,
                decoration: pw.BoxDecoration(
                  border: pw.Border.all(color: PdfColors.grey600),
                ),
              ),
              pw.SizedBox(height: 4),
              pw.Text('Huella digital', style: _pequeno),
            ],
          ),
        ],
      ),
    ],
  );
}

/// Redacta la narración de los hechos con los datos disponibles.
///
/// Cada frase se agrega solo si su dato existe. Un `null` no produce un hueco
/// ni un relleno: produce una oración más corta.
String _narrarHechos(ResultadoAnalisis r, Evidencia evidencia) {
  final partes = <String>[];

  // Apertura. La fecha del hecho es la que el mensaje declara; si no aparece,
  // se usa la del análisis, diciendo con todas sus letras cuál de las dos es.
  if (r.fechaRecepcion case final fecha?) {
    partes.add(
      'Con fecha $fecha recibí en mi teléfono un mensaje de contenido '
      'intimidatorio proveniente de un tercero desconocido.',
    );
  } else {
    partes.add(
      'Recibí en mi teléfono un mensaje de contenido intimidatorio proveniente '
      'de un tercero desconocido. El mensaje no consigna la fecha en que fue '
      'enviado; fue documentado el ${_fechaLarga(evidencia.momento)}.',
    );
  }

  // Exigencia económica.
  final monto = r.monto.valor;
  if (monto != null) {
    final cifra = _montoLegible(monto, r.monto.moneda);
    if (r.plazo case final plazo?) {
      partes.add(
        'En dicho mensaje se me exige la entrega de $cifra, otorgándoseme como '
        'plazo $plazo para efectuar el pago.',
      );
    } else {
      partes.add('En dicho mensaje se me exige la entrega de $cifra.');
    }
  } else if (r.plazo case final plazo?) {
    partes.add(
      'En dicho mensaje se me otorga como plazo $plazo para acceder a lo '
      'requerido, sin precisarse un monto determinado.',
    );
  }

  // Amenaza.
  if (r.tipoAmenaza case final amenaza?) {
    partes.add(
      'El requerimiento se formula bajo amenaza de $amenaza en caso de no '
      'acceder a lo exigido.',
    );
  }

  // Destino del pago.
  if (r.cuentaDestino case final cuenta?) {
    partes.add('Se me indicó efectuar el depósito en $cuenta.');
  }

  partes.add(
    'Los hechos descritos me han causado temor fundado por mi integridad y la '
    'de mi familia, razón por la cual acudo a su despacho.',
  );

  return partes.join(' ');
}

// --- Piezas reutilizables ---

const _cuerpo = pw.TextStyle(fontSize: 10.5, lineSpacing: 3.5);
final _cuerpoNegrita = pw.TextStyle(
  fontSize: 10.5,
  lineSpacing: 3.5,
  fontWeight: pw.FontWeight.bold,
);
const _pequeno = pw.TextStyle(fontSize: 8.5, color: PdfColors.grey800);

pw.Widget _seccion(String titulo, List<pw.Widget> hijos) {
  return pw.Container(
    margin: const pw.EdgeInsets.only(bottom: 20),
    child: pw.Column(
      crossAxisAlignment: pw.CrossAxisAlignment.start,
      children: [
        pw.Text(
          titulo,
          style: pw.TextStyle(fontSize: 11, fontWeight: pw.FontWeight.bold),
        ),
        pw.Divider(color: PdfColors.grey600, height: 10),
        ...hijos,
      ],
    ),
  );
}

pw.Widget _campoEnBlanco(String etiqueta) {
  return pw.Container(
    margin: const pw.EdgeInsets.only(bottom: 16),
    child: pw.Row(
      crossAxisAlignment: pw.CrossAxisAlignment.end,
      children: [
        pw.Text('$etiqueta: ', style: _cuerpo),
        pw.Expanded(
          child: pw.Container(height: 1, color: PdfColors.grey600),
        ),
      ],
    ),
  );
}

pw.Widget _lineaEnBlanco({required double ancho}) {
  return pw.Container(width: ancho, height: 1, color: PdfColors.grey600);
}

pw.Widget _dato(String etiqueta, String valor) {
  return pw.Container(
    margin: const pw.EdgeInsets.only(bottom: 8),
    child: pw.RichText(
      text: pw.TextSpan(
        children: [
          pw.TextSpan(text: '$etiqueta: ', style: _cuerpoNegrita),
          pw.TextSpan(text: valor, style: _cuerpo),
        ],
      ),
    ),
  );
}

String _montoLegible(num valor, String moneda) {
  final simbolo = moneda == 'PEN' ? 'S/' : moneda;
  final entero = valor == valor.roundToDouble()
      ? valor.round().toString()
      : valor.toStringAsFixed(2);
  return '$simbolo $entero';
}

const _meses = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'setiembre', 'octubre', 'noviembre', 'diciembre',
];

String _fechaLarga(DateTime f) =>
    '${f.day} de ${_meses[f.month - 1]} de ${f.year}';

String _fechaHoraLarga(DateTime f) {
  final hh = f.hour.toString().padLeft(2, '0');
  final mm = f.minute.toString().padLeft(2, '0');
  return '${_fechaLarga(f)}, $hh:$mm horas';
}
