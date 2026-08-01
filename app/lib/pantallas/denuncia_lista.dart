/// Pantalla — La denuncia está lista (RF-15, RF-17).
///
/// Cierra el flujo: muestra el PDF generado, deja descargarlo o compartirlo, y
/// recién después ofrece el aporte anónimo.
///
/// ## Por qué el aporte se ofrece aquí y no antes
///
/// Si las tres rutas fueran excluyentes, quien elige "generar mi denuncia"
/// nunca aportaría, y el mapa distrital se quedaría vacío para siempre. Pero el
/// aporte tampoco puede salir solo: la regla no negociable #2 dice que nada se
/// transmite sin confirmación explícita.
///
/// La salida es ofrecerlo cuando la persona ya obtuvo lo que vino a buscar, con
/// los seis datos a la vista y un toque para confirmar. Sigue siendo opt-in
/// explícito, y deja de ser una elección contra la denuncia.
library;

import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:printing/printing.dart';

import '../denuncia/canal_dirincri.dart';
import '../denuncia/evidencia.dart';
import '../gemma/resultado_analisis.dart';
import '../reportes/reporte.dart';
import '../reportes/repositorio_reportes.dart';
import '../ui/componentes.dart';
import '../ui/tema.dart';
import 'oferta_aporte.dart';

class PantallaDenunciaLista extends StatefulWidget {
  const PantallaDenunciaLista({
    super.key,
    required this.pdf,
    required this.resultado,
    required this.evidencia,
    required this.reporte,
  });

  final Uint8List pdf;
  final ResultadoAnalisis resultado;
  final Evidencia evidencia;

  /// El caso, ya registrado en el historial al generar la denuncia.
  final Reporte reporte;

  @override
  State<PantallaDenunciaLista> createState() => _PantallaDenunciaListaState();
}

class _PantallaDenunciaListaState extends State<PantallaDenunciaLista> {
  Future<void> _compartir() async {
    await Printing.sharePdf(
      bytes: widget.pdf,
      filename: 'denuncia-cupo-cero.pdf',
    );
  }

  Future<void> _guardar() async {
    // El diálogo del sistema permite guardar en el dispositivo o imprimir.
    await Printing.layoutPdf(
      onLayout: (_) async => widget.pdf,
      name: 'denuncia-cupo-cero.pdf',
    );
  }

  Future<void> _escribirALaDirincri() async {
    final abrio = await abrirWhatsappDirincri();
    if (abrio || !mounted) return;

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        backgroundColor: Paleta.texto,
        content: Text(
          'No se pudo abrir WhatsApp. Revisa que esté instalado.',
          style: Tipo.cuerpo.copyWith(color: Colors.white),
        ),
      ),
    );
  }

  /// Deshace la denuncia y sale de la pantalla.
  ///
  /// El caso sigue guardado: lo que se quita es la marca de "denunciado", no la
  /// evidencia. El PDF ya descargado no se toca, y el diálogo lo advierte antes
  /// de confirmar, porque la app no puede alcanzar un archivo que ya salió de
  /// ella y prometer lo contrario sería mentir.
  Future<void> _deshacerDenuncia() async {
    final confirmado = await showDialog<bool>(
      context: context,
      builder: (dialogo) => AlertDialog(
        backgroundColor: Paleta.superficie,
        title: const Text('¿Deshacer la denuncia?', style: Tipo.subtitulo),
        content: const Text(
          'El caso seguirá guardado en tu teléfono, pero dejará de figurar '
          'como denunciado y podrás generar el documento otra vez.\n\n'
          'Si ya descargaste o compartiste el PDF, ese archivo no se borra: '
          'salió de la aplicación y ya no está en sus manos.',
          style: Tipo.cuerpo,
        ),
        actionsPadding: const EdgeInsets.all(Espacio.canal),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(dialogo).pop(false),
            child: const Text('Cancelar', style: Tipo.boton),
          ),
          FilledButton(
            style: FilledButton.styleFrom(
              backgroundColor: Paleta.primario,
              minimumSize: const Size(140, Espacio.tactil),
              shape: const RoundedRectangleBorder(borderRadius: radio),
            ),
            onPressed: () => Navigator.of(dialogo).pop(true),
            child: const Text('Deshacer', style: Tipo.boton),
          ),
        ],
      ),
    );

    if (!(confirmado ?? false)) return;

    await RepositorioReportes().deshacerDenuncia(widget.reporte.id);
    if (!mounted) return;

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        backgroundColor: Paleta.texto,
        content: Text(
          'La denuncia se deshizo. El caso sigue en "Mis reportes".',
          style: Tipo.cuerpo.copyWith(color: Colors.white),
        ),
      ),
    );
    Navigator.of(context).pop();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: barraCupoCero(conVolver: true),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.symmetric(
            horizontal: Espacio.margen,
            vertical: Espacio.tarjeta,
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              const Row(
                children: [
                  Icon(
                    Icons.check_circle_outline,
                    size: 36,
                    color: Paleta.primario,
                  ),
                  SizedBox(width: Espacio.canal),
                  Expanded(
                    child: Text('Tu denuncia está lista', style: Tipo.titulo),
                  ),
                ],
              ),
              const SizedBox(height: Espacio.canal),
              const Text(
                'Descárgala o compártela para presentarla en la comisaría o la '
                'fiscalía. Antes de firmarla, completa a mano tu nombre, DNI y '
                'domicilio.',
                style: Tipo.cuerpoSuave,
              ),
              const SizedBox(height: Espacio.tarjeta),

              // Vista previa real del documento, no una imagen de muestra.
              ClipRRect(
                borderRadius: radioTarjeta,
                child: Container(
                  height: 420,
                  decoration: BoxDecoration(
                    border: Border.all(color: Paleta.borde),
                    borderRadius: radioTarjeta,
                    color: Paleta.superficieAlta,
                  ),
                  child: PdfPreview(
                    build: (_) => widget.pdf,
                    canChangePageFormat: false,
                    canChangeOrientation: false,
                    canDebug: false,
                    allowPrinting: false,
                    allowSharing: false,
                    useActions: false,
                    scrollViewDecoration: const BoxDecoration(
                      color: Paleta.superficieAlta,
                    ),
                  ),
                ),
              ),

              const SizedBox(height: Espacio.tarjeta),
              BotonPrimario(
                texto: 'Descargar la denuncia',
                icono: Icons.download_outlined,
                onPressed: _guardar,
              ),
              const SizedBox(height: Espacio.base + 4),
              BotonSecundario(
                texto: 'Compartir',
                icono: Icons.share_outlined,
                onPressed: _compartir,
              ),

              const SizedBox(height: Espacio.bloque),
              const Divider(),
              const SizedBox(height: Espacio.bloque),

              _CanalDirincri(onEscribir: _escribirALaDirincri),

              const SizedBox(height: Espacio.bloque),
              const Divider(),
              const SizedBox(height: Espacio.bloque),

              OfertaAporte(
                resultado: widget.resultado,
                reporte: widget.reporte,
              ),

              const SizedBox(height: Espacio.bloque),
              const Divider(),
              const SizedBox(height: Espacio.bloque),

              // Deshacer vive al final y sin énfasis: es una salida, no una
              // alternativa que compita con presentar la denuncia.
              BotonSecundario(
                texto: 'Deshacer esta denuncia',
                icono: Icons.undo,
                onPressed: _deshacerDenuncia,
              ),

              const SizedBox(height: Espacio.canal),
              BotonSecundario(
                texto: 'Volver al inicio',
                onPressed: () =>
                    Navigator.of(context).popUntil((r) => r.isFirst),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

/// La tarjeta que ofrece escribir a la DIRINCRI por WhatsApp.
///
/// Va después de descargar y compartir a propósito: el documento es lo que la
/// persona vino a buscar, y este es el paso siguiente, no una alternativa.
class _CanalDirincri extends StatelessWidget {
  const _CanalDirincri({required this.onEscribir});

  final VoidCallback onEscribir;

  @override
  Widget build(BuildContext context) {
    return Tarjeta(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                width: 48,
                height: 48,
                decoration: const BoxDecoration(
                  color: Paleta.primarioSuave,
                  shape: BoxShape.circle,
                ),
                child: const Icon(
                  Icons.chat_outlined,
                  size: 26,
                  color: Paleta.primario,
                ),
              ),
              const SizedBox(width: Espacio.canal),
              const Expanded(
                child: Text(
                  'Envíala por WhatsApp a la DIRINCRI',
                  style: Tipo.subtitulo,
                ),
              ),
            ],
          ),
          const SizedBox(height: Espacio.canal),
          const Text(
            'Se abre WhatsApp con el mensaje ya escrito. Tú lo revisas, '
            'adjuntas el PDF que descargaste y lo envías. La aplicación no '
            'manda nada por su cuenta.',
            style: Tipo.cuerpoSuave,
          ),

          // Sin este aviso, la pantalla estaría afirmando que existe una linea
          // oficial de WhatsApp de la DIRINCRI. No existe todavia, y decir lo
          // contrario seria informacion falsa; peor aun, alguien podria mandar
          // su denuncia a un destinatario que no la va a atender.
          if (esNumeroDePruebas) ...[
            const SizedBox(height: Espacio.canal),
            const Aviso(
              atencion: true,
              icono: Icons.info_outline,
              texto: 'Número de pruebas. La DIRINCRI todavía no tiene un canal '
                  'de WhatsApp; este es el número del equipo mientras se '
                  'coordina la línea oficial.',
            ),
          ],

          const SizedBox(height: Espacio.canal),
          BotonSecundario(
            texto: 'Escribir por WhatsApp',
            icono: Icons.open_in_new,
            onPressed: onEscribir,
          ),
        ],
      ),
    );
  }
}
