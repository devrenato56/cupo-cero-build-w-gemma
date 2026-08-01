/// Ficha de un caso guardado (RF-18).
///
/// Entrar a un reporte del historial no debería ser un callejón sin salida. Un
/// caso que se guardó "por si acaso" en marzo puede necesitar su denuncia en
/// mayo, y quien no aportó en su momento puede querer hacerlo después de ver en
/// las noticias que a un vecino le pasó lo mismo.
///
/// Por eso la ficha ofrece las dos acciones completas —generar el PDF y enviar
/// el aporte— sobre el caso ya guardado, sin volver a analizar nada, y muestra
/// el historial de todo lo que se hizo con él.
library;

import 'package:flutter/material.dart';

import '../denuncia/documento_denuncia.dart';
import '../gemma/resultado_analisis.dart';
import '../reportes/reporte.dart';
import '../reportes/repositorio_reportes.dart';
import '../ui/componentes.dart';
import '../ui/formatos.dart';
import '../ui/tema.dart';
import 'denuncia_lista.dart';
import 'oferta_aporte.dart';

class PantallaDetalleReporte extends StatefulWidget {
  const PantallaDetalleReporte({super.key, required this.reporte});

  final Reporte reporte;

  @override
  State<PantallaDetalleReporte> createState() => _PantallaDetalleReporteState();
}

class _PantallaDetalleReporteState extends State<PantallaDetalleReporte> {
  final _repositorio = RepositorioReportes();
  late Reporte _reporte = widget.reporte;
  bool _ocupado = false;

  /// Relee el caso del almacén. Se llama después de cualquier acción, para que
  /// la pantalla muestre lo que hay guardado y no lo que se supone que quedó.
  Future<void> _refrescar() async {
    final actual = await _repositorio.buscar(_reporte.id);
    if (!mounted || actual == null) return;
    setState(() => _reporte = actual);
  }

  Future<void> _generarDenuncia() async {
    setState(() => _ocupado = true);

    final pdf = await generarDenuncia(
      resultado: _reporte.resultado,
      evidencia: _reporte.evidencia,
    );
    final actualizado = await _repositorio.marcarDenunciado(_reporte);

    if (!mounted) return;
    setState(() {
      _reporte = actualizado;
      _ocupado = false;
    });

    await Navigator.of(context).push(
      MaterialPageRoute<void>(
        builder: (_) => PantallaDenunciaLista(
          pdf: pdf,
          resultado: _reporte.resultado,
          evidencia: _reporte.evidencia,
          reporte: _reporte,
        ),
      ),
    );
    await _refrescar();
  }

  Future<void> _mover(EstadoArchivo destino, String aviso) async {
    await _repositorio.mover(_reporte.id, destino);
    await _refrescar();
    if (!mounted) return;

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        backgroundColor: Paleta.texto,
        content: Text(aviso, style: Tipo.cuerpo.copyWith(color: Colors.white)),
      ),
    );
  }

  /// Borrado definitivo. Solo se llega aquí desde la papelera.
  Future<void> _eliminarDefinitivamente() async {
    final confirmado = await showDialog<bool>(
      context: context,
      builder: (dialogo) => AlertDialog(
        backgroundColor: Paleta.superficie,
        title: const Text('¿Borrar para siempre?', style: Tipo.subtitulo),
        content: const Text(
          'Este caso y su historial se borrarán de tu teléfono y no se podrán '
          'recuperar. Si ya descargaste el PDF de la denuncia, ese archivo no '
          'se toca.',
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
            child: const Text('Borrar', style: Tipo.boton),
          ),
        ],
      ),
    );

    if (!(confirmado ?? false)) return;
    await _repositorio.eliminar(_reporte.id);
    if (!mounted) return;
    Navigator.of(context).pop();
  }

  @override
  Widget build(BuildContext context) {
    final enPapelera = _reporte.estadoArchivo == EstadoArchivo.papelera;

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
              Text(tituloClasificacion(_reporte.resultado.clasificacion),
                  style: Tipo.titulo),
              const SizedBox(height: Espacio.base),
              Text(
                'Guardado el ${fechaLegible(_reporte.creadoEn)}',
                style: Tipo.etiqueta,
              ),
              const SizedBox(height: Espacio.canal),
              Wrap(
                spacing: Espacio.base,
                runSpacing: Espacio.base,
                children: [
                  InsigniaEstado(estado: _reporte.estado),
                  if (_reporte.estadoArchivo != EstadoArchivo.activo)
                    InsigniaEstado(
                      estado: _reporte.estadoArchivo.etiqueta,
                      hecho: false,
                      icono: enPapelera
                          ? Icons.delete_outline
                          : Icons.inventory_2_outlined,
                    ),
                ],
              ),

              if (enPapelera) ...[
                const SizedBox(height: Espacio.canal),
                const Aviso(
                  atencion: true,
                  texto: 'Este caso está en la papelera. Restáuralo para '
                      'volver a generar la denuncia o aportar el patrón.',
                ),
              ],

              const SizedBox(height: Espacio.bloque),
              _DatosDelCaso(resultado: _reporte.resultado),

              // En la papelera no se ofrecen acciones sobre el caso: primero se
              // restaura. Ofrecer denunciar algo que la persona acaba de mandar
              // a la papelera es contradecirla.
              if (!enPapelera) ...[
                const SizedBox(height: Espacio.bloque),
                const Divider(),
                const SizedBox(height: Espacio.bloque),

                BotonPrimario(
                  texto: _ocupado
                      ? 'Preparando el documento…'
                      : _reporte.denunciado
                          ? 'Volver a generar la denuncia'
                          : 'Generar mi denuncia',
                  icono: _ocupado ? null : Icons.description_outlined,
                  alto: 72,
                  onPressed: _ocupado ? null : _generarDenuncia,
                ),
                const SizedBox(height: Espacio.canal),
                NotaPrivacidad(
                  texto: _reporte.denunciado
                      ? 'Ya generaste este documento antes. Volver a generarlo '
                          'produce el mismo contenido, con la misma huella.'
                      : 'El documento se arma dentro de tu teléfono.',
                ),

                const SizedBox(height: Espacio.bloque),
                const Divider(),
                const SizedBox(height: Espacio.bloque),

                if (_reporte.aportado)
                  const Tarjeta(
                    color: Paleta.primarioSuave,
                    colorBorde: Paleta.primario,
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Icon(Icons.check_circle,
                            size: 28, color: Paleta.primario),
                        SizedBox(width: Espacio.canal),
                        Expanded(
                          child: Text(
                            'Ya aportaste este caso al mapa de tu distrito. '
                            'Enviarlo otra vez lo contaría dos veces.',
                            style: Tipo.cuerpoSuave,
                          ),
                        ),
                      ],
                    ),
                  )
                else
                  OfertaAporte(
                    resultado: _reporte.resultado,
                    reporte: _reporte,
                    onAportado: _refrescar,
                  ),
              ],

              const SizedBox(height: Espacio.bloque),
              const Divider(),
              const SizedBox(height: Espacio.bloque),

              _Historial(eventos: _reporte.eventos),

              const SizedBox(height: Espacio.bloque),
              const Divider(),
              const SizedBox(height: Espacio.bloque),

              const Text('Organizar este caso', style: Tipo.etiqueta),
              const SizedBox(height: Espacio.canal),

              ..._accionesDeArchivo(),
            ],
          ),
        ),
      ),
    );
  }

  /// Las acciones disponibles dependen de dónde esté el caso.
  List<Widget> _accionesDeArchivo() => switch (_reporte.estadoArchivo) {
        EstadoArchivo.activo => [
            BotonSecundario(
              texto: 'Archivar',
              icono: Icons.inventory_2_outlined,
              onPressed: () => _mover(
                EstadoArchivo.archivado,
                'Archivado. Lo encuentras en la pestaña "Archivados".',
              ),
            ),
            const SizedBox(height: Espacio.canal),
            BotonSecundario(
              texto: 'Enviar a la papelera',
              icono: Icons.delete_outline,
              onPressed: () => _mover(
                EstadoArchivo.papelera,
                'En la papelera. Puedes restaurarlo cuando quieras.',
              ),
            ),
          ],
        EstadoArchivo.archivado => [
            BotonSecundario(
              texto: 'Sacar del archivo',
              icono: Icons.unarchive_outlined,
              onPressed: () => _mover(
                EstadoArchivo.activo,
                'Vuelve a estar entre tus casos activos.',
              ),
            ),
            const SizedBox(height: Espacio.canal),
            BotonSecundario(
              texto: 'Enviar a la papelera',
              icono: Icons.delete_outline,
              onPressed: () => _mover(
                EstadoArchivo.papelera,
                'En la papelera. Puedes restaurarlo cuando quieras.',
              ),
            ),
          ],
        EstadoArchivo.papelera => [
            BotonSecundario(
              texto: 'Restaurar este caso',
              icono: Icons.restore,
              onPressed: () => _mover(
                EstadoArchivo.activo,
                'Restaurado. Vuelve a estar entre tus casos activos.',
              ),
            ),
            const SizedBox(height: Espacio.canal),
            BotonSecundario(
              texto: 'Borrar para siempre',
              icono: Icons.delete_forever_outlined,
              onPressed: _eliminarDefinitivamente,
            ),
          ],
      };
}

/// Los datos extraídos, en modo lectura.
///
/// Un campo sin dato dice "No aparece en el mensaje", igual que en la pantalla
/// de revisión: el sistema declara lo que no encontró en vez de dejar un hueco.
class _DatosDelCaso extends StatelessWidget {
  const _DatosDelCaso({required this.resultado});

  final ResultadoAnalisis resultado;

  @override
  Widget build(BuildContext context) {
    const vacio = 'No aparece en el mensaje';
    final monto = resultado.monto.valor;

    final filas = <(String, String)>[
      ('Número del que envió', resultado.numeroEmisor ?? vacio),
      ('Monto exigido', monto == null ? vacio : 'S/ ${cifraLegible(monto)}'),
      ('Plazo dado', resultado.plazo ?? vacio),
      ('Cuenta de destino', resultado.cuentaDestino ?? vacio),
      ('Tipo de amenaza', resultado.tipoAmenaza ?? vacio),
      ('Fecha del mensaje', resultado.fechaRecepcion ?? vacio),
    ];

    return Tarjeta(
      padding: const EdgeInsets.symmetric(
        horizontal: Espacio.tarjeta,
        vertical: Espacio.base,
      ),
      child: Column(
        children: [
          for (final (etiqueta, valor) in filas)
            Padding(
              padding: const EdgeInsets.symmetric(vertical: Espacio.base + 4),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Expanded(
                    flex: 2,
                    child: Text(etiqueta, style: Tipo.etiqueta),
                  ),
                  Expanded(
                    flex: 3,
                    child: Text(
                      valor,
                      style: valor == vacio ? Tipo.cuerpoSuave : Tipo.cuerpo,
                    ),
                  ),
                ],
              ),
            ),
        ],
      ),
    );
  }
}

/// El historial del caso, del evento más reciente al más antiguo.
///
/// Existe por trazabilidad: deshacer una acción agrega una línea, nunca borra
/// la anterior. Así el usuario puede reconstruir qué hizo con un caso aunque
/// haya pasado un mes.
class _Historial extends StatelessWidget {
  const _Historial({required this.eventos});

  final List<EventoReporte> eventos;

  @override
  Widget build(BuildContext context) {
    if (eventos.isEmpty) {
      return const Text(
        'Este caso todavía no tiene movimientos registrados.',
        style: Tipo.cuerpoSuave,
      );
    }

    final orden = eventos.reversed.toList();

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text('Qué pasó con este caso', style: Tipo.subtitulo),
        const SizedBox(height: Espacio.canal),
        for (final (i, evento) in orden.indexed)
          Padding(
            padding: const EdgeInsets.only(bottom: Espacio.canal),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Icon(
                  i == 0 ? Icons.circle : Icons.circle_outlined,
                  size: 14,
                  color: i == 0 ? Paleta.acento : Paleta.tenue,
                ),
                const SizedBox(width: Espacio.canal),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(evento.tipo.etiqueta, style: Tipo.cuerpo),
                      Text(fechaLegible(evento.cuando), style: Tipo.etiqueta),
                    ],
                  ),
                ),
              ],
            ),
          ),
      ],
    );
  }
}
