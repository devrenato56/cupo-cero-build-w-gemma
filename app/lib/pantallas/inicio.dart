/// Pantalla 1 — Inicio.
///
/// Su unico trabajo es que una persona asustada entienda en tres segundos que
/// esta app es segura y que hay un solo boton que tocar.
library;

import 'package:flutter/material.dart';

import '../ui/componentes.dart';
import '../ui/tema.dart';
import 'captura.dart';
import 'mis_reportes.dart';

class PantallaInicio extends StatelessWidget {
  const PantallaInicio({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: barraCupoCero(),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.symmetric(
            horizontal: Espacio.margen,
            vertical: Espacio.bloque,
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              const SizedBox(height: Espacio.bloque),

              // Accion unica y dominante. El icono grande existe porque para
              // un usuario con baja familiaridad digital la forma se reconoce
              // antes que la palabra.
              BotonPrimario(
                texto: 'Reportar un mensaje',
                icono: Icons.add_a_photo_outlined,
                alto: 96,
                onPressed: () => Navigator.of(context).push(
                  MaterialPageRoute<void>(
                    builder: (_) => const PantallaCaptura(),
                  ),
                ),
              ),

              const SizedBox(height: Espacio.canal),
              const NotaPrivacidad(
                texto: 'El mensaje se analiza dentro de tu teléfono. '
                    'No se envía a ningún servidor y nadie más lo ve.',
              ),

              const SizedBox(height: Espacio.bloque),
              const Divider(),
              const SizedBox(height: Espacio.bloque),

              // Historial de casos guardados en el dispositivo (RF-18).
              BotonSecundario(
                texto: 'Ver mis reportes guardados',
                icono: Icons.folder_outlined,
                onPressed: () => Navigator.of(context).push(
                  MaterialPageRoute<void>(
                    builder: (_) => const PantallaMisReportes(),
                  ),
                ),
              ),

              const SizedBox(height: Espacio.bloque),

              // Cierre de confianza. Dice lo que la app hace y, sobre todo, lo
              // que no hace: no aconseja (RF-19).
              const Tarjeta(
                color: Paleta.superficieBaja,
                child: Column(
                  children: [
                    Icon(
                      Icons.verified_user_outlined,
                      size: 40,
                      color: Paleta.primario,
                    ),
                    SizedBox(height: Espacio.canal),
                    Text(
                      'Qué hace Cupo Cero',
                      style: Tipo.subtitulo,
                      textAlign: TextAlign.center,
                    ),
                    SizedBox(height: Espacio.base),
                    Text(
                      'Ordena los datos del mensaje y arma tu denuncia formal. '
                      'No opina sobre qué deberías hacer ni se comunica con '
                      'nadie por ti.',
                      style: Tipo.cuerpoSuave,
                      textAlign: TextAlign.center,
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
