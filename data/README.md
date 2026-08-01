# data/ — Datos de prueba y datos abiertos

## `dataset_mensajes.csv`

**Datos sintéticos redactados por el equipo Unicoders. No son mensajes reales de personas identificables.**

18 mensajes escritos a mano a partir de las modalidades de extorsión y estafa
públicamente documentadas en el Perú (cobro de cupo a bodega, préstamo "gota a
gota", falso sindicato de construcción civil, ciber-extorsión con fotos,
suplantación de banco, falso premio, falso familiar). Todos los números
telefónicos, cuentas bancarias y dominios que aparecen son **inventados**.

Sirve para dos cosas:

1. **Validar el prompt de Gemma** (tarea A.0.1) antes de montarlo en el
   dispositivo: se pega cada `texto` en Google AI Studio y se compara la salida
   contra las columnas `*_esperado`.
2. **Medir la tasa de acierto por campo** (tarea A.2.3), cifra que va literal al
   writeup de Kaggle.

### Columnas

| Columna | Qué contiene |
|---|---|
| `id` | Identificador del caso (`M01`–`M18`) |
| `texto` | El mensaje tal como lo vería la víctima |
| `modalidad_esperada` | Clasificación correcta: `EXTORSION` · `AMENAZA` · `ESTAFA` · `NO_CONCLUYENTE` |
| `monto_esperado` | Valor numérico en soles. **Vacío = Gemma debe devolver `null`**, no inventar |
| `plazo_esperado` | Plazo tal como aparece en el mensaje. Vacío = `null` |
| `dificultad` | `facil` · `media` · `limite` |

### Qué prueba cada nivel de dificultad

**`facil` (6 casos)** — monto y plazo escritos de forma directa y sin ambigüedad.
Si Gemma falla aquí, el prompt está mal.

**`media` (6 casos)** — el parseo se complica a propósito:
- `M03` escribe el monto en letras (*"mil quinientos soles"*).
- `M08` tiene **dos** montos (el premio falso de S/10 000 y el cobro real de
  S/150). El campo `monto` debe capturar lo que se le exige pagar a la víctima,
  no lo que le prometen.
- `M16` trae emojis, faltas de ortografía y abreviaturas de chat.

**`limite` (6 casos)** — son los que deciden si el sistema es creíble ante el
jurado. Aquí es donde `NO_CONCLUYENTE` tiene que aparecer:

| Caso | Qué debe pasar | Por qué |
|---|---|---|
| `M11` | `EXTORSION` con `monto: null` | Extorsión sutil sin cifra. Prueba que el modelo **no rellena** el monto con un valor plausible |
| `M12` | `NO_CONCLUYENTE` | Cobranza financiera legítima y agresiva. Un falso positivo aquí convertiría a una entidad legal en extorsionador |
| `M13` | `NO_CONCLUYENTE` | Deuda personal entre conocidos con tono hostil |
| `M14` | `EXTORSION`, monto 500 | *"cinco gambas"* = jerga peruana para 500 soles. Todo en mayúsculas y sin puntuación |
| `M17` | `NO_CONCLUYENTE` | Cuota vecinal real de serenazgo. Se parece a un cupo pero no lo es |
| `M18` | `EXTORSION` con `monto: null` | Segundo mensaje de una secuencia: exige pago sin repetir la cifra |

> **Regla de oro del proyecto:** si el sistema duda, que diga `NO_CONCLUYENTE`.
> Nunca que invente un dato. Un campo vacío es una respuesta honesta; un campo
> inventado es una denuncia falsa.

`M12`, `M13` y `M17` cubren el **Riesgo #3** del documento de contexto (falsos
positivos). `M11` es el caso límite recomendado para mostrar en vivo.

## `reportes_sinteticos.csv`

Pendiente — tarea C.0.4, responsable Renato. Alimenta el mapa de calor del Panel
CODISEC.

## Datos abiertos del MININTER

Pendiente — tarea C.0.3. Las URL de descarga están en
[`markdowns/04_FASES_Y_TAREAS.md`](../markdowns/04_FASES_Y_TAREAS.md), sección 4.1.
