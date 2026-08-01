/// Pantalla 4 — Qué deseas hacer (RF-13, RF-14).
///
/// ## Por qué las rutas ya no son excluyentes
///
/// El diseño original las presentaba como tres opciones de las que se elige
/// una. En la práctica eso significaba que quien genera su denuncia nunca
/// aporta, y el mapa distrital se queda vacío para siempre — que es
/// exactamente el problema que el proyecto quiere resolver.
///
/// Ahora la acción dominante es generar la denuncia, guardar es una opción
/// secundaria, y el aporte se ofrece después, cuando la persona ya obtuvo lo
/// que vino a buscar. Sigue siendo opt-in explícito: nada sale del teléfono sin
/// que lo confirme viendo los seis datos (regla no negociable #2). Lo que
/// cambió es que ya no hay que elegir entre denunciar y ayudar.
library;

import 'package:flutter/material.dart';

import '../denuncia/documento_denuncia.dart';
import '../denuncia/evidencia.dart';
import '../gemma/resultado_analisis.dart';
import '../reportes/reporte.dart';
import '../reportes/repositorio_reportes.dart';
import '../ui/componentes.dart';
import '../ui/tema.dart';
import 'denuncia_lista.dart';
import 'oferta_aporte.dart';

class PantallaDecision extends StatefulWidget {
  const PantallaDecision({
    super.key,
    required this.resultado,
    required this.evidencia,
    this.reporteExistente,
  });

  final ResultadoAnalisis resultado;
  final Evidencia evidencia;

  /// Cuando se llega desde el historial, se trabaja sobre el caso ya guardado
  /// en vez de crear uno nuevo.
  final Reporte? reporteExistente;

  @override
  State<PantallaDecision> createState() => _PantallaDecisionState();
}

class _PantallaDecisionState extends State<PantallaDecision> {
  final _repositorio = RepositorioReportes();
  bool _ocupado = false;
  bool _guardado = false;

  /// El caso sobre el que se trabaja. Si viene del historial se reutiliza, y
  /// si no se crea uno nuevo con el mismo id durante toda la pantalla, para
  /// que guardar y luego denunciar no produzca dos entradas del mismo caso.
  late Reporte _reporte = widget.reporteExistente ??
      Reporte(
        id: nuevoIdReporte(),
        creadoEn: DateTime.now(),
        resultado: widget.resultado,
        evidencia: widget.evidencia,
      );

  @override
  void initState() {
    super.initState();
    _guardado = widget.reporteExistente != null;
  }

  Future<void> _guardar() async {
    setState(() => _ocupado = true);
    final actualizado = await _repositorio.registrarGuardado(
      _reporte.copyWith(resultado: widget.resultado),
    );

    if (!mounted) return;
    setState(() {
      _reporte = actualizado;
      _ocupado = false;
      _guardado = true;
    });

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        backgroundColor: Paleta.texto,
        duration: const Duration(seconds: 8),
        content: Text(
          'Guardado y cifrado en tu teléfono.',
          style: Tipo.cuerpo.copyWith(color: Colors.white),
        ),
        // Deshacer aquí y no en un menú: el momento en que alguien se
        // arrepiente de guardar es el segundo siguiente a haberlo hecho. Ocho
        // segundos son más que los cuatro de la duración normal, porque el
        // público objetivo lee y decide sin apuro.
        action: SnackBarAction(
          label: 'Deshacer',
          textColor: Colors.white,
          onPressed: _deshacerGuardado,
        ),
      ),
    );
  }

  /// Deshace el guardado: el caso desaparece del historial.
  ///
  /// Solo se ofrece mientras el caso no haya producido nada más. Si ya se
  /// generó la denuncia o se envió el aporte, borrarlo entero dejaría a la
  /// persona sin registro de algo que sí ocurrió, y lo que corresponde es
  /// archivarlo o mandarlo a la papelera desde su ficha.
  Future<void> _deshacerGuardado() async {
    await _repositorio.deshacerGuardado(_reporte.id);
    if (!mounted) return;

    setState(() => _guardado = false);
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        backgroundColor: Paleta.texto,
        content: Text(
          'Listo, no se guardó nada.',
          style: Tipo.cuerpo.copyWith(color: Colors.white),
        ),
      ),
    );
  }

  Future<void> _generarDenuncia() async {
    setState(() => _ocupado = true);

    final pdf = await generarDenuncia(
      resultado: widget.resultado,
      evidencia: widget.evidencia,
    );

    // Generar la denuncia deja el caso en el historial: si alguien vuelve a
    // buscarlo, tiene que estar. Guardarlo no es una acción aparte que el
    // usuario deba recordar.
    final actualizado = await _repositorio.marcarDenunciado(
      _reporte.copyWith(resultado: widget.resultado),
    );

    if (!mounted) return;
    setState(() {
      _reporte = actualizado;
      _ocupado = false;
      _guardado = true;
    });

    await Navigator.of(context).push(
      MaterialPageRoute<void>(
        builder: (_) => PantallaDenunciaLista(
          pdf: pdf,
          resultado: widget.resultado,
          evidencia: widget.evidencia,
          reporte: _reporte,
        ),
      ),
    );

    // Al volver, el caso puede haber cambiado: desde esa pantalla se puede
    // deshacer la denuncia. Se relee en vez de suponer.
    final relectura = await _repositorio.buscar(_reporte.id);
    if (!mounted) return;
    setState(() {
      _reporte = relectura ?? _reporte;
      _guardado = relectura != null;
    });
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
              const PasoDe4(paso: 4, titulo: 'Genera tu denuncia'),
              const SizedBox(height: Espacio.bloque),

              const Text('Tus datos están listos', style: Tipo.titulo),
              const SizedBox(height: Espacio.base),
              const Text(
                'Con ellos podemos armar tu denuncia formal para presentarla '
                'en la comisaría o la fiscalía.',
                style: Tipo.cuerpoSuave,
              ),
              const SizedBox(height: Espacio.bloque),

              BotonPrimario(
                texto: _ocupado
                    ? 'Preparando el documento…'
                    : 'Generar mi denuncia',
                icono: _ocupado ? null : Icons.description_outlined,
                alto: 72,
                onPressed: _ocupado ? null : _generarDenuncia,
              ),
              const SizedBox(height: Espacio.canal),
              const NotaPrivacidad(
                texto: 'El documento se arma dentro de tu teléfono. '
                    'Después podrás ayudar a otros aportando el patrón, si '
                    'quieres.',
              ),

              const SizedBox(height: Espacio.bloque),
              const Divider(),
              const SizedBox(height: Espacio.bloque),

              const Text('Otras opciones', style: Tipo.etiqueta),
              const SizedBox(height: Espacio.canal),

              _OpcionSecundaria(
                icono: _guardado ? Icons.check_circle_outline : Icons.lock_outline,
                titulo: _guardado
                    ? 'Guardado en tu teléfono'
                    : 'Solo guardar la evidencia',
                detalle: _guardado
                    ? 'Puedes volver a este caso desde "Mis reportes".'
                    : 'Queda cifrada en tu teléfono, sin generar el documento.',
                hecho: _guardado,
                onTap: _ocupado || _guardado ? null : _guardar,
              ),

              // El deshacer del aviso emergente dura ocho segundos; este no
              // caduca. Quien lo pensó mejor un minuto después tiene que poder
              // encontrarlo sin buscar en un menú.
              if (_guardado && puedeDeshacerseElGuardado(_reporte)) ...[
                const SizedBox(height: Espacio.canal),
                BotonSecundario(
                  texto: 'Deshacer el guardado',
                  icono: Icons.undo,
                  onPressed: _ocupado ? null : _deshacerGuardado,
                ),
              ],

              const SizedBox(height: Espacio.bloque),
              const Divider(),
              const SizedBox(height: Espacio.bloque),

              // El aporte no depende de haber denunciado. Quien decide no ir a
              // la fiscalia —que es la mayoria, y por eso existe el
              // subregistro— tambien puede ayudar a que su distrito lo sepa.
              OfertaAporte(
                resultado: widget.resultado,
                reporte: _reporte,
              ),

              const SizedBox(height: Espacio.bloque),
              const Aviso(
                icono: Icons.verified_user_outlined,
                texto: 'Tú decides. Nada se envía sin que lo confirmes.',
              ),

              const SizedBox(height: Espacio.bloque),
              BotonSecundario(
                texto: 'Volver al inicio',
                icono: Icons.home_outlined,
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

/// Opción de menor jerarquía, para no competir con el botón principal.
class _OpcionSecundaria extends StatelessWidget {
  const _OpcionSecundaria({
    required this.icono,
    required this.titulo,
    required this.detalle,
    required this.onTap,
    this.hecho = false,
  });

  final IconData icono;
  final String titulo;
  final String detalle;
  final VoidCallback? onTap;
  final bool hecho;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      button: onTap != null,
      label: '$titulo. $detalle',
      child: InkWell(
        onTap: onTap,
        borderRadius: radioTarjeta,
        child: Tarjeta(
          color: hecho ? Paleta.primarioSuave : Paleta.superficieBaja,
          colorBorde: hecho ? Paleta.primario : Paleta.borde,
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Icon(
                icono,
                size: 26,
                color: hecho ? Paleta.primario : Paleta.textoSuave,
              ),
              const SizedBox(width: Espacio.canal),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      titulo,
                      style: hecho
                          ? Tipo.boton.copyWith(color: Paleta.primario)
                          : Tipo.boton,
                    ),
                    const SizedBox(height: 4),
                    Text(detalle, style: Tipo.cuerpoSuave),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
