/// La invitación a aportar el patrón al mapa distrital.
///
/// Vive en su propio archivo porque aparece en dos lugares: al terminar la
/// denuncia y al guardar el caso sin denunciarlo. Quien decide no ir a la
/// fiscalía —que es la mayoría, y justamente por eso existe el subregistro—
/// también puede ayudar a que su distrito sepa dónde está ocurriendo esto.
///
/// Nada sale del teléfono desde aquí: este widget solo lleva a la pantalla de
/// confirmación, donde la persona ve los seis campos con sus valores reales
/// antes de decidir (regla no negociable #2).
library;

import 'package:flutter/material.dart';

import '../gemma/resultado_analisis.dart';
import '../reportes/reporte.dart';
import '../reportes/repositorio_reportes.dart';
import '../ui/componentes.dart';
import '../ui/tema.dart';
import 'confirmar_aporte.dart';

class OfertaAporte extends StatefulWidget {
  const OfertaAporte({
    super.key,
    required this.resultado,
    required this.reporte,
    this.onAportado,
  });

  final ResultadoAnalisis resultado;

  /// El caso al que se le marcará el aporte. Puede ser `null` cuando todavía
  /// no se ha guardado nada: el aporte se puede hacer igual.
  final Reporte? reporte;

  final VoidCallback? onAportado;

  @override
  State<OfertaAporte> createState() => _OfertaAporteState();
}

class _OfertaAporteState extends State<OfertaAporte> {
  bool _aportado = false;

  Future<void> _abrirConfirmacion() async {
    final confirmado = await Navigator.of(context).push<bool>(
      MaterialPageRoute(
        builder: (_) => HojaConfirmarAporte(resultado: widget.resultado),
      ),
    );
    if (!(confirmado ?? false)) return;

    // El caso queda marcado como aportado solo si el envío ocurrió de verdad.
    if (widget.reporte case final reporte?) {
      await RepositorioReportes().marcarAportado(reporte);
    }

    if (!mounted) return;
    setState(() => _aportado = true);
    widget.onAportado?.call();
  }

  @override
  Widget build(BuildContext context) {
    if (_aportado) return const _AporteHecho();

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
                  Icons.groups_outlined,
                  size: 26,
                  color: Paleta.primario,
                ),
              ),
              const SizedBox(width: Espacio.canal),
              const Expanded(
                child: Text(
                  'Ayuda a que no le pase a otro',
                  style: Tipo.subtitulo,
                ),
              ),
            ],
          ),
          const SizedBox(height: Espacio.canal),
          const Text(
            'Tu municipalidad no sabe dónde está ocurriendo esto porque casi '
            'nadie denuncia. Puedes sumar tu caso al mapa del distrito sin dar '
            'tu nombre.',
            style: Tipo.cuerpoSuave,
          ),
          const SizedBox(height: Espacio.canal),
          const Aviso(
            icono: Icons.visibility_off_outlined,
            texto: 'No se envía tu nombre, ni la captura, ni el texto del '
                'mensaje, ni tu ubicación exacta.',
          ),
          const SizedBox(height: Espacio.canal),
          BotonSecundario(
            texto: 'Ver qué se enviaría',
            icono: Icons.arrow_forward,
            onPressed: _abrirConfirmacion,
          ),
        ],
      ),
    );
  }
}

/// Acuse de recibo del aporte.
class _AporteHecho extends StatelessWidget {
  const _AporteHecho();

  @override
  Widget build(BuildContext context) {
    return Tarjeta(
      color: Paleta.primarioSuave,
      colorBorde: Paleta.primario,
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Icon(Icons.check_circle, size: 28, color: Paleta.primario),
          const SizedBox(width: Espacio.canal),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Aporte enviado',
                  style: Tipo.subtitulo.copyWith(color: Paleta.primario),
                ),
                const SizedBox(height: 4),
                const Text(
                  'Tu caso ya forma parte del mapa del distrito. Gracias.',
                  style: Tipo.cuerpoSuave,
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
