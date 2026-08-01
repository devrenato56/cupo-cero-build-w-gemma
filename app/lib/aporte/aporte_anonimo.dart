/// El aporte anónimo: lo único que puede salir del teléfono (RF-20, RF-21).
///
/// Seis campos. Ni uno más. `backend/schemas.py` rechaza cualquier campo extra,
/// así que esta clase y aquel archivo tienen que decir exactamente lo mismo.
///
/// Lo que **no** viaja, y conviene tener presente al leer esta clase: la imagen
/// original, el texto del mensaje, el número del extorsionador en claro, la
/// cuenta en claro, la ubicación exacta, y cualquier dato de la víctima —que la
/// app nunca llegó a pedir.
library;

import '../denuncia/evidencia.dart';
import '../gemma/resultado_analisis.dart';

/// Rangos de monto del contrato. El monto exacto no viaja: un monto exacto,
/// combinado con sector y fecha, podría volver identificable un caso concreto.
enum RangoMonto {
  hasta500('0-500', 'Hasta S/ 500'),
  hasta1500('500-1500', 'Entre S/ 500 y S/ 1 500'),
  hasta5000('1500-5000', 'Entre S/ 1 500 y S/ 5 000'),
  masDe5000('5000+', 'Más de S/ 5 000');

  const RangoMonto(this.valor, this.descripcion);

  /// El literal exacto que acepta el endpoint.
  final String valor;

  /// Cómo se le muestra al usuario antes de que confirme.
  final String descripcion;

  /// Ubica un monto en su rango.
  ///
  /// Sin monto se usa el rango más bajo: es el que menos información aporta y,
  /// ante la duda, se prefiere revelar de menos.
  static RangoMonto desdeValor(num? valor) => switch (valor) {
        null => RangoMonto.hasta500,
        < 500 => RangoMonto.hasta500,
        < 1500 => RangoMonto.hasta1500,
        < 5000 => RangoMonto.hasta5000,
        _ => RangoMonto.masDe5000,
      };
}

/// El paquete que viaja al endpoint.
class AporteAnonimo {
  const AporteAnonimo({
    required this.sector,
    required this.fecha,
    required this.modalidad,
    required this.rangoMonto,
    required this.hashNumero,
    required this.hashCuenta,
  });

  /// Arma el aporte a partir de un análisis ya revisado por el usuario.
  ///
  /// El [sector] lo elige la persona en el momento de confirmar: es el único
  /// dato que la app pregunta, y se pregunta ahí y no antes porque es el único
  /// momento en que hace falta.
  factory AporteAnonimo.desdeResultado({
    required ResultadoAnalisis resultado,
    required String sector,
    required DateTime hoy,
  }) {
    return AporteAnonimo(
      sector: sector,
      // Se prefiere la fecha del hecho; si el mensaje no la traía, la del
      // análisis. Nunca se inventa una fecha intermedia.
      fecha: resultado.fechaRecepcion ?? _comoFecha(hoy),
      modalidad: _modalidadDe(resultado.clasificacion),
      rangoMonto: RangoMonto.desdeValor(resultado.monto.valor),
      // El número y la cuenta viajan sellados, nunca en claro (RNF-06). El
      // panel puede reconocer que dos reportes comparten el mismo número
      // —que es como se detecta un patrón recurrente— sin conocer el número.
      hashNumero: hashIdentificador(resultado.numeroEmisor),
      hashCuenta: hashIdentificador(resultado.cuentaDestino),
    );
  }

  /// Celda geográfica, nunca una coordenada (RNF-04).
  final String sector;

  /// `YYYY-MM-DD`.
  final String fecha;

  final String modalidad;
  final RangoMonto rangoMonto;

  /// SHA-256, 64 caracteres hexadecimales.
  final String hashNumero;
  final String hashCuenta;

  /// El cuerpo exacto que recibe el endpoint.
  Map<String, dynamic> toJson() => {
        'sector': sector,
        'fecha': fecha,
        'modalidad': modalidad,
        'rango_monto': rangoMonto.valor,
        'hash_numero': hashNumero,
        'hash_cuenta': hashCuenta,
      };

  /// Lo mismo, en palabras, para mostrárselo al usuario antes de que confirme.
  ///
  /// Nadie debería tener que confiar en una promesa sobre qué se envía cuando
  /// se le puede mostrar.
  List<(String, String)> get resumenLegible => [
        ('Sector', sector),
        ('Fecha', fecha),
        ('Modalidad', modalidad),
        ('Rango del monto', rangoMonto.descripcion),
        ('Número del extorsionador', 'Cifrado: ${_corto(hashNumero)}'),
        ('Cuenta de destino', 'Cifrado: ${_corto(hashCuenta)}'),
      ];
}

/// Traduce la clasificación a la modalidad que entiende el panel.
String _modalidadDe(Clasificacion c) => switch (c) {
      Clasificacion.extorsion => 'extorsion',
      Clasificacion.amenaza => 'amenaza',
      Clasificacion.estafa => 'estafa',
      Clasificacion.noConcluyente => 'no_concluyente',
    };

String _comoFecha(DateTime f) => '${f.year.toString().padLeft(4, '0')}-'
    '${f.month.toString().padLeft(2, '0')}-'
    '${f.day.toString().padLeft(2, '0')}';

/// Primeros y últimos caracteres del hash, para que se vea que es una huella
/// y no un número reconocible.
String _corto(String hash) => '${hash.substring(0, 8)}…${hash.substring(56)}';

/// Distritos de Lima Metropolitana, para elegir el sector.
///
/// Es una lista fija y visible: el usuario elige de aquí, la app nunca consulta
/// el GPS ni deduce dónde está.
const distritosLima = [
  'Ate',
  'Barranco',
  'Breña',
  'Carabayllo',
  'Cercado de Lima',
  'Chorrillos',
  'Comas',
  'El Agustino',
  'Independencia',
  'Jesús María',
  'La Molina',
  'La Victoria',
  'Lince',
  'Los Olivos',
  'Lurigancho-Chosica',
  'Magdalena del Mar',
  'Miraflores',
  'Pachacámac',
  'Pueblo Libre',
  'Puente Piedra',
  'Rímac',
  'San Borja',
  'San Isidro',
  'San Juan de Lurigancho',
  'San Juan de Miraflores',
  'San Luis',
  'San Martín de Porres',
  'San Miguel',
  'Santa Anita',
  'Santiago de Surco',
  'Surquillo',
  'Villa El Salvador',
  'Villa María del Triunfo',
  'Callao',
];
