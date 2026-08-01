/// Pantalla 3 — Revision de los datos extraidos (RF-11).
///
/// Es la pantalla mas importante del flujo, y no por su diseno: es el seguro
/// contra el riesgo #1 del proyecto, la precision de extraccion. En las pruebas
/// en dispositivo vimos a Gemma confundir el numero de Yape de campo y dudar en
/// mensajes ambiguos. Nada de eso importa mientras el usuario pueda corregirlo
/// antes de firmar su denuncia.
///
/// Dos decisiones de redaccion que vienen de requerimientos:
///
/// - Cada campo dice **"del que envio el mensaje"**, no solo "numero" (RF-12).
///   La persona tiene que entender sin dudas que esos datos son del
///   extorsionador y no suyos.
/// - Un campo vacio se muestra como **"No aparece en el mensaje"**, no como un
///   guion ni un espacio en blanco. Es la version legible de la regla de no
///   inventar datos: el sistema declara lo que no encontro.
library;

import 'package:flutter/material.dart';

import '../denuncia/evidencia.dart';
import '../gemma/resultado_analisis.dart';
import '../ui/componentes.dart';
import '../ui/tema.dart';
import 'decision.dart';

class PantallaRevision extends StatefulWidget {
  const PantallaRevision({
    super.key,
    required this.resultado,
    required this.evidencia,
  });

  final ResultadoAnalisis resultado;
  final Evidencia evidencia;

  @override
  State<PantallaRevision> createState() => _PantallaRevisionState();
}

class _PantallaRevisionState extends State<PantallaRevision> {
  late ResultadoAnalisis _r = widget.resultado;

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
              const PasoDe4(paso: 3, titulo: 'Revisa los datos'),
              const SizedBox(height: Espacio.tarjeta),

              _Veredicto(clasificacion: _r.clasificacion),
              const SizedBox(height: Espacio.canal),

              const Aviso(
                atencion: true,
                icono: Icons.edit_outlined,
                texto: 'Revisa cada dato y corrige lo que no coincida con tu '
                    'mensaje. Toca un dato para editarlo.',
              ),
              const SizedBox(height: Espacio.canal),

              Tarjeta(
                padding: const EdgeInsets.symmetric(
                  horizontal: Espacio.tarjeta,
                  vertical: Espacio.base,
                ),
                child: Column(
                  children: [
                    _Campo(
                      etiqueta: 'Número del que envió el mensaje',
                      valor: _r.numeroEmisor,
                      teclado: TextInputType.phone,
                      alGuardar: (v) =>
                          setState(() => _r = _r.copyWith(numeroEmisor: v)),
                    ),
                    const Divider(),
                    _Campo(
                      etiqueta: 'Monto que exige',
                      valor: _r.monto.valor?.toString(),
                      prefijo: 'S/ ',
                      teclado: TextInputType.number,
                      alGuardar: (v) => setState(
                        () => _r = _r.copyWith(
                          monto: Monto(valor: num.tryParse(v ?? '')),
                        ),
                      ),
                    ),
                    const Divider(),
                    _Campo(
                      etiqueta: 'Plazo que da para pagar',
                      valor: _r.plazo,
                      alGuardar: (v) =>
                          setState(() => _r = _r.copyWith(plazo: v)),
                    ),
                    const Divider(),
                    _Campo(
                      etiqueta: 'Cuenta o número donde pide el depósito',
                      valor: _r.cuentaDestino,
                      alGuardar: (v) =>
                          setState(() => _r = _r.copyWith(cuentaDestino: v)),
                    ),
                    const Divider(),
                    _Campo(
                      etiqueta: 'Con qué amenaza',
                      valor: _r.tipoAmenaza,
                      alGuardar: (v) =>
                          setState(() => _r = _r.copyWith(tipoAmenaza: v)),
                    ),
                    const Divider(),
                    _Campo(
                      etiqueta: 'Fecha en que lo recibiste',
                      valor: _r.fechaRecepcion,
                      pista: 'AAAA-MM-DD',
                      alGuardar: (v) =>
                          setState(() => _r = _r.copyWith(fechaRecepcion: v)),
                    ),
                  ],
                ),
              ),

              const SizedBox(height: Espacio.bloque),
              BotonPrimario(
                texto: 'Los datos están correctos',
                onPressed: () => Navigator.of(context).push(
                  MaterialPageRoute<void>(
                    builder: (_) => PantallaDecision(
                      resultado: _r,
                      evidencia: widget.evidencia,
                    ),
                  ),
                ),
              ),
              const SizedBox(height: Espacio.base),
              const Center(
                child: Padding(
                  padding: EdgeInsets.all(Espacio.base),
                  child: Text(
                    'Todavía no se envía nada.',
                    style: Tipo.etiqueta,
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

/// Encabezado con la clasificacion del mensaje.
///
/// `NO_CONCLUYENTE` no se pinta como un fallo. El sistema esta autorizado a no
/// saber (RF-09), y la pantalla lo presenta como lo que es: una respuesta
/// honesta que no impide seguir, porque la denuncia se hace igual.
class _Veredicto extends StatelessWidget {
  const _Veredicto({required this.clasificacion});

  final Clasificacion clasificacion;

  @override
  Widget build(BuildContext context) {
    final (titulo, detalle, icono) = switch (clasificacion) {
      Clasificacion.extorsion => (
          'Parece una extorsión',
          'El mensaje exige dinero a cambio de no causar un daño.',
          Icons.gavel_outlined,
        ),
      Clasificacion.amenaza => (
          'Parece una amenaza',
          'El mensaje intimida, aunque no pide un pago.',
          Icons.warning_amber_outlined,
        ),
      Clasificacion.estafa => (
          'Parece una estafa',
          'El mensaje busca engañarte para obtener dinero o tus datos.',
          Icons.report_gmailerrorred_outlined,
        ),
      Clasificacion.noConcluyente => (
          'No se pudo determinar',
          'No hay elementos suficientes para clasificarlo. Puedes continuar '
              'igual y presentar tu denuncia.',
          Icons.help_outline,
        ),
    };

    return Tarjeta(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(icono, size: 32, color: Paleta.primario),
              const SizedBox(width: Espacio.canal),
              Expanded(child: Text(titulo, style: Tipo.subtitulo)),
            ],
          ),
          const SizedBox(height: Espacio.base + 4),
          Text(detalle, style: Tipo.cuerpoSuave),
        ],
      ),
    );
  }
}

/// Una fila de dato, tocable en toda su extension para abrir el editor.
class _Campo extends StatelessWidget {
  const _Campo({
    required this.etiqueta,
    required this.valor,
    required this.alGuardar,
    this.prefijo = '',
    this.pista,
    this.teclado = TextInputType.text,
  });

  final String etiqueta;
  final String? valor;
  final ValueChanged<String?> alGuardar;
  final String prefijo;
  final String? pista;
  final TextInputType teclado;

  @override
  Widget build(BuildContext context) {
    final vacio = valor == null || valor!.isEmpty;

    return InkWell(
      onTap: () => _editar(context),
      borderRadius: radio,
      child: Padding(
        padding: const EdgeInsets.symmetric(vertical: Espacio.canal),
        child: Row(
          children: [
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(etiqueta, style: Tipo.etiqueta),
                  const SizedBox(height: 4),
                  Text(
                    vacio ? 'No aparece en el mensaje' : '$prefijo$valor',
                    style: vacio
                        ? Tipo.cuerpo.copyWith(
                            color: Paleta.tenue,
                            fontStyle: FontStyle.italic,
                          )
                        : Tipo.cuerpoGrande,
                  ),
                ],
              ),
            ),
            const SizedBox(width: Espacio.base),
            // 48x48 visibles dentro de una fila que ya supera los 56 de alto.
            const SizedBox(
              width: 48,
              height: 48,
              child: Icon(Icons.edit_outlined, color: Paleta.primario),
            ),
          ],
        ),
      ),
    );
  }

  Future<void> _editar(BuildContext context) async {
    final control = TextEditingController(text: valor ?? '');
    final tieneValor = valor != null && valor!.isNotEmpty;

    // El dialogo devuelve `null` si se cancelo, o el texto —posiblemente
    // vacio— si se confirmo. Un texto vacio es una respuesta valida: significa
    // que el dato no esta en el mensaje.
    final guardado = await showDialog<String?>(
      context: context,
      builder: (dialogo) => AlertDialog(
        backgroundColor: Paleta.superficie,
        title: Text(etiqueta, style: Tipo.subtitulo),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            TextField(
              controller: control,
              autofocus: true,
              keyboardType: teclado,
              style: Tipo.cuerpoGrande,
              decoration: InputDecoration(
                hintText: pista ?? 'Escribe el dato correcto',
                hintStyle: Tipo.cuerpoSuave,
                border: const OutlineInputBorder(borderRadius: radio),
              ),
            ),
            const SizedBox(height: Espacio.canal),
            const Text(
              'Si el mensaje no dice este dato, bórralo y déjalo vacío. '
              'No hace falta inventarlo.',
              style: Tipo.etiqueta,
            ),
            if (tieneValor) ...[
              const SizedBox(height: Espacio.base),
              // Borrar es una accion de un toque, no un ejercicio de adivinar
              // que vaciar el campo y guardar hace lo mismo.
              TextButton.icon(
                onPressed: () => Navigator.of(dialogo).pop(''),
                icon: const Icon(Icons.backspace_outlined, size: 20),
                style: TextButton.styleFrom(
                  foregroundColor: Paleta.textoSuave,
                  minimumSize: const Size.fromHeight(Espacio.tactil),
                  alignment: Alignment.centerLeft,
                ),
                label: const Text(
                  'Borrar este dato',
                  style: Tipo.boton,
                ),
              ),
            ],
          ],
        ),
        actionsPadding: const EdgeInsets.all(Espacio.canal),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(dialogo).pop(),
            child: const Text('Cancelar', style: Tipo.boton),
          ),
          FilledButton(
            style: FilledButton.styleFrom(
              backgroundColor: Paleta.primario,
              minimumSize: const Size(120, Espacio.tactil),
              shape: const RoundedRectangleBorder(borderRadius: radio),
            ),
            onPressed: () => Navigator.of(dialogo).pop(control.text.trim()),
            child: const Text('Guardar', style: Tipo.boton),
          ),
        ],
      ),
    );

    control.dispose();
    if (guardado != null) alGuardar(guardado.isEmpty ? null : guardado);
  }
}
