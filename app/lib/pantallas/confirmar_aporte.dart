/// Confirmación del aporte anónimo (RF-14, RF-20).
///
/// Es la frontera entre los dos dominios del sistema: todo lo anterior ocurrió
/// dentro del teléfono, y de aquí en adelante seis campos cruzan a la nube.
///
/// Por eso la pantalla muestra **los seis datos exactos**, con sus valores
/// reales, antes de que la persona decida. Nadie debería tener que confiar en
/// una promesa sobre qué se envía cuando se le puede mostrar.
library;

import 'package:flutter/material.dart';

import '../aporte/aporte_anonimo.dart';
import '../aporte/aporte_service.dart';
import '../gemma/resultado_analisis.dart';
import '../ui/componentes.dart';
import '../ui/tema.dart';

class HojaConfirmarAporte extends StatefulWidget {
  const HojaConfirmarAporte({super.key, required this.resultado});

  final ResultadoAnalisis resultado;

  @override
  State<HojaConfirmarAporte> createState() => _HojaConfirmarAporteState();
}

class _HojaConfirmarAporteState extends State<HojaConfirmarAporte> {
  final _servicio = AporteService();
  String? _sector;
  bool _enviando = false;
  String? _error;

  @override
  void dispose() {
    _servicio.cerrar();
    super.dispose();
  }

  Future<void> _enviar(AporteAnonimo aporte) async {
    setState(() {
      _enviando = true;
      _error = null;
    });

    try {
      await _servicio.enviar(aporte);
    } on AporteException catch (e) {
      if (!mounted) return;
      setState(() {
        _enviando = false;
        _error = e.mensaje;
      });
      return;
    }

    if (!mounted) return;
    // Se vuelve con `true` solo si el servidor confirmó el registro. Quien
    // llama marca el caso como aportado a partir de eso, nunca antes.
    Navigator.of(context).pop(true);
  }

  @override
  Widget build(BuildContext context) {
    final sector = _sector;
    final aporte = sector == null
        ? null
        : AporteAnonimo.desdeResultado(
            resultado: widget.resultado,
            sector: sector,
            hoy: DateTime.now(),
          );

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
              const Text('Esto es lo que se enviaría', style: Tipo.titulo),
              const SizedBox(height: Espacio.base),
              const Text(
                'Seis datos, sin tu nombre y sin el mensaje. Revísalos antes '
                'de decidir.',
                style: Tipo.cuerpoSuave,
              ),
              const SizedBox(height: Espacio.tarjeta),

              // El sector es el único dato que la app pregunta, y se pregunta
              // aquí porque es el único momento en que hace falta. Es una
              // celda de distrito, nunca una coordenada (RNF-04).
              Tarjeta(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text('¿En qué distrito ocurrió?', style: Tipo.boton),
                    const SizedBox(height: Espacio.base),
                    const Text(
                      'Se envía solo el distrito. La app no usa el GPS ni sabe '
                      'dónde estás.',
                      style: Tipo.cuerpoSuave,
                    ),
                    const SizedBox(height: Espacio.canal),
                    DropdownButtonFormField<String>(
                      initialValue: _sector,
                      isExpanded: true,
                      style: Tipo.cuerpo,
                      decoration: const InputDecoration(
                        filled: true,
                        fillColor: Paleta.superficieBaja,
                        contentPadding: EdgeInsets.symmetric(
                          horizontal: Espacio.canal,
                          vertical: Espacio.canal,
                        ),
                        border: OutlineInputBorder(
                          borderRadius: radio,
                          borderSide: BorderSide(color: Paleta.borde),
                        ),
                        enabledBorder: OutlineInputBorder(
                          borderRadius: radio,
                          borderSide: BorderSide(color: Paleta.borde),
                        ),
                        focusedBorder: OutlineInputBorder(
                          borderRadius: radio,
                          borderSide:
                              BorderSide(color: Paleta.primario, width: 2),
                        ),
                      ),
                      hint: const Text('Elige tu distrito', style: Tipo.cuerpoSuave),
                      items: [
                        for (final d in distritosLima)
                          DropdownMenuItem(value: d, child: Text(d)),
                      ],
                      onChanged: _enviando
                          ? null
                          : (v) => setState(() {
                                _sector = v;
                                _error = null;
                              }),
                    ),
                  ],
                ),
              ),

              const SizedBox(height: Espacio.canal),

              if (aporte == null)
                const Aviso(
                  texto: 'Elige tu distrito para ver los datos completos que '
                      'se enviarían.',
                )
              else
                Tarjeta(
                  padding: const EdgeInsets.symmetric(
                    horizontal: Espacio.tarjeta,
                    vertical: Espacio.base,
                  ),
                  child: Column(
                    children: [
                      for (final (etiqueta, valor) in aporte.resumenLegible)
                        Padding(
                          padding: const EdgeInsets.symmetric(
                            vertical: Espacio.base + 4,
                          ),
                          child: Row(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Expanded(
                                flex: 2,
                                child: Text(etiqueta, style: Tipo.etiqueta),
                              ),
                              Expanded(
                                flex: 3,
                                child: Text(valor, style: Tipo.cuerpo),
                              ),
                            ],
                          ),
                        ),
                    ],
                  ),
                ),

              const SizedBox(height: Espacio.canal),
              const Aviso(
                icono: Icons.lock_outline,
                texto: 'El número y la cuenta viajan cifrados. Nadie puede '
                    'volver a leerlos desde el dato enviado.',
              ),

              if (_error case final mensaje?) ...[
                const SizedBox(height: Espacio.canal),
                Aviso(
                  atencion: true,
                  icono: Icons.info_outline,
                  texto: mensaje,
                ),
              ],

              const SizedBox(height: Espacio.bloque),
              BotonPrimario(
                texto: _enviando ? 'Enviando…' : 'Enviar estos seis datos',
                icono: _enviando ? null : Icons.send_outlined,
                onPressed: aporte == null || _enviando
                    ? null
                    : () => _enviar(aporte),
              ),
              const SizedBox(height: Espacio.base + 4),
              BotonSecundario(
                texto: 'No aportar',
                onPressed:
                    _enviando ? null : () => Navigator.of(context).pop(false),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
