/// Pantalla de espera durante el analisis.
///
/// ## Por que no es el spinner del prototipo
///
/// El prototipo de Stitch simula el analisis con `setTimeout(3000)`: tres
/// segundos y un spinner. En el dispositivo real medimos **122 s analizando
/// texto y 207 s analizando una captura** (ver IMPLEMENTATIONS.md). Un spinner
/// girando dos o tres minutos, sin decir nada, lo lee como "se colgo" casi
/// cualquier persona, y mas alguien asustado que ademas desconfia de la
/// tecnologia. Esa persona cierra la app justo antes de obtener su denuncia.
///
/// Por eso esta pantalla hace tres cosas que un spinner no hace:
///
/// 1. **Dice cuanto tarda antes de que la espera empiece.** Una expectativa
///    declarada convierte la lentitud en normalidad.
/// 2. **Muestra un contador que avanza.** Es la diferencia entre "se colgo" y
///    "esta trabajando".
/// 3. **Usa el tiempo muerto para explicar el producto.** Los dos minutos de
///    espera son el mejor momento para mostrar por que el analisis es lento:
///    porque corre dentro del telefono y no en un servidor.
library;

import 'dart:async';

import 'package:flutter/material.dart';

import '../ui/componentes.dart';
import '../ui/tema.dart';

class PantallaAnalizando extends StatefulWidget {
  const PantallaAnalizando({super.key, required this.esImagen});

  /// Una captura tarda casi el doble que el texto, asi que la expectativa que
  /// se le anuncia al usuario cambia segun el caso.
  final bool esImagen;

  @override
  State<PantallaAnalizando> createState() => _PantallaAnalizandoState();
}

class _PantallaAnalizandoState extends State<PantallaAnalizando> {
  Timer? _reloj;
  int _segundos = 0;

  /// Estimacion mostrada al usuario, en segundos. Sale de las mediciones
  /// reales en un moto g24 power, redondeadas hacia arriba para no quedarse
  /// corto: prometer de menos y tardar de mas es lo que rompe la confianza.
  int get _estimado => widget.esImagen ? 240 : 150;

  @override
  void initState() {
    super.initState();
    _reloj = Timer.periodic(
      const Duration(seconds: 1),
      (_) => setState(() => _segundos++),
    );
  }

  @override
  void dispose() {
    _reloj?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    // La barra avanza contra el tiempo estimado, pero nunca llega al final
    // sola: se queda en 95 % si el analisis se pasa de lo previsto. Una barra
    // que se completa y sigue esperando es peor que ninguna barra.
    final avance = (_segundos / _estimado).clamp(0.0, 0.95);
    final pasado = _segundos > _estimado;

    return PopScope(
      // Salir a mitad del analisis dejaria el modelo trabajando sin nadie que
      // reciba el resultado.
      canPop: false,
      child: Scaffold(
        body: SafeArea(
          child: Padding(
            padding: const EdgeInsets.symmetric(
              horizontal: Espacio.margen,
              vertical: Espacio.bloque,
            ),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                const Icon(
                  Icons.phone_android,
                  size: 56,
                  color: Paleta.primario,
                ),
                const SizedBox(height: Espacio.tarjeta),

                const Text(
                  'Analizando en tu teléfono',
                  style: Tipo.titulo,
                  textAlign: TextAlign.center,
                ),
                const SizedBox(height: Espacio.canal),

                Text(
                  pasado
                      ? 'Está tardando un poco más de lo previsto. '
                          'Sigue trabajando, no cierres la aplicación.'
                      : 'Suele tardar entre 2 y 4 minutos. '
                          'Puedes dejar el teléfono encendido y esperar.',
                  style: Tipo.cuerpoSuave,
                  textAlign: TextAlign.center,
                ),
                const SizedBox(height: Espacio.bloque),

                ClipRRect(
                  borderRadius: BorderRadius.circular(6),
                  child: LinearProgressIndicator(
                    value: avance,
                    minHeight: 12,
                    backgroundColor: Paleta.superficieAlta,
                    valueColor:
                        const AlwaysStoppedAnimation(Paleta.primario),
                  ),
                ),
                const SizedBox(height: Espacio.canal),

                Text(
                  _comoReloj(_segundos),
                  style: Tipo.cuerpoGrande.copyWith(
                    fontWeight: FontWeight.w600,
                    fontFeatures: const [FontFeature.tabularFigures()],
                  ),
                  textAlign: TextAlign.center,
                ),

                const SizedBox(height: Espacio.bloque),

                // El argumento central del producto, mostrado justo cuando el
                // usuario tiene tiempo de leerlo.
                const Aviso(
                  icono: Icons.wifi_off,
                  texto: 'Tarda porque el análisis ocurre dentro de tu '
                      'teléfono, sin enviar nada por internet.',
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

/// Segundos a `m:ss`, para que la espera se lea como un cronometro conocido.
String _comoReloj(int segundos) {
  final m = segundos ~/ 60;
  final s = (segundos % 60).toString().padLeft(2, '0');
  return '$m:$s';
}
