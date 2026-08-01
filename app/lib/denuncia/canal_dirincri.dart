/// Puente hacia el canal de WhatsApp de la DIRINCRI.
///
/// ## Qué hace y qué no hace
///
/// Abre WhatsApp con un mensaje ya redactado y el número de destino puesto.
/// **No envía nada**: quien toca "Enviar" dentro de WhatsApp es la persona, en
/// su propia cuenta, con su propio número. La app no tiene forma de mandar ese
/// mensaje por su cuenta ni de leerlo después.
///
/// Esto es importante para la promesa de privacidad: el texto que se prepara no
/// contiene el mensaje extorsivo, ni la captura, ni los datos extraídos. Es un
/// saludo de presentación. El PDF de la denuncia se adjunta desde WhatsApp, si
/// la persona decide hacerlo, con el archivo que ya descargó.
///
/// ## ⚠️ Sobre el número
///
/// **La DIRINCRI no tiene hoy un canal de WhatsApp.** Este módulo implementa la
/// vía técnica para que exista, y hasta que esa coordinación ocurra el número
/// configurado es de pruebas. La interfaz lo declara en pantalla: presentar un
/// número de pruebas como si fuera la línea oficial de la policía sería
/// información falsa, y además podría hacer que alguien mande su denuncia a un
/// destinatario que no la va a atender.
library;

import 'package:url_launcher/url_launcher.dart';

/// Número de destino, en formato internacional sin el `+`.
///
/// Se puede cambiar al compilar, sin tocar el código:
///
/// ```
/// flutter build apk --release --dart-define=DIRINCRI_WHATSAPP=51999888777
/// ```
const numeroDirincri = String.fromEnvironment(
  'DIRINCRI_WHATSAPP',
  // Número de pruebas del equipo mientras no exista la línea institucional.
  defaultValue: '51958377113',
);

/// `true` si el número configurado sigue siendo el de pruebas.
///
/// La pantalla lo usa para mostrar el aviso correspondiente. Cuando la
/// municipalidad o la DIRINCRI entreguen una línea real y se compile con
/// `--dart-define`, el aviso desaparece solo.
bool get esNumeroDePruebas => numeroDirincri == '51958377113';

/// El texto que aparece escrito en WhatsApp, listo para enviar.
///
/// Deliberadamente genérico. No lleva el monto, ni el número del extorsionador,
/// ni la fecha, ni nada que salga del análisis: eso está en el PDF, y el PDF lo
/// adjunta la persona si quiere. Un mensaje precargado con datos del caso
/// sacaría información del teléfono sin una confirmación específica para eso.
const mensajeDirincri =
    'Hola. Quiero presentar una denuncia por extorsión. '
    'Preparé el documento con la aplicación Cupo Cero y lo tengo en PDF. '
    '¿Me indican cómo continuar?';

/// Abre WhatsApp con el mensaje listo.
///
/// Devuelve `false` si el sistema no pudo abrir la aplicación —normalmente
/// porque WhatsApp no está instalado—, para que la pantalla lo diga en vez de
/// quedarse en silencio.
Future<bool> abrirWhatsappDirincri() async {
  // `wa.me` funciona con la app instalada y también en el navegador, así que
  // no hace falta detectar cuál de las dos existe.
  final destino = Uri.https('wa.me', '/$numeroDirincri', {
    'text': mensajeDirincri,
  });

  try {
    return await launchUrl(destino, mode: LaunchMode.externalApplication);
  } on Object {
    return false;
  }
}
