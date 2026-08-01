/// Sistema de diseno de Cupo Cero.
///
/// Traduce a Flutter el prototipo de Stitch que esta en
/// `template/stitch_cupo_cero_app_o_cupo_cero/`, cuyo documento de identidad
/// visual (`institutional_trust/DESIGN.md`) fija la tesis del diseno:
///
/// > "El objetivo emocional es calma bajo presion. La interfaz debe sentirse
/// > como la extension digital de una oficina publica de confianza: solida,
/// > transparente y no amenazante."
///
/// Ninguna pantalla escribe un color ni un tamano a mano. Todo sale de aca,
/// para que las cuatro pantallas se lean como una sola aplicacion.
library;

import 'package:flutter/material.dart';

/// Paleta institucional.
///
/// Los azules salen del logotipo (`assets/logo_con_letras.png`): el escudo
/// combina un azul marino profundo con un azul brillante, y la palabra
/// "CupoCero" usa esos mismos dos tonos. La interfaz los reutiliza en vez de
/// inventar otros, para que la app y el logo se lean como una sola marca.
///
/// La decision de diseno mas importante esta en [ambar]: el prototipo eligio
/// ambar en lugar de rojo "para no disparar panico". Es la regla no negociable
/// #7 de AGENTS.md convertida en color. **No introducir rojos de alarma.**
abstract final class Paleta {
  /// Azul marino del escudo. Acciones primarias, encabezados, marca.
  static const primario = Color(0xFF12297E);

  /// Azul mas oscuro, para el borde inferior de los botones presionables.
  ///
  /// Es la cara en sombra del escudo del logotipo.
  static const primarioProfundo = Color(0xFF0A1A5C);

  /// Azul brillante del logo (la "Cero" y la mitad iluminada del escudo).
  ///
  /// Se reserva para acentos: el trazo de marca de la barra superior, los
  /// degradados de la portada y los iconos de estado positivo. **Nunca para el
  /// boton primario**, que debe seguir siendo un bloque solido de [primario].
  static const acento = Color(0xFF0B63E8);

  /// Azul palido, para fondos de apoyo.
  static const primarioSuave = Color(0xFFE1EAFB);

  /// Reservado para avisos que piden atencion. Nunca para errores fatales.
  static const ambar = Color(0xFFFFB300);

  /// Fondo del ambar en avisos, al 30 % como en el prototipo.
  static const ambarSuave = Color(0xFFFFDEAC);

  /// Fondo general. Hueso, no blanco puro: reduce el brillo de pantalla.
  static const fondo = Color(0xFFF9F9F9);

  /// Tarjetas y superficies elevadas.
  static const superficie = Color(0xFFFFFFFF);

  /// Fondo de campos de formulario y bloques secundarios.
  static const superficieBaja = Color(0xFFF3F3F3);

  /// Separadores y rellenos neutros.
  static const superficieAlta = Color(0xFFE8E8E8);

  /// Texto principal. Contraste alto, requisito del publico de 40 a 65 anios.
  static const texto = Color(0xFF1A1C1C);

  /// Texto secundario, etiquetas de campo.
  static const textoSuave = Color(0xFF454652);

  /// Bordes de tarjeta. El prototipo usa borde en vez de sombra a proposito:
  /// da sensacion de contenedor sin parecer una app de juegos o de redes.
  static const borde = Color(0xFFC6C5D4);

  /// Iconos y texto deshabilitado.
  static const tenue = Color(0xFF767683);
}

/// Escala tipografica.
///
/// Sobredimensionada a proposito: el cuerpo arranca en 18 px y la informacion
/// principal en 20 px, por los cambios de vision asociados a la edad. Muy por
/// encima del minimo de 16 pt que pide AGENTS.md.
abstract final class Tipo {
  static const _familia = 'Inter';

  /// Titulo de pantalla.
  static const titulo = TextStyle(
    fontFamily: _familia,
    fontSize: 28,
    height: 36 / 28,
    fontWeight: FontWeight.w700,
    color: Paleta.texto,
  );

  /// Titulo de seccion o de tarjeta.
  static const subtitulo = TextStyle(
    fontFamily: _familia,
    fontSize: 24,
    height: 32 / 24,
    fontWeight: FontWeight.w600,
    color: Paleta.texto,
  );

  /// Informacion principal: el valor de un campo extraido.
  static const cuerpoGrande = TextStyle(
    fontFamily: _familia,
    fontSize: 20,
    height: 30 / 20,
    color: Paleta.texto,
  );

  /// Texto corrido.
  static const cuerpo = TextStyle(
    fontFamily: _familia,
    fontSize: 18,
    height: 28 / 18,
    color: Paleta.texto,
  );

  /// Texto corrido secundario.
  static const cuerpoSuave = TextStyle(
    fontFamily: _familia,
    fontSize: 18,
    height: 28 / 18,
    color: Paleta.textoSuave,
  );

  /// Texto de boton.
  static const boton = TextStyle(
    fontFamily: _familia,
    fontSize: 18,
    height: 24 / 18,
    fontWeight: FontWeight.w600,
  );

  /// Etiqueta de campo, pasos, notas al pie.
  static const etiqueta = TextStyle(
    fontFamily: _familia,
    fontSize: 16,
    height: 20 / 16,
    fontWeight: FontWeight.w500,
    color: Paleta.textoSuave,
  );
}

/// Ritmo vertical y horizontal, sobre una base de 8 px.
abstract final class Espacio {
  /// Unidad base.
  static const base = 8.0;

  /// Separacion entre elementos relacionados.
  static const canal = 16.0;

  /// Margen lateral de pantalla. Evita que el contenido toque el borde del
  /// equipo, dificil de tocar para algunos usuarios.
  static const margen = 20.0;

  /// Relleno interno de una tarjeta.
  static const tarjeta = 24.0;

  /// Separacion entre bloques con propositos distintos.
  static const bloque = 32.0;

  /// Alto minimo de cualquier elemento tocable.
  ///
  /// 56 px, mas exigente que los 48 de AGENTS.md, por la destreza manual del
  /// publico objetivo.
  static const tactil = 56.0;
}

/// Radio de esquina: 8 px, "moderno sin parecer juvenil".
const radio = BorderRadius.all(Radius.circular(8));

/// Radio de tarjeta grande.
const radioTarjeta = BorderRadius.all(Radius.circular(12));

/// Tema de la aplicacion.
ThemeData temaCupoCero() {
  final base = ThemeData.light(useMaterial3: true);

  return base.copyWith(
    scaffoldBackgroundColor: Paleta.fondo,
    colorScheme: base.colorScheme.copyWith(
      primary: Paleta.primario,
      onPrimary: Colors.white,
      surface: Paleta.superficie,
      onSurface: Paleta.texto,
      // El "error" del sistema tambien es ambar, no rojo: si Flutter pinta
      // algo de error por su cuenta, que no rompa la regla del prototipo.
      error: Paleta.ambar,
    ),
    appBarTheme: const AppBarTheme(
      backgroundColor: Paleta.superficie,
      surfaceTintColor: Colors.transparent,
      foregroundColor: Paleta.primario,
      elevation: 0,
      centerTitle: false,
      titleTextStyle: TextStyle(
        fontFamily: 'Inter',
        fontSize: 24,
        height: 32 / 24,
        fontWeight: FontWeight.w600,
        color: Paleta.primario,
      ),
    ),
    dividerTheme: const DividerThemeData(
      color: Paleta.superficieAlta,
      thickness: 1,
      space: 1,
    ),
  );
}
