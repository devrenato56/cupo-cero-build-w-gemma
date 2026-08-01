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
              // Portada de marca. El logotipo se reconoce antes que el texto,
              // y esta pantalla la abre alguien que acaba de recibir una
              // amenaza: lo primero que tiene que ver es dónde está.
              const _Portada(),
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

              // Historial de casos guardados en el dispositivo (RF-18), con
              // archivados y papelera.
              BotonSecundario(
                texto: 'Mis reportes',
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

/// Portada de marca: el logotipo sobre el degradado de sus propios azules.
///
/// El degradado va de [Paleta.primario] a [Paleta.acento], que son los dos
/// tonos que ya conviven dentro del escudo. No se introduce ningún color nuevo:
/// la pantalla es una ampliación del logo, no una decoración aparte.
class _Portada extends StatelessWidget {
  const _Portada();

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(
        horizontal: Espacio.tarjeta,
        vertical: Espacio.bloque,
      ),
      decoration: const BoxDecoration(
        borderRadius: radioTarjeta,
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [Paleta.primario, Paleta.acento],
        ),
      ),
      child: Column(
        children: [
          // Sobre el degradado azul el logotipo con letras perdería contraste,
          // así que aquí va el escudo y el nombre se escribe en blanco.
          const EscudoCupoCero(alto: 88),
          const SizedBox(height: Espacio.canal),
          Text(
            'Cupo Cero',
            style: Tipo.titulo.copyWith(color: Colors.white),
          ),
          const SizedBox(height: Espacio.base),
          Text(
            'Convierte el mensaje que recibiste en una denuncia formal.',
            textAlign: TextAlign.center,
            style: Tipo.cuerpo.copyWith(color: Colors.white),
          ),
        ],
      ),
    );
  }
}
