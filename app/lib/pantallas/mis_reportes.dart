/// Mis reportes — historial de casos guardados (RF-18).
///
/// Muestra fecha, tipo detectado, monto y estado de cada caso, leyendo del
/// almacén cifrado del dispositivo. No hay versión en la nube de esta lista:
/// existe únicamente en este teléfono.
///
/// ## Por qué hay tres bandejas y no un botón de borrar
///
/// Un caso guardado es evidencia de un delito. Un toque accidental sobre un
/// icono de papelera no debería poder destruirla, y hasta ahora podía: la
/// pantalla borraba de verdad tras un diálogo de confirmación.
///
/// Ahora hay tres bandejas —activos, archivados y papelera— y el borrado
/// definitivo solo existe dentro de la papelera. Archivar es "ya no lo miro
/// seguido"; la papelera es "creo que ya no lo quiero"; borrar es un tercer
/// gesto, explícito, hecho a propósito.
library;

import 'package:flutter/material.dart';

import '../reportes/reporte.dart';
import '../reportes/repositorio_reportes.dart';
import '../ui/componentes.dart';
import '../ui/formatos.dart';
import '../ui/tema.dart';
import 'detalle_reporte.dart';

class PantallaMisReportes extends StatefulWidget {
  const PantallaMisReportes({super.key});

  @override
  State<PantallaMisReportes> createState() => _PantallaMisReportesState();
}

class _PantallaMisReportesState extends State<PantallaMisReportes>
    with SingleTickerProviderStateMixin {
  final _repositorio = RepositorioReportes();
  late final _pestanias = TabController(length: 3, vsync: this);

  late Future<Map<EstadoArchivo, List<Reporte>>> _bandejas = _cargar();

  Future<Map<EstadoArchivo, List<Reporte>>> _cargar() async {
    final todos = await _repositorio.listar();
    return {
      for (final estado in EstadoArchivo.values)
        estado: [for (final r in todos) if (r.estadoArchivo == estado) r],
    };
  }

  void _recargar() => setState(() => _bandejas = _cargar());

  @override
  void dispose() {
    _pestanias.dispose();
    super.dispose();
  }

  Future<void> _abrir(Reporte reporte) async {
    await Navigator.of(context).push(
      MaterialPageRoute<void>(
        builder: (_) => PantallaDetalleReporte(reporte: reporte),
      ),
    );
    _recargar();
  }

  Future<void> _vaciarPapelera() async {
    final confirmado = await showDialog<bool>(
      context: context,
      builder: (dialogo) => AlertDialog(
        backgroundColor: Paleta.superficie,
        title: const Text('¿Vaciar la papelera?', style: Tipo.subtitulo),
        content: const Text(
          'Los casos que están en la papelera se borrarán de tu teléfono con '
          'todo su historial, y no se podrán recuperar.',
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
            child: const Text('Vaciar', style: Tipo.boton),
          ),
        ],
      ),
    );

    if (!(confirmado ?? false)) return;
    final cuantos = await _repositorio.vaciarPapelera();
    _recargar();
    if (!mounted) return;

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        backgroundColor: Paleta.texto,
        content: Text(
          cuantos == 1
              ? 'Se borró 1 caso.'
              : 'Se borraron $cuantos casos.',
          style: Tipo.cuerpo.copyWith(color: Colors.white),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: barraCupoCero(conVolver: true),
      body: SafeArea(
        child: FutureBuilder<Map<EstadoArchivo, List<Reporte>>>(
          future: _bandejas,
          builder: (context, snapshot) {
            if (snapshot.connectionState != ConnectionState.done) {
              return const Center(child: CircularProgressIndicator());
            }

            final bandejas = snapshot.data ??
                {for (final e in EstadoArchivo.values) e: <Reporte>[]};
            final activos = bandejas[EstadoArchivo.activo]!;
            final archivados = bandejas[EstadoArchivo.archivado]!;
            final papelera = bandejas[EstadoArchivo.papelera]!;

            return Column(
              children: [
                Padding(
                  padding: const EdgeInsets.fromLTRB(
                    Espacio.margen,
                    Espacio.tarjeta,
                    Espacio.margen,
                    Espacio.canal,
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text('Mis reportes', style: Tipo.titulo),
                      const SizedBox(height: Espacio.base),
                      Text(
                        activos.length == 1
                            ? '1 caso activo en este teléfono'
                            : '${activos.length} casos activos en este teléfono',
                        style: Tipo.cuerpoSuave,
                      ),
                    ],
                  ),
                ),

                TabBar(
                  controller: _pestanias,
                  labelColor: Paleta.primario,
                  unselectedLabelColor: Paleta.textoSuave,
                  indicatorColor: Paleta.acento,
                  indicatorWeight: 3,
                  labelStyle: Tipo.etiqueta.copyWith(color: Paleta.primario),
                  unselectedLabelStyle: Tipo.etiqueta,
                  tabs: [
                    Tab(height: Espacio.tactil, text: 'Activos (${activos.length})'),
                    Tab(height: Espacio.tactil, text: 'Archivados (${archivados.length})'),
                    Tab(height: Espacio.tactil, text: 'Papelera (${papelera.length})'),
                  ],
                ),

                Expanded(
                  child: TabBarView(
                    controller: _pestanias,
                    children: [
                      _Bandeja(
                        reportes: activos,
                        onAbrir: _abrir,
                        vacio: const _Vacio(
                          icono: Icons.folder_outlined,
                          titulo: 'Todavía no tienes reportes',
                          detalle: 'Cuando analices un mensaje y lo guardes, '
                              'aparecerá aquí.',
                        ),
                      ),
                      _Bandeja(
                        reportes: archivados,
                        onAbrir: _abrir,
                        vacio: const _Vacio(
                          icono: Icons.inventory_2_outlined,
                          titulo: 'No hay casos archivados',
                          detalle: 'Archiva un caso cuando ya no necesites '
                              'verlo seguido. No se borra nada.',
                        ),
                      ),
                      _Bandeja(
                        reportes: papelera,
                        onAbrir: _abrir,
                        onVaciar: papelera.isEmpty ? null : _vaciarPapelera,
                        vacio: const _Vacio(
                          icono: Icons.delete_outline,
                          titulo: 'La papelera está vacía',
                          detalle: 'Lo que mandes aquí se queda hasta que tú '
                              'decidas borrarlo.',
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            );
          },
        ),
      ),
    );
  }
}

/// Una de las tres bandejas.
class _Bandeja extends StatelessWidget {
  const _Bandeja({
    required this.reportes,
    required this.onAbrir,
    required this.vacio,
    this.onVaciar,
  });

  final List<Reporte> reportes;
  final void Function(Reporte) onAbrir;
  final Widget vacio;

  /// Solo la papelera lo trae.
  final VoidCallback? onVaciar;

  @override
  Widget build(BuildContext context) {
    if (reportes.isEmpty) return vacio;

    return ListView.separated(
      padding: const EdgeInsets.symmetric(
        horizontal: Espacio.margen,
        vertical: Espacio.tarjeta,
      ),
      itemCount: reportes.length + (onVaciar == null ? 0 : 1),
      separatorBuilder: (_, _) => const SizedBox(height: Espacio.canal),
      itemBuilder: (context, i) {
        if (i == reportes.length) {
          return Padding(
            padding: const EdgeInsets.only(top: Espacio.canal),
            child: BotonSecundario(
              texto: 'Vaciar la papelera',
              icono: Icons.delete_forever_outlined,
              onPressed: onVaciar,
            ),
          );
        }

        final reporte = reportes[i];
        return _FilaReporte(
          reporte: reporte,
          onTap: () => onAbrir(reporte),
        );
      },
    );
  }
}

/// Estado vacío. Es una invitación a actuar, no un mensaje de error.
class _Vacio extends StatelessWidget {
  const _Vacio({
    required this.icono,
    required this.titulo,
    required this.detalle,
  });

  final IconData icono;
  final String titulo;
  final String detalle;

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(Espacio.bloque),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(icono, size: 56, color: Paleta.tenue),
            const SizedBox(height: Espacio.tarjeta),
            Text(titulo, style: Tipo.subtitulo, textAlign: TextAlign.center),
            const SizedBox(height: Espacio.base),
            Text(detalle, style: Tipo.cuerpoSuave, textAlign: TextAlign.center),
          ],
        ),
      ),
    );
  }
}

class _FilaReporte extends StatelessWidget {
  const _FilaReporte({required this.reporte, required this.onTap});

  final Reporte reporte;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final r = reporte.resultado;
    final monto = r.monto.valor;
    final ultimo = reporte.ultimoEvento;

    return Semantics(
      button: true,
      label: '${tituloClasificacion(r.clasificacion)}, ${reporte.estado}, '
          '${fechaLegible(reporte.creadoEn)}',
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
                    child: Text(
                      tituloClasificacion(r.clasificacion),
                      style: Tipo.subtitulo,
                    ),
                  ),
                  // La fila entera abre la ficha; el galón solo lo insinúa. Ya
                  // no hay un icono de borrar aquí: destruir evidencia no puede
                  // estar a un toque de distancia en una lista.
                  const Icon(Icons.chevron_right, color: Paleta.tenue),
                ],
              ),
              const SizedBox(height: Espacio.base),
              Text(fechaLegible(reporte.creadoEn), style: Tipo.etiqueta),
              if (monto != null) ...[
                const SizedBox(height: Espacio.base),
                Text('Monto exigido: S/ ${cifraLegible(monto)}',
                    style: Tipo.cuerpo),
              ],
              const SizedBox(height: Espacio.canal),
              InsigniaEstado(estado: reporte.estado),
              if (ultimo != null) ...[
                const SizedBox(height: Espacio.base + 4),
                Text(
                  'Último movimiento: ${ultimo.tipo.etiqueta.toLowerCase()}',
                  style: Tipo.etiqueta,
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}
