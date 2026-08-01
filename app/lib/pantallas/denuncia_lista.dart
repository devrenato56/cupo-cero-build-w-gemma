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

import '../denuncia/evidencia.dart';
import '../gemma/resultado_analisis.dart';
import '../reportes/reporte.dart';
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

              OfertaAporte(
                resultado: widget.resultado,
                reporte: widget.reporte,
              ),

              const SizedBox(height: Espacio.bloque),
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
