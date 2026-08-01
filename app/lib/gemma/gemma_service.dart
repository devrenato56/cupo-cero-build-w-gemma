/// Motor de analisis de Cupo Cero.
///
/// ESTE ES EL UNICO ARCHIVO DE LA APP QUE INVOCA AL MODELO (ver AGENTS.md).
/// Si aparece una llamada a Gemma en otro lado, algo esta mal disenado.
///
/// ## Que hace
///
/// Recibe la captura de pantalla de un mensaje extorsivo (o su texto) y
/// devuelve los 6 campos de RF-08 mas la clasificacion de RF-09, ya
/// estructurados. Todo ocurre dentro del telefono.
///
/// ## Por que no hay una sola llamada de red en este archivo
///
/// Gemma 4 corre en el dispositivo mediante LiteRT-LM (RNF-01, RNF-21). El
/// mensaje, la imagen y los datos de la victima nunca salen del equipo. No es
/// una promesa de marketing: es la unica arquitectura implementada aca, y el
/// APK de release ni siquiera declara permiso de INTERNET.
///
/// ## Como se fuerza el formato de salida
///
/// No le pedimos a Gemma "devuelve un JSON" para despues parsear texto libre,
/// que es fragil y falla en cuanto el modelo agrega una frase de cortesia.
/// Usamos el **function calling nativo de Gemma 4**: se le declara una
/// herramienta ([_herramientaRegistrarMensaje]) con el esquema de los campos y
/// se le obliga a responder llamandola ([ToolChoice.required]). La respuesta
/// llega como un mapa tipado, no como prosa.
///
/// ## Donde estan los prompts
///
/// El texto que se le manda al modelo vive en `prompts.dart`, que es la copia
/// ejecutable de `prompts/extraccion.md` y `prompts/clasificacion.md` en la
/// raiz del repo. Un test verifica que los dos digan exactamente lo mismo.
library;

import 'dart:typed_data';

import 'package:flutter_gemma/flutter_gemma.dart';

import 'prompts.dart';
import 'resultado_analisis.dart';

/// Error de carga o de analisis del modelo.
class GemmaException implements Exception {
  const GemmaException(this.mensaje, {this.causa});

  final String mensaje;
  final Object? causa;

  @override
  String toString() => 'GemmaException: $mensaje${causa == null ? '' : ' ($causa)'}';
}

class GemmaService {
  GemmaService({String? rutaModelo})
      : rutaModelo = rutaModelo ?? rutaModeloPorDefecto;

  /// Donde vive el archivo `.litertlm` DENTRO DEL TELEFONO.
  ///
  /// Ojo: no es la ruta de la laptop donde se descargo el modelo. El archivo
  /// hay que empujarlo al dispositivo primero:
  ///
  /// ```
  /// adb shell mkdir -p /data/local/tmp/gemma
  /// adb push C:\gemma-models\gemma-4-E2B-it.litertlm /data/local/tmp/gemma/
  /// ```
  ///
  /// Se hace asi, y no metiendo el modelo dentro del APK, por dos razones:
  /// pesa 2,4 GB (un APK de ese tamano es incomodo de instalar y de subir a
  /// GitHub Releases), y cada recompilacion tendria que volver a empaquetarlo.
  /// Con `adb push` el modelo se copia una sola vez y sobrevive a las
  /// reinstalaciones de la app.
  static const rutaModeloPorDefecto =
      '/data/local/tmp/gemma/gemma-4-E2B-it.litertlm';

  final String rutaModelo;

  InferenceModel? _modelo;

  /// `true` cuando el modelo ya esta en memoria y se puede analizar.
  bool get listo => _modelo != null;

  /// Carga Gemma en memoria. Tarda, se llama una sola vez al abrir la app.
  ///
  /// Es idempotente: llamarla dos veces no recarga nada.
  Future<void> cargarModelo() async {
    if (_modelo != null) return;

    try {
      // Registra el archivo como el modelo activo. `fileType` importa: le dice
      // al plugin que use el motor LiteRT-LM y no el de MediaPipe.
      await FlutterGemma.installModel(
        modelType: ModelType.gemma4,
        fileType: ModelFileType.litertlm,
      ).fromFile(rutaModelo).install();

      _modelo = await FlutterGemma.getActiveModel(
        maxTokens: _maxTokens,
        // Sin esto Gemma ignora las imagenes y RF-07 no se cumple.
        supportImage: true,
        // Una captura por analisis. Mas imagenes consumen mas contexto y
        // memoria, y el flujo de la app manda una sola.
        maxNumImages: 1,
        // Fuerza CPU en vez de dejar que el plugin elija GPU/NPU.
        //
        // El delegado OpenCL (LITERT_CL) reserva su propio espacio de trabajo
        // ademas del que ya ocupa el modelo, y en la prueba en el moto g24
        // power (4 GB de RAM, ~1 GB libre) eso fue lo que agoto la memoria al
        // crear la sesion de chat: el proceso murio con apenas 130 MB libres
        // en el sistema (ver logcat, lowmemorykiller). CPU es mas lento pero
        // no duplica ese costo.
        preferredBackend: PreferredBackend.cpu,
      );
    } on Object catch (e) {
      throw GemmaException(
        'No se pudo cargar el modelo desde $rutaModelo. '
        'Verifica que el archivo .litertlm este en el dispositivo.',
        causa: e,
      );
    }
  }

  /// Analiza un mensaje y devuelve sus campos estructurados.
  ///
  /// Este es el contrato fijo que consume el resto de la app (tarea A.1.8).
  /// Quien lo llama no sabe ni necesita saber que hay un LLM detras.
  ///
  /// Acepta [imagen] (captura de pantalla, RF-05), [texto] (pegado a mano,
  /// RF-06) o ambos. Al menos uno es obligatorio.
  ///
  /// **Nunca lanza por culpa de una mala respuesta del modelo.** Si Gemma
  /// responde algo que no se entiende, devuelve un resultado
  /// [ResultadoAnalisis.noConcluyente] con los campos vacios y el usuario los
  /// completa a mano en la pantalla de revision (RF-11). Un analisis fallido
  /// es un formulario vacio, jamas un formulario con datos inventados.
  Future<ResultadoAnalisis> analizarMensaje({
    Uint8List? imagen,
    String? texto,
  }) async {
    final textoLimpio = texto?.trim();
    if (imagen == null && (textoLimpio == null || textoLimpio.isEmpty)) {
      throw ArgumentError('Hay que pasar una imagen, un texto, o ambos.');
    }

    final modelo = _modelo;
    if (modelo == null) {
      throw const GemmaException('Llama a cargarModelo() antes de analizar.');
    }

    // Un chat nuevo por analisis. Si se reutilizara, el mensaje anterior
    // seguiria en el contexto y podria contaminar la extraccion del siguiente
    // (por ejemplo, arrastrando el monto del caso previo).
    final chat = await modelo.createChat(
      modelType: ModelType.gemma4,
      supportImage: true,
      supportsFunctionCalls: true,
      tools: const [_herramientaRegistrarMensaje],
      // El nucleo de A.1.4: obliga a Gemma a responder con una llamada a la
      // herramienta. No puede contestar con prosa suelta.
      toolChoice: ToolChoice.required,
      // Extraer datos de un documento no es escritura creativa. Temperatura 0
      // y topK 1 hacen la salida lo mas determinista posible: dos analisis de
      // la misma captura deberian dar lo mismo, algo que importa cuando el
      // resultado sustenta una denuncia.
      temperature: 0.0,
      topK: 1,
      // Extraccion + clasificacion. El texto vive en prompts.dart, que es la
      // copia ejecutable de prompts/*.md; un test verifica que sean identicos.
      systemInstruction: instruccionSistema,
      maxOutputTokens: _maxTokensSalida,
    );

    try {
      await chat.addQueryChunk(
        imagen != null
            ? Message.withImages(
                text: _instruccionUsuario(textoLimpio),
                imageBytes: [imagen],
                isUser: true,
              )
            : Message.text(
                text: _instruccionUsuario(textoLimpio),
                isUser: true,
              ),
      );

      final respuesta = await chat.generateChatResponse();

      // `ModelResponse` es una jerarquia sellada. Solo nos sirve el caso de
      // llamada a funcion; cualquier otro (el modelo respondio texto, o penso
      // en voz alta sin decidir) se trata como "no concluyente".
      return switch (respuesta) {
        FunctionCallResponse(:final args) =>
          ResultadoAnalisis.desdeLlamadaFuncion(args),
        // Si devolvio varias llamadas, tomamos la primera: el esquema define
        // una sola herramienta y un solo mensaje por analisis.
        ParallelFunctionCallResponse(:final calls) when calls.isNotEmpty =>
          ResultadoAnalisis.desdeLlamadaFuncion(calls.first.args),
        _ => const ResultadoAnalisis.noConcluyente(),
      };
    } on Object {
      // Falla de inferencia (memoria, contexto agotado, modelo colgado). La
      // app sigue viva y el usuario llena el formulario a mano.
      return const ResultadoAnalisis.noConcluyente();
    }
  }

  /// Libera la memoria del modelo. Son varios GB, conviene soltarlos.
  Future<void> liberar() async {
    await _modelo?.close();
    _modelo = null;
  }

  // --- Parametros de inferencia ---

  /// Ventana de contexto. Una captura de WhatsApp consume bastantes tokens de
  /// vision, asi que se deja holgura sobre el prompt y el mensaje.
  static const _maxTokens = 4096;

  /// Tope de tokens generados. La salida es una llamada a funcion con 8
  /// campos cortos; 512 sobra y evita que el modelo divague si algo sale mal.
  static const _maxTokensSalida = 512;
}

/// El esquema de salida, declarado como herramienta.
///
/// Esto es lo que convierte a Gemma de "generador de texto" en "extractor de
/// datos". Cada propiedad describe que se espera, y las descripciones son
/// parte del prompt: el modelo las lee.
///
/// El esquema esta **plano** a proposito. `prompts/schema.json` anida el monto
/// como `{"valor": ..., "moneda": ...}`, pero los objetos anidados son
/// bastante menos confiables en un modelo de 2B parametros. Aca se piden
/// `monto_valor` y `monto_moneda` por separado y se vuelven a armar con la
/// forma del contrato en `ResultadoAnalisis.toJson()`. El contrato no cambia;
/// cambia solo como se lo pedimos al modelo.
const _herramientaRegistrarMensaje = Tool(
  name: 'registrar_mensaje_extorsivo',
  description:
      'Registra los datos extraidos de un mensaje potencialmente extorsivo. '
      'Todos los datos son del REMITENTE del mensaje, nunca de la victima.',
  parameters: {
    'type': 'object',
    'properties': {
      'clasificacion': {
        'type': 'string',
        'enum': ['EXTORSION', 'AMENAZA', 'ESTAFA', 'NO_CONCLUYENTE'],
        'description':
            'EXTORSION: exige dinero bajo amenaza. AMENAZA: intimida sin exigir '
            'dinero. ESTAFA: busca enganar para obtener dinero o datos, sin '
            'amenaza. NO_CONCLUYENTE: no hay elementos suficientes, o podria ser '
            'una cobranza legitima. Usa NO_CONCLUYENTE ante la duda.',
      },
      'confianza': {
        'type': 'number',
        'description':
            'Que tan seguro estas de la clasificacion, de 0.0 a 1.0. Se honesto: '
            'si el mensaje es ambiguo, pon un valor bajo.',
      },
      'numero_emisor': {
        'type': 'string',
        'description':
            'Numero de telefono desde el que se envio el mensaje, si aparece. '
            'Si el remitente pide que le depositen a su propio numero por Yape '
            'o Plin, ese mismo numero va aqui Y TAMBIEN en cuenta_destino: no '
            'lo dejes vacio por haberlo usado en el otro campo. '
            'null solo si el mensaje no muestra ningun numero del remitente.',
      },
      'monto_valor': {
        'type': 'number',
        'description':
            'Cantidad de dinero exigida, solo el numero. Convierte las cifras '
            'escritas en letras ("quinientos" = 500) y la jerga peruana '
            '("gamba" = 100 soles, "luca" = 1 sol). Si el mensaje amenaza sin '
            'pedir una cantidad concreta, null. Si hay varias cifras, la que se '
            'le exige pagar a la victima.',
      },
      'monto_moneda': {
        'type': 'string',
        'description': 'Codigo de moneda: PEN para soles, USD para dolares.',
      },
      'plazo': {
        'type': 'string',
        'description':
            'Plazo para pagar, con las palabras del mensaje ("24 horas", '
            '"hasta el viernes"). null si no da plazo.',
      },
      'cuenta_destino': {
        'type': 'string',
        'description':
            'Donde exige que le depositen: numero de cuenta bancaria, CCI, o '
            'numero de celular si el pago es por Yape o Plin. Cuando el pago va '
            'al mismo numero desde el que escribe, repite ese numero tambien en '
            'numero_emisor. null si no indica destino de pago.',
      },
      'tipo_amenaza': {
        'type': 'string',
        'description':
            'Que amenaza concretamente, en pocas palabras (por ejemplo: danio '
            'al negocio, danio a la familia, difusion de fotos intimas). null '
            'si no hay amenaza.',
      },
      'fecha_recepcion': {
        'type': 'string',
        'description':
            'Fecha en que se recibio el mensaje en formato YYYY-MM-DD, si es '
            'visible en la captura. null si no se ve.',
      },
    },
    'required': ['clasificacion', 'confianza'],
  },
);

/// Instruccion concreta del turno.
String _instruccionUsuario(String? texto) {
  if (texto == null || texto.isEmpty) {
    return 'Analiza el mensaje de esta captura de pantalla y registra sus datos.';
  }
  return 'Analiza este mensaje y registra sus datos:\n\n"""\n$texto\n"""';
}
