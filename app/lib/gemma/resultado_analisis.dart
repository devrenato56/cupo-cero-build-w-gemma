/// Resultado del analisis de un mensaje extorsivo.
///
/// Es la traduccion a Dart del contrato `prompts/schema.json`. Ese archivo
/// manda: si cambia el JSON, cambia esta clase, nunca al reves.
///
/// REGLA CENTRAL DEL PROYECTO: un campo que no aparece en el mensaje vale
/// `null`. Nunca cadena vacia, nunca un valor plausible inventado. Estos datos
/// terminan escritos en un PDF de denuncia formal ante el Ministerio Publico;
/// un monto inventado ahi no es un bug de software, es una declaracion falsa.
library;

/// Clasificacion del mensaje segun la tipificacion penal peruana.
enum Clasificacion {
  extorsion('EXTORSION'),
  amenaza('AMENAZA'),
  estafa('ESTAFA'),

  /// El modelo no pudo determinar la categoria con seguridad.
  ///
  /// No es un caso de error: es una respuesta valida y obligatoria (RF-09).
  /// Un modelo que nunca duda pierde credibilidad, y en este dominio un falso
  /// positivo convierte a un cobrador legitimo en extorsionador.
  noConcluyente('NO_CONCLUYENTE');

  const Clasificacion(this.valor);

  /// El literal exacto que viaja en el JSON de `prompts/schema.json`.
  final String valor;

  /// Convierte el texto devuelto por Gemma a un valor del enum.
  ///
  /// Cualquier cosa que no reconozcamos cae en [noConcluyente]. Preferimos
  /// admitir que no sabemos antes que adivinar la categoria.
  static Clasificacion desdeTexto(Object? texto) {
    final normalizado = texto?.toString().trim().toUpperCase();
    for (final c in Clasificacion.values) {
      if (c.valor == normalizado) return c;
    }
    return Clasificacion.noConcluyente;
  }
}

/// De donde salio este analisis.
///
/// Existe para que la interfaz no pueda afirmar algo que no ocurrio. Si algun
/// dia se activa el fallback en la nube (tarea A.1.2), la UI tiene que poder
/// distinguir los dos casos y decir la verdad en pantalla.
enum OrigenAnalisis {
  /// Gemma corrio en el telefono. El mensaje nunca salio del dispositivo.
  dispositivo,

  /// El mensaje se envio a un servidor. Solo si el equipo activa el fallback.
  nube,
}

/// Monto exigido por el extorsionador.
class Monto {
  const Monto({required this.valor, this.moneda = 'PEN'});

  /// Cifra exigida. `null` cuando el mensaje amenaza sin pedir una cantidad
  /// concreta (pasa de verdad: ver los casos M11 y M18 del dataset de prueba).
  final num? valor;

  /// Codigo ISO de la moneda. Por defecto soles peruanos.
  final String moneda;

  Map<String, dynamic> toJson() => {'valor': valor, 'moneda': moneda};

  /// Reconstruye un monto guardado en el dispositivo.
  factory Monto.desdeJson(Map<String, dynamic> json) => Monto(
        valor: _comoNumero(json['valor']),
        moneda: _comoTexto(json['moneda']) ?? 'PEN',
      );
}

/// Los datos extraidos de un mensaje, mas su clasificacion.
class ResultadoAnalisis {
  const ResultadoAnalisis({
    required this.clasificacion,
    required this.confianza,
    this.numeroEmisor,
    this.monto = const Monto(valor: null),
    this.plazo,
    this.cuentaDestino,
    this.tipoAmenaza,
    this.fechaRecepcion,
    this.origen = OrigenAnalisis.dispositivo,
  });

  /// Resultado vacio, para cuando el analisis no llego a ninguna conclusion.
  ///
  /// Se usa cuando Gemma no devuelve una llamada a funcion valida. Es la
  /// respuesta honesta ante un fallo: la app muestra "no concluyente" y el
  /// usuario completa los campos a mano (RF-11). Nunca se inventa un relleno.
  const ResultadoAnalisis.noConcluyente({
    this.origen = OrigenAnalisis.dispositivo,
  })  : clasificacion = Clasificacion.noConcluyente,
        confianza = 0.0,
        numeroEmisor = null,
        monto = const Monto(valor: null),
        plazo = null,
        cuentaDestino = null,
        tipoAmenaza = null,
        fechaRecepcion = null;

  // --- Los 6 campos de RF-08, todos del EXTORSIONADOR, no del usuario ---

  /// Numero desde el que llego el mensaje. Es el del extorsionador (RF-12).
  final String? numeroEmisor;

  /// Cuanto exige. `null` si el mensaje no menciona cifra.
  final Monto monto;

  /// Plazo tal como lo escribio el extorsionador ("24 horas", "hasta el viernes").
  final String? plazo;

  /// Cuenta bancaria, CCI o numero de Yape/Plin donde exige el deposito.
  final String? cuentaDestino;

  /// Que amenaza concretamente (danio al negocio, a la familia, difusion de fotos).
  final String? tipoAmenaza;

  /// Fecha de recepcion en formato `YYYY-MM-DD`.
  final String? fechaRecepcion;

  // --- Clasificacion y metadatos ---

  final Clasificacion clasificacion;

  /// Que tan seguro esta el modelo, de 0.0 a 1.0.
  final double confianza;

  final OrigenAnalisis origen;

  /// Reconstruye el resultado a partir de los argumentos de la llamada a
  /// funcion que devuelve Gemma 4.
  ///
  /// Lee de forma defensiva: cualquier campo ausente, vacio o con un tipo
  /// inesperado se convierte en `null`. El modelo corre en un telefono y a
  /// veces devuelve basura; el trabajo de esta funcion es que la basura se
  /// vuelva un campo vacio que el usuario puede completar, y no un dato falso
  /// que el usuario podria no revisar.
  factory ResultadoAnalisis.desdeLlamadaFuncion(
    Map<String, dynamic> args, {
    OrigenAnalisis origen = OrigenAnalisis.dispositivo,
  }) {
    return ResultadoAnalisis(
      clasificacion: Clasificacion.desdeTexto(args['clasificacion']),
      confianza: _comoConfianza(args['confianza']),
      numeroEmisor: _comoTexto(args['numero_emisor']),
      monto: Monto(
        valor: _comoNumero(args['monto_valor']),
        moneda: _comoTexto(args['monto_moneda']) ?? 'PEN',
      ),
      plazo: _comoTexto(args['plazo']),
      cuentaDestino: _comoTexto(args['cuenta_destino']),
      tipoAmenaza: _comoTexto(args['tipo_amenaza']),
      fechaRecepcion: _comoFecha(args['fecha_recepcion']),
      origen: origen,
    );
  }

  /// Reconstruye un resultado guardado en el dispositivo.
  ///
  /// Lee la forma anidada de [toJson], que es la de `prompts/schema.json`. No
  /// confundir con [desdeLlamadaFuncion], que lee el esquema plano con el que
  /// se le pide el dato al modelo.
  factory ResultadoAnalisis.desdeJson(Map<String, dynamic> json) {
    return ResultadoAnalisis(
      clasificacion: Clasificacion.desdeTexto(json['clasificacion']),
      confianza: _comoConfianza(json['confianza']),
      numeroEmisor: _comoTexto(json['numero_emisor']),
      monto: json['monto'] is Map<String, dynamic>
          ? Monto.desdeJson(json['monto'] as Map<String, dynamic>)
          : const Monto(valor: null),
      plazo: _comoTexto(json['plazo']),
      cuentaDestino: _comoTexto(json['cuenta_destino']),
      tipoAmenaza: _comoTexto(json['tipo_amenaza']),
      fechaRecepcion: _comoFecha(json['fecha_recepcion']),
    );
  }

  /// Serializa con la forma exacta de `prompts/schema.json`.
  ///
  /// `origen` no se incluye a proposito: no forma parte del contrato de datos,
  /// vive solo del lado de la app para que la UI sepa que mostrar.
  Map<String, dynamic> toJson() => {
        'clasificacion': clasificacion.valor,
        'confianza': confianza,
        'numero_emisor': numeroEmisor,
        'monto': monto.toJson(),
        'plazo': plazo,
        'cuenta_destino': cuentaDestino,
        'tipo_amenaza': tipoAmenaza,
        'fecha_recepcion': fechaRecepcion,
      };

  /// Copia con campos cambiados. La usa la pantalla de revision (RF-11),
  /// donde el usuario corrige a mano lo que el modelo extrajo mal.
  ///
  /// **Pasar `null` borra el campo.** Un `copyWith` normal usa `?? this.campo`,
  /// con lo cual `null` significa "no lo toques" y se vuelve imposible vaciar
  /// un dato. Aca hace falta lo contrario: si el usuario borra el contenido de
  /// un campo es porque el modelo se lo invento y quiere que quede vacio, que
  /// es una correccion legitima y frecuente. Para distinguir "no lo toques" de
  /// "dejalo vacio" se usa el centinela [_sinCambio]: los parametros que no se
  /// pasan lo conservan, y cualquier valor explicito —incluido `null`— se
  /// escribe tal cual.
  ResultadoAnalisis copyWith({
    Clasificacion? clasificacion,
    double? confianza,
    Object? numeroEmisor = _sinCambio,
    Monto? monto,
    Object? plazo = _sinCambio,
    Object? cuentaDestino = _sinCambio,
    Object? tipoAmenaza = _sinCambio,
    Object? fechaRecepcion = _sinCambio,
  }) {
    return ResultadoAnalisis(
      clasificacion: clasificacion ?? this.clasificacion,
      confianza: confianza ?? this.confianza,
      numeroEmisor: _resolver(numeroEmisor, this.numeroEmisor),
      monto: monto ?? this.monto,
      plazo: _resolver(plazo, this.plazo),
      cuentaDestino: _resolver(cuentaDestino, this.cuentaDestino),
      tipoAmenaza: _resolver(tipoAmenaza, this.tipoAmenaza),
      fechaRecepcion: _resolver(fechaRecepcion, this.fechaRecepcion),
      origen: origen,
    );
  }
}

/// Marca "este parametro no se paso" en [ResultadoAnalisis.copyWith].
///
/// Existe para poder distinguirlo de un `null` explicito, que ahi significa
/// "borra este campo".
const Object _sinCambio = Object();

/// Devuelve el valor nuevo, o el anterior si no se paso ninguno.
String? _resolver(Object? nuevo, String? anterior) =>
    identical(nuevo, _sinCambio) ? anterior : nuevo as String?;

// --- Conversores defensivos ---
//
// Todos siguen la misma regla: ante la duda, `null`.

/// Texto util, o `null`.
///
/// Descarta ademas los rellenos tipicos con los que un modelo simula que
/// encontro algo: "null", "N/A", "no especificado", "-".
String? _comoTexto(Object? valor) {
  if (valor == null) return null;
  final texto = valor.toString().trim();
  if (texto.isEmpty) return null;
  const rellenos = {
    'null',
    'none',
    'n/a',
    'na',
    '-',
    '--',
    'ninguno',
    'ninguna',
    'no especificado',
    'no especifica',
    'desconocido',
    'sin dato',
    'sin datos',
    'no aplica',
    'no indica',
    'no menciona',
    'no hay',
  };
  if (rellenos.contains(texto.toLowerCase())) return null;
  return texto;
}

/// Numero, aceptando tanto `1500` como `"1500"` o `"S/. 1,500.00"`.
///
/// El separador de miles en Peru convive en las dos formas ("1,500" y "1.500"),
/// asi que no se puede asumir cual es cual por el simbolo. La regla que se usa
/// aca: el ultimo separador es el decimal **solo si lo siguen una o dos
/// cifras**; en cualquier otro caso todos los separadores son de miles. Asi
/// "2,000.00" da 2000 y "1.500" da 1500, que es lo correcto en ambos casos.
num? _comoNumero(Object? valor) {
  if (valor == null) return null;
  if (valor is num) return valor;

  // Descarta simbolo de moneda, espacios y texto: "S/. 1,500.00" -> ".1,500.00"
  final crudo = valor.toString().replaceAll(RegExp(r'[^0-9.,]'), '');
  if (crudo.isEmpty) return null;

  final conDecimales = RegExp(r'^(.*)[.,](\d{1,2})$').firstMatch(crudo);
  if (conDecimales != null) {
    final entera = conDecimales.group(1)!.replaceAll(RegExp(r'[.,]'), '');
    if (entera.isEmpty) return null;
    return num.tryParse('$entera.${conDecimales.group(2)}');
  }
  return num.tryParse(crudo.replaceAll(RegExp(r'[.,]'), ''));
}

/// Confianza acotada a [0.0, 1.0]. Ilegible o ausente vale 0.0.
double _comoConfianza(Object? valor) {
  final numero = _comoNumero(valor);
  if (numero == null) return 0.0;
  return numero.toDouble().clamp(0.0, 1.0);
}

/// Fecha, solo si tiene forma `YYYY-MM-DD` y ademas existe en el calendario.
String? _comoFecha(Object? valor) {
  final texto = _comoTexto(valor);
  if (texto == null) return null;
  if (!RegExp(r'^\d{4}-\d{2}-\d{2}$').hasMatch(texto)) return null;

  final fecha = DateTime.tryParse(texto);
  if (fecha == null) return null;

  // Cuidado: DateTime.parse NO rechaza "2026-02-31", lo corre al 3 de marzo.
  // Se vuelve a formatear y se compara para descartar dias que no existen.
  final normalizada = '${fecha.year.toString().padLeft(4, '0')}-'
      '${fecha.month.toString().padLeft(2, '0')}-'
      '${fecha.day.toString().padLeft(2, '0')}';
  return normalizada == texto ? texto : null;
}
