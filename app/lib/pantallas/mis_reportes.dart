/// Mis reportes — historial de casos guardados (RF-18).
///
/// Muestra fecha, tipo detectado, monto y estado de cada caso, leyendo del
/// almacén cifrado del dispositivo. No hay versión en la nube de esta lista:
/// existe únicamente en este teléfono.
library;

import 'package:flutter/material.dart';

import '../gemma/resultado_analisis.dart';
import '../reportes/reporte.dart';
import '../reportes/repositorio_reportes.dart';
import '../ui/componentes.dart';
import '../ui/tema.dart';
import 'decision.dart';

class PantallaMisReportes extends StatefulWidget {
  const PantallaMisReportes({super.key});

  @override
  State<PantallaMisReportes> createState() => _PantallaMisReportesState();
}

class _PantallaMisReportesState extends State<PantallaMisReportes> {
  final _repositorio = RepositorioReportes();
  late Future<List<Reporte>> _reportes = _repositorio.listar();

  void _recargar() => setState(() => _reportes = _repositorio.listar());

  Future<void> _abrir(Reporte reporte) async {
    await Navigator.of(context).push(
      MaterialPageRoute<void>(
        builder: (_) => PantallaDecision(
          resultado: reporte.resultado,
          evidencia: reporte.evidencia,
          reporteExistente: reporte,
        ),
      ),
    );
    _recargar();
  }

  Future<void> _eliminar(Reporte reporte) async {
    final confirmado = await showDialog<bool>(
      context: context,
      builder: (dialogo) => AlertDialog(
        backgroundColor: Paleta.superficie,
        title: const Text('¿Eliminar este reporte?', style: Tipo.subtitulo),
        content: const Text(
          'Se borrará de tu teléfono y no se podrá recuperar. Si ya generaste '
          'la denuncia, el archivo PDF que descargaste no se toca.',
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
              minimumSize: const Size(120, Espacio.tactil),
              shape: const RoundedRectangleBorder(borderRadius: radio),
            ),
            onPressed: () => Navigator.of(dialogo).pop(true),
            child: const Text('Eliminar', style: Tipo.boton),
          ),
        ],
      ),
    );

    if (confirmado ?? false) {
      await _repositorio.eliminar(reporte.id);
      _recargar();
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: barraCupoCero(conVolver: true),
      body: SafeArea(
        child: FutureBuilder<List<Reporte>>(
          future: _reportes,
          builder: (context, snapshot) {
            if (snapshot.connectionState != ConnectionState.done) {
              return const Center(child: CircularProgressIndicator());
            }

            final reportes = snapshot.data ?? const <Reporte>[];
            if (reportes.isEmpty) return const _SinReportes();

            return ListView.separated(
              padding: const EdgeInsets.symmetric(
                horizontal: Espacio.margen,
                vertical: Espacio.tarjeta,
              ),
              itemCount: reportes.length + 1,
              separatorBuilder: (_, _) => const SizedBox(height: Espacio.canal),
              itemBuilder: (context, i) {
                if (i == 0) {
                  return Padding(
                    padding: const EdgeInsets.only(bottom: Espacio.base),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text('Mis reportes', style: Tipo.titulo),
                        const SizedBox(height: Espacio.base),
                        Text(
                          reportes.length == 1
                              ? '1 caso guardado en este teléfono'
                              : '${reportes.length} casos guardados en este '
                                  'teléfono',
                          style: Tipo.cuerpoSuave,
                        ),
                      ],
                    ),
                  );
                }

                final reporte = reportes[i - 1];
                return _FilaReporte(
                  reporte: reporte,
                  onTap: () => _abrir(reporte),
                  onEliminar: () => _eliminar(reporte),
                );
              },
            );
          },
        ),
      ),
    );
  }
}

/// Estado vacío. Es una invitación a actuar, no un mensaje de error.
class _SinReportes extends StatelessWidget {
  const _SinReportes();

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(Espacio.bloque),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(
              Icons.folder_outlined,
              size: 56,
              color: Paleta.tenue,
            ),
            const SizedBox(height: Espacio.tarjeta),
            const Text(
              'Todavía no tienes reportes',
              style: Tipo.subtitulo,
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: Espacio.base),
            const Text(
              'Cuando analices un mensaje y lo guardes, aparecerá aquí.',
              style: Tipo.cuerpoSuave,
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: Espacio.bloque),
            BotonSecundario(
              texto: 'Volver',
              onPressed: () => Navigator.of(context).pop(),
            ),
          ],
        ),
      ),
    );
  }
}

class _FilaReporte extends StatelessWidget {
  const _FilaReporte({
    required this.reporte,
    required this.onTap,
    required this.onEliminar,
  });

  final Reporte reporte;
  final VoidCallback onTap;
  final VoidCallback onEliminar;

  @override
  Widget build(BuildContext context) {
    final r = reporte.resultado;
    final monto = r.monto.valor;

    return Semantics(
      button: true,
      label: '${_titulo(r.clasificacion)}, ${reporte.estado}, '
          '${_fecha(reporte.creadoEn)}',
      child: InkWell(
        onTap: onTap,
        borderRadius: radioTarjeta,
        child: Tarjeta(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Expanded(
                    child: Text(_titulo(r.clasificacion), style: Tipo.subtitulo),
                  ),
                  IconButton(
                    onPressed: onEliminar,
                    iconSize: 24,
                    constraints: const BoxConstraints(
                      minWidth: 48,
                      minHeight: 48,
                    ),
                    tooltip: 'Eliminar este reporte',
                    icon: const Icon(
                      Icons.delete_outline,
                      color: Paleta.tenue,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: Espacio.base),
              Text(_fecha(reporte.creadoEn), style: Tipo.etiqueta),
              if (monto != null) ...[
                const SizedBox(height: Espacio.base),
                Text(
                  'Monto exigido: S/ ${_cifra(monto)}',
                  style: Tipo.cuerpo,
                ),
              ],
              const SizedBox(height: Espacio.canal),
              _Insignia(estado: reporte.estado),
            ],
          ),
        ),
      ),
    );
  }
}

/// Estado del caso, en una insignia legible.
class _Insignia extends StatelessWidget {
  const _Insignia({required this.estado});

  final String estado;

  @override
  Widget build(BuildContext context) {
    // Solo "Guardado" es un estado neutro; el resto son cosas que la persona
    // ya hizo, y se pintan en azul institucional para reconocerlas.
    final hecho = estado != 'Guardado';

    return Container(
      padding: const EdgeInsets.symmetric(
        horizontal: Espacio.canal,
        vertical: Espacio.base,
      ),
      decoration: BoxDecoration(
        color: hecho ? Paleta.primarioSuave : Paleta.superficieBaja,
        borderRadius: radio,
        border: Border.all(color: hecho ? Paleta.primario : Paleta.borde),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(
            hecho ? Icons.check_circle_outline : Icons.lock_outline,
            size: 20,
            color: hecho ? Paleta.primario : Paleta.textoSuave,
          ),
          const SizedBox(width: Espacio.base),
          Text(
            estado,
            style: Tipo.etiqueta.copyWith(
              color: hecho ? Paleta.primario : Paleta.textoSuave,
            ),
          ),
        ],
      ),
    );
  }
}

String _titulo(Clasificacion c) => switch (c) {
      Clasificacion.extorsion => 'Extorsión',
      Clasificacion.amenaza => 'Amenaza',
      Clasificacion.estafa => 'Estafa',
      Clasificacion.noConcluyente => 'Sin determinar',
    };

String _cifra(num valor) => valor == valor.roundToDouble()
    ? valor.round().toString()
    : valor.toStringAsFixed(2);

const _meses = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'setiembre', 'octubre', 'noviembre', 'diciembre',
];

String _fecha(DateTime f) {
  final hh = f.hour.toString().padLeft(2, '0');
  final mm = f.minute.toString().padLeft(2, '0');
  return '${f.day} de ${_meses[f.month - 1]} de ${f.year}, $hh:$mm';
}
