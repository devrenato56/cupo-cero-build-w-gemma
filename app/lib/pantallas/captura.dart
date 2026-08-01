/// Pantalla 2 — Adjuntar la captura o pegar el texto.
///
/// Dos caminos hacia lo mismo: la captura de pantalla (RF-05) es el camino
/// principal, y pegar el texto a mano (RF-06) es la alternativa cuando la
/// imagen esta borrosa o el analisis de imagen falla. Tener las dos entradas
/// es lo que evita que un mal reconocimiento deje a la victima sin denuncia.
library;

import 'dart:async';
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';

import '../denuncia/evidencia.dart';
import '../gemma/gemma_service.dart';
import '../gemma/resultado_analisis.dart';
import '../ui/componentes.dart';
import '../ui/tema.dart';
import 'analizando.dart';
import 'revision.dart';

class PantallaCaptura extends StatefulWidget {
  const PantallaCaptura({super.key});

  @override
  State<PantallaCaptura> createState() => _PantallaCapturaState();
}

class _PantallaCapturaState extends State<PantallaCaptura> {
  final _servicio = GemmaService();
  final _texto = TextEditingController();

  Uint8List? _captura;
  String? _error;

  @override
  void dispose() {
    _texto.dispose();
    _servicio.liberar();
    super.dispose();
  }

  Future<void> _elegirCaptura() async {
    final elegida = await ImagePicker().pickImage(
      source: ImageSource.gallery,
      // Se reduce antes de pasarla al modelo: una captura a pantalla completa
      // ocupa mucha memoria justo cuando quedan pocos cientos de MB libres, y
      // el codificador de vision la reescala igual. A 1280 px el texto de un
      // WhatsApp sigue siendo legible.
      maxWidth: 1280,
      maxHeight: 1280,
    );
    if (elegida == null) return;

    final bytes = await elegida.readAsBytes();
    if (!mounted) return;
    setState(() {
      _captura = bytes;
      _error = null;
    });
  }

  Future<void> _analizar({required bool conImagen}) async {
    setState(() => _error = null);

    // La pantalla de espera se abre antes de empezar, para que el usuario vea
    // el contador desde el segundo cero y no una pantalla congelada.
    unawaited(
      Navigator.of(context).push(
        MaterialPageRoute<void>(
          builder: (_) => PantallaAnalizando(esImagen: conImagen),
        ),
      ),
    );

    ResultadoAnalisis? resultado;
    Evidencia? evidencia;
    String? fallo;
    try {
      await _servicio.cargarModelo();
      if (conImagen) {
        // La evidencia se sella con lo que realmente se analizó, en el momento
        // en que se analiza (RF-16).
        evidencia = Evidencia.deImagen(_captura!);
        resultado = await _servicio.analizarMensaje(imagen: _captura);
      } else {
        evidencia = Evidencia.deTexto(_texto.text.trim());
        resultado = await _servicio.analizarMensaje(texto: _texto.text);
      }
    } on GemmaException catch (e) {
      fallo = e.mensaje;
    } on Object catch (e) {
      fallo = 'No se pudo completar el análisis. Vuelve a intentarlo. ($e)';
    }

    if (!mounted) return;
    // Cierra la pantalla de espera.
    Navigator.of(context).pop();

    if (fallo != null) {
      setState(() => _error = fallo);
      return;
    }

    await Navigator.of(context).push(
      MaterialPageRoute<void>(
        builder: (_) => PantallaRevision(
          resultado: resultado!,
          evidencia: evidencia!,
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final captura = _captura;
    final hayTexto = _texto.text.trim().isNotEmpty;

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
              const PasoDe4(paso: 1, titulo: 'Adjunta el mensaje'),
              const SizedBox(height: Espacio.bloque),

              if (_error case final mensaje?) ...[
                Aviso(icono: Icons.error_outline, atencion: true, texto: mensaje),
                const SizedBox(height: Espacio.canal),
              ],

              if (captura == null) ...[
                BotonPrimario(
                  texto: 'Adjuntar captura de pantalla',
                  icono: Icons.image_outlined,
                  alto: 72,
                  onPressed: _elegirCaptura,
                ),
                const SizedBox(height: Espacio.canal),
                const NotaPrivacidad(),
              ] else ...[
                const Text('Captura adjunta', style: Tipo.etiqueta),
                const SizedBox(height: Espacio.base),
                ClipRRect(
                  borderRadius: radioTarjeta,
                  child: Container(
                    decoration: BoxDecoration(
                      border: Border.all(color: Paleta.borde),
                      borderRadius: radioTarjeta,
                    ),
                    constraints: const BoxConstraints(maxHeight: 260),
                    width: double.infinity,
                    child: Image.memory(captura, fit: BoxFit.contain),
                  ),
                ),
                const SizedBox(height: Espacio.canal),
                BotonPrimario(
                  texto: 'Analizar esta captura',
                  icono: Icons.search,
                  onPressed: () => _analizar(conImagen: true),
                ),
                const SizedBox(height: Espacio.base),
                BotonSecundario(
                  texto: 'Elegir otra captura',
                  onPressed: _elegirCaptura,
                ),
              ],

              const SizedBox(height: Espacio.bloque),
              Row(
                children: [
                  const Expanded(child: Divider()),
                  Padding(
                    padding: const EdgeInsets.symmetric(
                      horizontal: Espacio.canal,
                    ),
                    child: Text('o', style: Tipo.etiqueta),
                  ),
                  const Expanded(child: Divider()),
                ],
              ),
              const SizedBox(height: Espacio.bloque),

              Tarjeta(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    const Text(
                      'Escribe o pega el mensaje',
                      style: Tipo.boton,
                    ),
                    const SizedBox(height: Espacio.base),
                    const Text(
                      'Sirve si la captura salió borrosa o prefieres copiar el '
                      'texto.',
                      style: Tipo.cuerpoSuave,
                    ),
                    const SizedBox(height: Espacio.canal),
                    TextField(
                      controller: _texto,
                      maxLines: 5,
                      style: Tipo.cuerpo,
                      onChanged: (_) => setState(() {}),
                      decoration: InputDecoration(
                        filled: true,
                        fillColor: Paleta.superficieBaja,
                        hintText: 'Pega aquí el mensaje que recibiste',
                        hintStyle: Tipo.cuerpoSuave,
                        border: const OutlineInputBorder(
                          borderRadius: radio,
                          borderSide: BorderSide(color: Paleta.borde),
                        ),
                        enabledBorder: const OutlineInputBorder(
                          borderRadius: radio,
                          borderSide: BorderSide(color: Paleta.borde),
                        ),
                        focusedBorder: const OutlineInputBorder(
                          borderRadius: radio,
                          borderSide:
                              BorderSide(color: Paleta.primario, width: 2),
                        ),
                      ),
                    ),
                    const SizedBox(height: Espacio.canal),
                    BotonSecundario(
                      texto: 'Analizar este texto',
                      onPressed:
                          hayTexto ? () => _analizar(conImagen: false) : null,
                    ),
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
