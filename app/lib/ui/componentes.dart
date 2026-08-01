/// Piezas de interfaz compartidas por las pantallas de Cupo Cero.
///
/// Todas salen del prototipo de Stitch. Viven aca y no dentro de cada pantalla
/// para que un cambio de diseno se haga en un solo lugar.
library;

import 'package:flutter/material.dart';

import 'tema.dart';

/// Boton principal de una pantalla.
///
/// Lleva un borde inferior solido que desaparece al presionarlo, de modo que
/// el boton se "hunde". El prototipo lo describe como un toque skeuomorfico
/// deliberado: refuerza que la accion es importante y da una confirmacion
/// tactil clara a un usuario con poca familiaridad digital, que muchas veces
/// duda de si su toque registro.
///
/// Solo debe haber uno por pantalla (RNF-08).
class BotonPrimario extends StatefulWidget {
  const BotonPrimario({
    super.key,
    required this.texto,
    required this.onPressed,
    this.icono,
    this.alto = Espacio.tactil,
  });

  final String texto;
  final VoidCallback? onPressed;
  final IconData? icono;
  final double alto;

  @override
  State<BotonPrimario> createState() => _BotonPrimarioState();
}

class _BotonPrimarioState extends State<BotonPrimario> {
  bool _presionado = false;

  @override
  Widget build(BuildContext context) {
    final habilitado = widget.onPressed != null;
    final hundido = _presionado && habilitado;

    // Quien pidió menos movimiento en los ajustes del sistema recibe el cambio
    // de color sin la animación de hundido.
    final sinMovimiento = MediaQuery.disableAnimationsOf(context);

    return Semantics(
      button: true,
      enabled: habilitado,
      label: widget.texto,
      child: GestureDetector(
        onTapDown: habilitado ? (_) => setState(() => _presionado = true) : null,
        onTapUp: habilitado ? (_) => setState(() => _presionado = false) : null,
        onTapCancel:
            habilitado ? () => setState(() => _presionado = false) : null,
        onTap: widget.onPressed,
        child: AnimatedContainer(
          duration:
              sinMovimiento ? Duration.zero : const Duration(milliseconds: 80),
          transform: Matrix4.translationValues(
            0,
            hundido && !sinMovimiento ? 4 : 0,
            0,
          ),
          constraints: BoxConstraints(minHeight: widget.alto),
          decoration: BoxDecoration(
            color: habilitado ? Paleta.primario : Paleta.superficieAlta,
            borderRadius: radio,
            border: Border(
              bottom: BorderSide(
                color: habilitado && !hundido
                    ? Paleta.primarioProfundo
                    : Colors.transparent,
                width: hundido ? 0 : 4,
              ),
            ),
          ),
          padding: const EdgeInsets.symmetric(
            horizontal: Espacio.canal,
            vertical: Espacio.canal,
          ),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              if (widget.icono != null) ...[
                Icon(
                  widget.icono,
                  color: habilitado ? Colors.white : Paleta.tenue,
                  size: 24,
                ),
                const SizedBox(width: Espacio.base + 4),
              ],
              Flexible(
                child: Text(
                  widget.texto,
                  textAlign: TextAlign.center,
                  style: Tipo.boton.copyWith(
                    color: habilitado ? Colors.white : Paleta.tenue,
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

/// Boton secundario: contorno azul, sin relleno.
///
/// Para acciones alternativas ("volver", "cancelar", "pegar texto"). Nunca
/// compite visualmente con [BotonPrimario].
class BotonSecundario extends StatelessWidget {
  const BotonSecundario({
    super.key,
    required this.texto,
    required this.onPressed,
    this.icono,
  });

  final String texto;
  final VoidCallback? onPressed;
  final IconData? icono;

  @override
  Widget build(BuildContext context) {
    return OutlinedButton(
      onPressed: onPressed,
      style: OutlinedButton.styleFrom(
        minimumSize: const Size.fromHeight(Espacio.tactil),
        side: const BorderSide(color: Paleta.primario, width: 2),
        shape: const RoundedRectangleBorder(borderRadius: radio),
        foregroundColor: Paleta.primario,
        textStyle: Tipo.boton,
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          if (icono != null) ...[
            Icon(icono, size: 24),
            const SizedBox(width: Espacio.base + 4),
          ],
          Flexible(child: Text(texto, textAlign: TextAlign.center)),
        ],
      ),
    );
  }
}

/// Contenedor blanco con borde fino.
///
/// El prototipo usa borde en lugar de sombra a proposito: da sensacion de
/// contenedor sin que la pantalla parezca una app de redes sociales.
class Tarjeta extends StatelessWidget {
  const Tarjeta({
    super.key,
    required this.child,
    this.padding = const EdgeInsets.all(Espacio.tarjeta),
    this.color = Paleta.superficie,
    this.colorBorde = Paleta.borde,
  });

  final Widget child;
  final EdgeInsets padding;
  final Color color;
  final Color colorBorde;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: padding,
      decoration: BoxDecoration(
        color: color,
        borderRadius: radioTarjeta,
        border: Border.all(color: colorBorde),
      ),
      child: child,
    );
  }
}

/// Aviso con icono. Ambar cuando pide atencion, neutro cuando solo informa.
///
/// Nunca rojo: la app no usa estetica de alarma (regla no negociable #7).
class Aviso extends StatelessWidget {
  const Aviso({
    super.key,
    required this.texto,
    this.icono = Icons.info_outline,
    this.atencion = false,
  });

  final String texto;
  final IconData icono;

  /// `true` pinta el aviso en ambar, para lo que el usuario deberia leer si o
  /// si antes de continuar.
  final bool atencion;

  @override
  Widget build(BuildContext context) {
    return Tarjeta(
      padding: const EdgeInsets.all(Espacio.canal),
      color: atencion ? Paleta.ambarSuave : Paleta.superficieBaja,
      colorBorde: atencion ? Paleta.ambar : Paleta.borde,
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(icono, size: 24, color: Paleta.textoSuave),
          const SizedBox(width: Espacio.base + 4),
          Expanded(
            child: Text(texto, style: Tipo.cuerpo),
          ),
        ],
      ),
    );
  }
}

/// La promesa de privacidad, en una sola linea con candado.
///
/// Aparece en varias pantallas: es el mensaje central del producto y conviene
/// que se lea siempre igual.
class NotaPrivacidad extends StatelessWidget {
  const NotaPrivacidad({
    super.key,
    this.texto = 'El mensaje se analiza en tu teléfono. Nadie más lo ve.',
  });

  final String texto;

  @override
  Widget build(BuildContext context) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Icon(Icons.lock_outline, size: 22, color: Paleta.tenue),
        const SizedBox(width: Espacio.base + 4),
        Expanded(child: Text(texto, style: Tipo.cuerpoSuave)),
      ],
    );
  }
}

/// Indicador de "paso N de 4".
///
/// El flujo completo no debe exceder 4 pasos (RNF-11) y el usuario tiene que
/// poder ver en cual va.
class PasoDe4 extends StatelessWidget {
  const PasoDe4({super.key, required this.paso, required this.titulo});

  final int paso;
  final String titulo;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text('Paso $paso de 4: $titulo', style: Tipo.etiqueta),
        const SizedBox(height: Espacio.base),
        ClipRRect(
          borderRadius: BorderRadius.circular(4),
          child: LinearProgressIndicator(
            value: paso / 4,
            minHeight: 8,
            backgroundColor: Paleta.superficieAlta,
            valueColor: const AlwaysStoppedAnimation(Paleta.primario),
          ),
        ),
      ],
    );
  }
}

/// Barra superior con la marca.
AppBar barraCupoCero({bool conVolver = false}) {
  return AppBar(
    automaticallyImplyLeading: conVolver,
    titleSpacing: conVolver ? 0 : Espacio.margen,
    title: const Row(
      children: [
        Icon(Icons.shield, size: 28, color: Paleta.primario),
        SizedBox(width: Espacio.base),
        Text('Cupo Cero'),
      ],
    ),
    shape: const Border(bottom: BorderSide(color: Paleta.borde)),
  );
}
