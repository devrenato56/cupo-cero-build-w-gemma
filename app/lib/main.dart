/// Cupo Cero — punto de entrada.
///
/// De la captura de un mensaje extorsivo a una denuncia formal, analizando el
/// mensaje dentro del telefono con Gemma 4.
library;

import 'package:flutter/material.dart';
import 'package:flutter_gemma/flutter_gemma.dart';
import 'package:flutter_gemma_litertlm/flutter_gemma_litertlm.dart';

import 'pantallas/inicio.dart';
import 'ui/tema.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();

  // Los motores de inferencia son opt-in: si no se registra ninguno, la
  // primera llamada al modelo falla con un error explicito. Registramos solo
  // LiteRT-LM, que es el que lee archivos .litertlm en el dispositivo.
  await FlutterGemma.initialize(
    inferenceEngines: const [LiteRtLmEngine()],
  );

  runApp(const CupoCeroApp());
}

class CupoCeroApp extends StatelessWidget {
  const CupoCeroApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Cupo Cero',
      debugShowCheckedModeBanner: false,
      theme: temaCupoCero(),
      home: const PantallaInicio(),
      builder: (context, child) {
        // El sistema permite achicar la letra por debajo de lo que el publico
        // objetivo puede leer, asi que se fija un piso. Agrandarla si se
        // permite: alguien que subio el tamano de fuente del telefono lo hizo
        // porque lo necesita.
        final escala = MediaQuery.textScalerOf(context).clamp(
          minScaleFactor: 1.0,
          maxScaleFactor: 1.6,
        );
        return MediaQuery(
          data: MediaQuery.of(context).copyWith(textScaler: escala),
          child: child!,
        );
      },
    );
  }
}
