# IMPLEMENTATIONS.md — Bitácora de implementación

Registro de lo que se va construyendo, tarea por tarea, siguiendo el plan de
[`04_FASES_Y_TAREAS.md`](04_FASES_Y_TAREAS.md).

Cada entrada responde a tres preguntas: **qué se hizo**, **por qué se hizo así**
y **en qué parte de la arquitectura estamos**.

---

## Carril A — Núcleo Gemma · Responsable: Leonel

### A.0.4 — `dataset_mensajes.csv` ✅

**Archivos creados**
- [`data/dataset_mensajes.csv`](../data/dataset_mensajes.csv) — 18 mensajes de prueba
- [`data/README.md`](../data/README.md) — origen, disclaimer y criterio de dificultad

**Qué es.** El banco de pruebas del motor de extracción. Cada fila es un mensaje
más la respuesta correcta que Gemma debería devolver. Es el "examen" con
respuestas al final del libro.

**Decisiones tomadas**

1. **Cabecera exacta del plan** (`id,texto,modalidad_esperada,monto_esperado,plazo_esperado,dificultad`).
   No se agregaron columnas para no inventar contrato de datos.
2. **Tres niveles de dificultad**, 6 casos cada uno. El plan pedía 15–20 filas;
   son 18 para que la división sea pareja y el porcentaje de acierto se lea fácil.
3. **`monto_esperado` vacío es una respuesta correcta**, no un dato faltante.
   Casos `M11` y `M18`: hay extorsión pero no hay cifra. Si Gemma devuelve un
   número ahí, falló — y ese fallo es peor que no responder, porque terminaría
   escrito en un PDF de denuncia.
4. **Datos 100 % inventados.** Números, cuentas y dominios son ficticios. El
   `README.md` lo declara por escrito. Esto blinda contra la causal de
   descalificación *"información falsa"* y contra usar datos de personas reales.
5. **Casos límite deliberados** (`M12` financiera legítima, `M13` deuda personal,
   `M17` cuota vecinal). Cubren el Riesgo #3 del documento de contexto: un
   sistema que marca todo como extorsión no sirve, porque convertiría a un
   cobrador legal en delincuente.

**Requerimientos que toca:** insumo de RF-08 (extracción de campos), RF-09
(clasificación con `NO_CONCLUYENTE`) y de la validación A.2.3 (tasa de acierto
para el writeup).

**Estado:** completo. Habilita A.0.1 (validación manual en Google AI Studio).

---

### A.1.1 — Gemma 4 sobre LiteRT-LM en Android ✅ (pendiente de prueba en dispositivo)

**Modelo usado:** `gemma-4-E2B-it.litertlm` · 2,41 GiB · multimodal · descargado
de `litert-community`.

**Archivos creados o modificados**

| Archivo | Qué es |
|---|---|
| [`app/`](../app/) | Proyecto Flutter (`com.unicoders.cupo_cero`), solo Android |
| [`app/lib/gemma/gemma_service.dart`](../app/lib/gemma/gemma_service.dart) | **El único archivo que invoca al modelo** |
| [`app/lib/gemma/resultado_analisis.dart`](../app/lib/gemma/resultado_analisis.dart) | Contrato de datos en Dart, espejo de `prompts/schema.json` |
| [`app/lib/main.dart`](../app/lib/main.dart) | Registro del motor LiteRT-LM + pantalla de diagnóstico provisional |
| [`app/test/resultado_analisis_test.dart`](../app/test/resultado_analisis_test.dart) | 16 tests del parseo defensivo, corren sin dispositivo |
| `app/android/app/build.gradle.kts` | `minSdk 24`, `abiFilters arm64-v8a` |
| `app/android/app/src/main/AndroidManifest.xml` | `libOpenCL.so`, `largeHeap`, **sin permiso de INTERNET** |
| `app/android/app/src/debug/AndroidManifest.xml` | Advertencia sobre el INTERNET que Flutter inyecta en debug |

**Dependencias:** `flutter_gemma ^1.4.2` + `flutter_gemma_litertlm ^1.3.1`.

#### Decisiones tomadas

**1. Function calling nativo en vez de parsear texto (A.1.4).**
`ModelType.gemma4` existe en el paquete y está descrito como *"Gemma 4 E2B/E4B
with native function calling tokens"*. Se declara una herramienta
`registrar_mensaje_extorsivo` cuyo esquema son los campos de RF-08, y se fuerza
con `ToolChoice.required` ("el modelo DEBE responder con una llamada a
función"). La respuesta llega como `Map<String, dynamic>` tipado. No hay
extracción de JSON con expresiones regulares sobre prosa, que es lo que se rompe
en cuanto el modelo agrega una frase de cortesía.

**2. El esquema de la herramienta es plano; el contrato no cambia.**
`prompts/schema.json` anida `monto: {valor, moneda}`. Los objetos anidados son
menos confiables en un modelo de 2B parámetros, así que a Gemma se le piden
`monto_valor` y `monto_moneda` sueltos y se reconstruye la forma anidada en
`ResultadoAnalisis.toJson()`. **`prompts/schema.json` no se tocó.**

**3. El modelo se copia al dispositivo con `adb push`, no va dentro del APK.**
Un APK de 2,4 GB es incómodo de instalar, de subir a GitHub Releases y de
reconstruir en cada cambio. Con `adb push` el archivo se copia una vez a
`/data/local/tmp/gemma/` y sobrevive a las reinstalaciones de la app.

**4. `temperature: 0.0` y `topK: 1`.**
Extraer datos de un documento no es escritura creativa. Dos análisis de la misma
captura deberían dar el mismo resultado, cosa que importa cuando la salida
sustenta una denuncia.

**5. Un chat nuevo por análisis.**
Si se reutilizara la sesión, el mensaje anterior seguiría en el contexto y podría
arrastrar, por ejemplo, el monto del caso previo al siguiente.

**6. El APK de release no declara `android.permission.INTERNET`.**
Sin ese permiso, Android bloquea a nivel de sistema operativo cualquier intento
de red. RNF-01 deja de ser una promesa y pasa a ser verificable por un tercero.

> ⚠️ **Advertencia para el pitch, ya documentada en el propio manifest de debug:**
> Flutter inyecta `INTERNET` en las compilaciones **debug y profile**, porque el
> hot reload lo necesita. Solo el **release** queda sin red. Si se demuestra con
> `flutter run` y se afirma "la app no tiene permiso de internet", eso es
> información falsa. Sobre el APK real se comprueba así:
>
> ```
> aapt dump permissions build/app/outputs/flutter-apk/app-release.apk
> ```

**7. Un análisis fallido devuelve un formulario vacío, nunca uno inventado.**
`analizarMensaje()` no lanza excepción cuando el modelo responde mal: devuelve
`ResultadoAnalisis.noConcluyente()` con todos los campos en `null` y el usuario
los completa a mano (RF-11). Es la regla no negociable #9 implementada.

#### Barrera defensiva de parseo

Entre "lo que devolvió el modelo" y "lo que se escribe en la denuncia" hay
conversores que ante cualquier duda devuelven `null`. Los tests de esa barrera
**encontraron tres bugs reales** antes de que existiera un dispositivo:

| Bug | Síntoma | Arreglo |
|---|---|---|
| Rellenos incompletos | `"ninguno"` pasaba como si fuera un dato | Se amplió la lista de rellenos descartados |
| Monto mal parseado | `"S/. 2,000.00"` daba `null` | Regla explícita: el último separador es decimal solo si lo siguen 1–2 cifras. Así `"2,000.00"` → 2000 y `"1.500"` → 1500 |
| Fecha inexistente aceptada | `DateTime.parse("2026-02-31")` **no falla**, corre la fecha al 3 de marzo | Se reformatea la fecha y se compara contra la original |

#### Verificación hecha (sin dispositivo)

```
flutter analyze         ->  No issues found!
flutter test            ->  16/16 All tests passed!
flutter build apk --debug ->  Built app-debug.apk (238 MB)
```

El build de Android encontró un cuarto bug que ni `analyze` ni los tests podían
ver: **un comentario XML no puede contener `--`**, y el aviso del manifest de
debug incluía la bandera `--release` escrita tal cual. El manifest no parseaba y
el APK no compilaba. Corregido.

Esto prueba que el código compila, que la API de `flutter_gemma` se usa bien y
que la configuración de Android es válida. **No prueba que Gemma funcione**: eso
necesita el celular.

> 📦 **Dato útil para el día del evento:** en el primer build, `flutter_gemma`
> descarga las librerías nativas de LiteRT-LM desde GitHub
> (`litertlm-android_arm64.tar.gz`) y las cachea en
> `%LOCALAPPDATA%\flutter_gemma\native\`. Ya está hecho en esta máquina, así que
> ese paso no depende del WiFi del evento. En una máquina nueva, sí.

#### 📱 Qué falta y necesita el dispositivo

1. `adb push` del modelo a `/data/local/tmp/gemma/`
2. Cargar el modelo y medir cuánto tarda
3. Analizar los 18 casos de `data/dataset_mensajes.csv` → tasa de acierto (A.2.3)
4. Verificar RNF-13: el análisis no supera 60 s en gama media
5. Verificar RF-07 con imagen real (hasta ahora solo se probó la ruta de texto)
6. Verificar RNF-14: modo avión

**Requerimientos que toca:** RF-07, RF-08, RF-09, RF-12, RNF-01, RNF-21.
Habilita A.1.8 (contrato `analizarMensaje()` para el Carril B).

**Estado:** código completo y verificado en compilación. Bloqueado para
validación funcional hasta tener un Android físico.

---

### A.1.1 — Primera prueba en dispositivo físico (moto g24 power) ⚠️

**Equipo de prueba:** Motorola moto g24 power · Android 14 · MediaTek Helio G85
(`mt6768`, sin NPU) · **4 GB de RAM total, ~1 GB disponible en uso normal** ·
`arm64-v8a`.

Este es probablemente el escenario **más representativo** del usuario real del
proyecto (bodegueros, comercio de barrio), no un caso pesimista aislado —
RNF-16 ya anticipaba que había que diseñar para gama media, no para flagship.

#### Intento 1 — modo debug, GPU (backend por defecto): falló

`flutter run` (debug) instaló la app, el modelo cargó y llegó a inicializar el
delegado OpenCL (`LITERT_CL`, los 3 subgrafos de visión), pero el canal de
depuración de Flutter se cayó por timeout mientras la GPU compilaba los
kernels — el log muestra `BLASTBufferQueue: Can't acquire next buffer` seguido
de `Lost connection to device`. No fue el modelo el que falló, fue el canal de
hot-reload del modo debug.

#### Intento 2 — modo release, GPU (backend por defecto): el modelo carga (121 s),

pero el analisis crashea

Con `flutter run --release` la app instaló y el modelo **sí cargó: 121 s**.
Pero al tocar "Analizar" (que crea una sesión de chat nueva sobre el modelo ya
residente), la app se cerró en negro. `adb logcat` lo confirma:

```
lowmemorykiller: freeMemory 133092 KiB   (~130 MB libres en TODO el sistema)
libprocessgroup: Successfully killed process cgroup uid ... pid ...
```

Diagnóstico: el delegado OpenCL reserva su propio espacio de trabajo *además*
del modelo ya cargado (2,4 GB). Crear la sesión de chat fue la gota que faltaba
con solo ~1 GB libre de partida.

**Ajuste aplicado en el código** — [`gemma_service.dart`](../app/lib/gemma/gemma_service.dart):

```dart
_modelo = await FlutterGemma.getActiveModel(
  ...
  preferredBackend: PreferredBackend.cpu,  // NUEVO
);
```

#### Intento 3 — modo release, CPU forzada: ✅ funciona

| Métrica | Resultado | Objetivo |
|---|---|---|
| Carga del modelo | **21 s** (vs. 121 s con GPU) | — |
| Análisis (caso M01) | **102 s** | RNF-13: ≤ 60 s |
| Crash | Ninguno | — |

**Salida real del caso M01** (*"...cuota es S/500 mensuales. Tiene 24 horas para
depositar al 987654321 por Yape..."*):

```
clasificacion:  EXTORSION      ✅ correcto
confianza:      0.9            ✅ razonable
numero_emisor:  null           ❌ esperado: 987654321
monto:          500.0 PEN      ✅ correcto
plazo:          24 horas       ✅ correcto
cuenta_destino: 987654321      ❌ el mismo numero, en el campo equivocado
tipo_amenaza:   null           — el mensaje no describe una amenaza concreta
fecha_recepcion: null          — no visible en un mensaje de solo texto
```

**Hallazgo:** el function calling nativo de Gemma 4 (A.1.4) **funciona de punta
a punta** — no es un simulacro, el modelo respeta el esquema declarado y
`ToolChoice.required` fuerza una respuesta estructurada real.

**Bug real encontrado:** en pagos por Yape/Plin el número de teléfono cumple
dos roles a la vez (identifica al remitente *y* es el destino del depósito).
El prompt de trabajo no distinguía ese caso, y el modelo puso el número solo en
`cuenta_destino`, dejando `numero_emisor` vacío. Esto hay que corregirlo en
`prompts/extraccion.md` (tarea A.1.3, pendiente): instruir explícitamente que
si el remitente pide el pago al mismo número desde el que escribe, el dato va
en **ambos** campos.

#### Intentos 4 y 5 — reapertura sin recompilar + dos casos más del dataset

Tras cerrar la app desde el selector de recientes, se reabrió con
`adb shell am start` (sin volver a compilar, mismo APK release ya instalado) y
se repitieron dos casos más del dataset. Dato aparte interesante: la segunda
carga del modelo tomó **3 s** en vez de 21 — el plugin deja archivos
serializados en `/data/user/0/com.unicoders.cupo_cero/files/` de la corrida
anterior (visto ya en el log del intento 2) y los reutiliza si siguen ahí. Con
eso, un cierre accidental de la app en plena demo se recupera casi al
instante, no hay que esperar de nuevo los ~20 s completos.

**Caso M02** (cuenta bancaria explícita, sin número de teléfono de por medio):

```
clasificacion:  EXTORSION                ✅
confianza:      0.9                      ✅
numero_emisor:  null                     ✅ correcto, el mensaje no da numero
monto:          500.0 PEN                ✅
plazo:          el viernes               ✅
cuenta_destino: BCP 19112345678055       ✅ correcto, sin ambiguedad
tipo_amenaza:   null                     — amenaza implicita, no descrita
fecha_recepcion: null                    —
```
Tiempo: 82 s. **Todos los campos correctos.** Confirma que el bug de M01 es
específico del caso "el mismo número sirve para dos cosas" (Yape/Plin), no un
problema general del extractor: en cuanto el dato es inequívocamente una
cuenta bancaria, sale limpio.

**Caso M03** (monto escrito en letras, tono administrativo sin amenaza explícita):

```
clasificacion:  NO_CONCLUYENTE           ⚠️ esperado: EXTORSION
confianza:      0.5                      (justo en el punto de indecision)
monto:          1500.0 PEN               ✅ convirtio "mil quinientos" -> 1500
plazo:          el primer lunes de cada mes   ✅
```
Tiempo: 67 s. La conversión de texto a número volvió a salir perfecta. La
clasificación dudó — razonable dado que el mensaje usa un tono casi
administrativo (*"aporte de seguridad"*) sin amenaza agresiva ni urgencia, que
es justo por lo que este caso está marcado `dificultad: media` en el dataset.
Es la regla de oro funcionando (*"ante la duda, NO_CONCLUYENTE"*) pero también
señala que el prompt de clasificación necesita más criterio para reconocer
cupos disfrazados de "aporte" o "cuota".

#### Tiempos de análisis observados (4 corridas, todas con CPU forzada)

| Caso | Tiempo | Nota |
|---|---|---|
| M01 (1ª vez) | 102 s | primera corrida tras cargar el modelo |
| M01 (2ª vez, misma sesión de app) | 77 s | "calentado" |
| M02 | 82 s | |
| M03 | 67 s | el más cercano al límite |

Todos por encima de los 60 s de RNF-13, pero con tendencia a la baja según se
reutilizan cachés internas del plugin. No se llegó a correr el dataset
completo (18 casos): con este ritmo (~70-100 s cada uno) son 20-30 minutos de
espera pasiva, y **3 casos ya alcanzaron para confirmar el patrón** — extracción
sólida, un bug puntual y localizado (Yape), clasificación floja en casos
ambiguos, tiempo siempre sobre el límite. Los 18 casos completos quedan para
cuando el prompt esté corregido (A.1.3), donde sí vale la pena medir la tasa de
acierto final para el writeup (A.2.3).

#### 🚨 Tensión sin resolver: RNF-13 vs. estabilidad

En este equipo específico, GPU cargaría más rápido pero **crashea por
memoria** al crear la sesión de chat; CPU **no crashea** pero se queda entre
**67 y 102 s** de análisis, siempre sobre el límite de 60 s. No hay todavía una
configuración que cumpla las dos cosas a la vez en un gama de entrada de 4 GB.

Opciones para la siguiente iteración, sin descartar ninguna aún:

1. Reducir `maxTokens` (hoy 4096) para bajar la memoria reservada y permitir GPU
2. Probar en un segundo equipo con más RAM (6–8 GB) para separar "problema del
   modelo" de "problema de este teléfono específico"
3. Si nada de eso alcanza, este es el disparador real y medido para activar el
   protocolo de fallback de **A.1.2** — con datos en mano, no como hipótesis

**Estado:** el núcleo de extracción **funciona y se verificó en hardware real**
en 4 casos. Pendiente: corregir el cruce numero_emisor/cuenta_destino y afinar
la clasificación de casos ambiguos en el prompt (A.1.3), resolver la tensión
RNF-13, y correr los 18 casos completos del dataset una vez corregido (A.2.3).

---

### A.1.3 y A.1.5 — Prompts de extracción y clasificación ✅

**Archivos creados**

| Archivo | Qué es |
|---|---|
| [`prompts/extraccion.md`](../prompts/extraccion.md) | Reglas de los 6 campos, documentadas con el porqué de cada una |
| [`prompts/clasificacion.md`](../prompts/clasificacion.md) | Criterio para las 4 categorías, con la tabla del caso que motivó la reescritura |
| [`app/lib/gemma/prompts.dart`](../app/lib/gemma/prompts.dart) | Copia ejecutable de los dos `.md` de arriba |
| [`app/test/prompts_sincronizados_test.dart`](../app/test/prompts_sincronizados_test.dart) | 9 tests: compara `.md` vs `.dart` carácter por carácter, más 7 que protegen reglas concretas |

`prompts/extraccion.md` y `prompts/clasificacion.md` estaban vacíos desde el
inicio del proyecto; el prompt de trabajo vivía incrustado en
`gemma_service.dart`. Ahora es al revés: los `.md` son la fuente, `prompts.dart`
es su copia ejecutable, y `gemma_service.dart` solo importa `instruccionSistema`.

#### Por qué existe el test de sincronización

El repositorio es público y se usa para validar la autenticidad del proyecto —
un juez va a abrir `prompts/*.md` y va a asumir que eso es lo que corre en el
teléfono. Si el `.md` y el `.dart` se desincronizan, el repositorio pasa a
afirmar algo falso, que es causal de descalificación. El test lee los dos `.md`
del disco (entre marcadores `<!-- PROMPT:INICIO -->` / `<!-- PROMPT:FIN -->`,
invisibles al renderizar markdown) y falla si no coinciden con las constantes de
Dart.

#### Los dos arreglos, motivados por los casos reales de la prueba anterior

**Regla 3 de extracción (Yape/Plin):** en el caso `M01` el modelo había puesto el
número de Yape solo en `cuenta_destino`, dejando `numero_emisor` vacío. La regla
nueva dice explícitamente que un mismo número puede llenar los dos campos a la
vez, y la aclaración se repitió en la *descripción* de cada campo del esquema de
la herramienta (`gemma_service.dart`), no solo en el texto de sistema, porque esa
descripción es lo que el modelo lee justo al llenar ese campo puntual.

**Criterio de "cupo disfrazado" en clasificación:** el caso `M03`
(*"aporte de seguridad", S/1500, "el encargado de la zona"*) había salido
`NO_CONCLUYENTE` porque se parece a `M17` (*"cuota de seguridad", S/20, "el
comité vecinal", para un vigilante*), que sí debe serlo. En vez de pedirle al
modelo "sé más agresivo clasificando", se le dieron las señales concretas que
distinguen a los dos: quién cobra (autoridad no otorgada vs. institución
identificable), el monto (desproporcionado vs. proporcional a algo concreto), y
si el mensaje deja una vía de diálogo abierta.

#### Verificación en dispositivo — antes/después, mismo caso

Primer intento de reinstalar (`flutter install --release`) **no recompiló de
verdad**: el APK instalado seguía teniendo el prompt viejo, algo que solo se
detectó comparando el timestamp del APK contra el de los archivos fuente y
buscando el texto nuevo con `strings` sobre el `.apk`. Dos pruebas se corrieron
por error contra el prompt anterior antes de notarlo. Se resolvió con
`flutter clean` + `flutter build apk --release` + `adb install -r` directo, y
verificando con `strings build/.../app-release.apk | grep "REGLA 3"` **antes**
de instalar, no después.

> ⚠️ **Lección para el equipo:** no asumir que un build fue exitoso solo porque
> el comando no dio error. `flutter install` puede reinstalar un APK
> desactualizado sin recompilar. Ante cualquier cambio de prompt o de lógica de
> Gemma, verificar con `strings <apk> | grep "<texto nuevo>"` antes de dar la
> prueba por válida — sobre todo el día de la demo, donde no va a haber tiempo
> de repetir una prueba fallida sin saber la causa.

Con el prompt confirmado en el APK, se repitieron los mismos dos casos:

| Caso | Campo | Antes | Después |
|---|---|---|---|
| M01 | `numero_emisor` | `null` ❌ | `987654321` ✅ |
| M01 | `cuenta_destino` | `987654321` ✅ | `987654321` ✅ |
| M03 | `clasificacion` | `NO_CONCLUYENTE` ❌ | `EXTORSION` ✅ |
| M03 | `confianza` | `0.5` | `0.9` |

Los dos arreglos funcionaron según lo esperado.

**Efecto secundario, no buscado:** el tiempo de análisis subió a **~122-123 s**
en ambos casos, contra los 67-102 s de antes. El prompt nuevo es
considerablemente más largo (las reglas de clasificación traen ejemplos y una
tabla de señales), y más texto de instrucción cuesta más tokens de contexto
antes de generar la respuesta. Se ganó precisión, se perdió margen sobre
RNF-13 — el trade-off queda medido, no es una sorpresa oculta para el pitch.

**Requerimientos que toca:** RF-08, RF-09, RF-12, RF-19. Cumple la exigencia de
`AGENTS.md` de que los prompts vivan versionados y comentados en `/prompts/`.

**Estado:** completo y verificado en dispositivo real (2 de 2 correcciones
confirmadas). Pendiente: la tensión RNF-13 empeoró con este cambio y sigue sin
resolverse; correr el dataset completo de 18 casos con el prompt definitivo
para la tasa de acierto del writeup (A.2.3).

---

### Experimento descartado — acortar el prompt para cumplir RNF-13 ❌

**Hipótesis:** los ~122 s de análisis se deben a que el prompt de sistema es
largo (816 palabras), y recortarlo bajaría el tiempo hacia los 60 s de RNF-13.

**Qué se hizo:** se reescribieron los dos prompts a **436 palabras** (−47 %),
quitando prosa explicativa y ejemplos pero **conservando literalmente** las dos
reglas que habían arreglado `M01` (Yape) y `M03` (cupo disfrazado). Se verificó
con `strings` sobre el `.apk` que el texto recortado estuviera realmente dentro
antes de probar.

**Resultado — la hipótesis era falsa:**

| | Prompt largo (816 pal.) | Prompt recortado (436 pal.) |
|---|---|---|
| Tiempo de análisis (M01) | 123 s | **121 s** |
| `numero_emisor` (M01) | `987654321` ✅ | `null` ❌ |

Recortar el prompt a la mitad ahorró **2 segundos** — dentro del ruido de
medición entre corridas — y **costó la regresión** del bug de Yape: la regla
seguía ahí, pero en su versión condensada dejó de tener efecto sobre el modelo.

**Conclusión:** los ~120 s los domina la inferencia en CPU del modelo, no la
cantidad de texto de instrucción. La longitud del prompt no es una palanca de
velocidad, y sí lo es de precisión: la redacción extendida estaba haciendo
trabajo real.

**Qué se hizo después:** se revirtió a la versión larga y se reinstaló. La
advertencia quedó escrita en el encabezado de
[`prompts.dart`](../app/lib/gemma/prompts.dart) para que nadie del equipo repita
el intento bajo presión de tiempo el día del evento.

**Efecto colateral útil:** al revertir, dos tests de contenido fallaron por
detalles de formato (una palabra en minúscula, una frase partida por un salto de
línea). Se reescribieron para comparar sobre texto **normalizado** (mayúsculas,
espacios colapsados), de modo que verifiquen que la regla existe y no cómo está
redactada. Un test atado a la frase exacta se rompe en cada ajuste de prompt sin
que se haya perdido nada.

**Palancas que quedan sin probar para RNF-13:**

1. Bajar `maxTokens` (hoy 4096) — reduce la memoria reservada del contexto, y de
   paso podría volver viable el backend GPU
2. Backend GPU, que carga más rápido pero hoy crashea por memoria en 4 GB
3. Un equipo con más RAM, para separar "límite del modelo" de "límite de este
   teléfono"
4. Activar el protocolo de fallback de **A.1.2**, ahora sí con datos medidos

---

## Carril B — App móvil ciudadana · Responsable: Jeanpier

### B.1 — Las cuatro pantallas del flujo ciudadano ✅

**Archivos creados**

| Archivo | Qué es |
|---|---|
| [`app/lib/ui/tema.dart`](../app/lib/ui/tema.dart) | Sistema de diseño: paleta, escala tipográfica, ritmo de espaciado |
| [`app/lib/ui/componentes.dart`](../app/lib/ui/componentes.dart) | Botones, tarjeta, aviso, nota de privacidad, indicador de paso |
| [`app/lib/pantallas/inicio.dart`](../app/lib/pantallas/inicio.dart) | Pantalla 1 — un solo botón dominante |
| [`app/lib/pantallas/captura.dart`](../app/lib/pantallas/captura.dart) | Pantalla 2 — adjuntar captura (RF-05) o pegar texto (RF-06) |
| [`app/lib/pantallas/analizando.dart`](../app/lib/pantallas/analizando.dart) | Pantalla de espera (RF-10) |
| [`app/lib/pantallas/revision.dart`](../app/lib/pantallas/revision.dart) | Pantalla 3 — los 6 campos editables (RF-11) |
| [`app/lib/pantallas/decision.dart`](../app/lib/pantallas/decision.dart) | Pantalla 4 — las 3 rutas excluyentes (RF-13) |

> ℹ️ La carpeta `template/` con el prototipo de Stitch había sido borrada del
> árbol de trabajo. Se recuperó del commit `f45b298` con
> `git checkout f45b298 -- template/` antes de diseñar nada, para no reinventar
> un sistema visual que ya estaba pensado.

#### Lo que se tomó del prototipo de Stitch

El archivo `institutional_trust/DESIGN.md` del prototipo trae un sistema de
diseño completo y bien argumentado. Se tradujo a Dart en lugar de improvisar
uno nuevo. Su tesis:

> *"El objetivo emocional es calma bajo presión. La interfaz debe sentirse como
> la extensión digital de una oficina pública de confianza: sólida,
> transparente y no amenazante."*

| Decisión | Valor | Razón que da el prototipo |
|---|---|---|
| Azul institucional | `#1A237E` | Evoca autoridad estatal |
| **Ámbar en vez de rojo** | `#FFB300` | *"Reemplaza al rojo para no disparar pánico"* |
| Fondo hueso | `#F9F9F9` | Reduce el brillo de pantalla |
| Cuerpo 18–20 px | Inter | Cambios de visión asociados a la edad |
| Táctil ≥ 56 px | — | Destreza manual del público objetivo |
| Borde en vez de sombra | 1 px | *"Contenedor sin parecer app de redes sociales"* |

La decisión del **ámbar** es la regla no negociable #7 de `AGENTS.md` convertida
en color. Se llevó hasta el final: incluso el `error` del `ColorScheme` de
Flutter es ámbar, para que si el framework pinta algo de error por su cuenta no
rompa la regla.

#### Lo que se cambió respecto del prototipo, y por qué

**La pantalla de espera.** Stitch la diseñó con `setTimeout(3000)`: tres
segundos y un spinner. En el dispositivo medimos **122 s con texto y 207 s con
imagen**. Un spinner girando dos minutos sin decir nada se lee como "se colgó",
y esa persona cierra la app justo antes de obtener su denuncia.

La pantalla nueva:
1. **Declara la duración antes de que empiece la espera** — una expectativa
   declarada convierte la lentitud en normalidad.
2. **Muestra un cronómetro que avanza** — es la diferencia entre "se colgó" y
   "está trabajando".
3. **La barra se detiene en 95 %** y nunca llega al final sola. Una barra que se
   completa y sigue esperando es peor que ninguna barra.
4. **Usa el tiempo muerto para explicar el producto**: *"Tarda porque el
   análisis ocurre dentro de tu teléfono, sin enviar nada por internet."*
5. **`PopScope(canPop: false)`** — salir a mitad del análisis dejaría al modelo
   trabajando sin nadie que reciba el resultado.

#### Decisiones de redacción que vienen de requerimientos

- Un campo sin dato dice **"No aparece en el mensaje"**, no un guión ni un
  espacio vacío. Es la regla de no inventar datos hecha visible: el sistema
  declara lo que no encontró.
- Cada campo de la revisión dice **"del que envió el mensaje"** (RF-12), para
  que no quede duda de que los datos son del extorsionador y no del usuario.
- `NO_CONCLUYENTE` se presenta como *"No se pudo determinar... puedes continuar
  igual"*, no como un fallo. El sistema está autorizado a no saber (RF-09).
- Las tres rutas **declaran qué sale del teléfono**: *"No sale nada de tu
  teléfono"* en guardar y denunciar, *"Salen 6 datos, sin tu nombre ni el
  mensaje"* en aportar — esta última en ámbar, por ser la única que cruza la
  frontera. La arquitectura del sistema, visible sin explicarla.
- Los botones de las tres rutas **avisan que la acción no está implementada**
  en vez de simular que ocurrió. Son las fases B.2 y C.1. Una pantalla que finge
  guardar algo es el tipo de afirmación falsa que la competencia sanciona.

#### Accesibilidad

- Escala de texto acotada entre 1,0 y 1,6: se impide **achicar** la letra por
  debajo de lo que el público puede leer, pero se permite agrandarla, porque
  quien subió el tamaño de fuente del sistema lo hizo porque lo necesita.
- `Semantics` en los botones y en las tarjetas de ruta, para lectores de
  pantalla.
- Cifras del cronómetro con `FontFeature.tabularFigures()`, para que el número
  no baile mientras avanza.

#### Verificación

```
flutter analyze          ->  No issues found!
flutter test             ->  26/26 All tests passed!
flutter build apk        ->  Built app-release.apk (140.7 MB)
strings <apk> | grep     ->  contiene los textos de las pantallas nuevas
```

**Requerimientos que toca:** RF-05, RF-06, RF-10, RF-11, RF-12, RF-13, RF-19,
RNF-07 a RNF-12.

**Estado:** las cuatro pantallas están construidas y cableadas al
`GemmaService`. El flujo va de Inicio → Captura → Análisis → Revisión →
Decisión. Pendiente: las tres acciones finales (guardar cifrado, PDF de
denuncia, aporte anónimo) son B.2 y C.1.

---

### B.2 — PDF de denuncia, sellado de evidencia y aporte anónimo ✅

**Archivos creados**

| Archivo | Qué es |
|---|---|
| [`app/lib/denuncia/documento_denuncia.dart`](../app/lib/denuncia/documento_denuncia.dart) | Genera el PDF con las 6 secciones (RF-15) |
| [`app/lib/denuncia/evidencia.dart`](../app/lib/denuncia/evidencia.dart) | Hash SHA-256 + marca temporal (RF-16) |
| [`app/lib/aporte/aporte_anonimo.dart`](../app/lib/aporte/aporte_anonimo.dart) | El payload de 6 campos (RF-20, RF-21) |
| [`app/lib/pantallas/denuncia_lista.dart`](../app/lib/pantallas/denuncia_lista.dart) | Vista previa, descargar, compartir (RF-17) |
| [`app/lib/pantallas/confirmar_aporte.dart`](../app/lib/pantallas/confirmar_aporte.dart) | Confirmación con los 6 datos a la vista |
| [`app/test/denuncia_test.dart`](../app/test/denuncia_test.dart) | 18 tests del PDF, hashes y payload |

**Dependencias:** `pdf`, `printing`, `crypto`.

#### La tensión legal, resuelta según `FORMATO_DENUNCIA.md`

El Art. 328 del NCPP exige la identidad del denunciante; RF-01 prohíbe pedirla.
El PDF genera **líneas en blanco** para nombre, DNI y domicilio, con la
indicación *"Complete estos datos a mano antes de presentar la denuncia"*. No
existe ningún campo de texto en toda la app que pida datos personales, así que
la afirmación *"el sistema no captura datos personales en ningún momento"* es
literalmente cierta.

#### La regla de no inventar, aplicada a la redacción

La narración de hechos se arma frase por frase y **cada frase solo existe si su
dato existe**. Un `null` no produce un hueco ni un relleno: produce una oración
más corta, o una que declara explícitamente que el dato no aparece en el
mensaje.

Lo mismo en los fundamentos de derecho: `NO_CONCLUYENTE` **no cita ningún
artículo del Código Penal**; escribe *"calificación jurídica reservada al
Ministerio Público"*. Un sistema que no pudo determinar qué delito es no
debería elegir uno por su cuenta.

#### Cambio de diseño: las rutas dejaron de ser excluyentes

**El problema:** con tres rutas excluyentes, quien genera su denuncia nunca
aporta, y el mapa distrital se queda vacío para siempre — que es justamente el
problema que el proyecto quiere resolver.

**Lo que se descartó:** enviar el aporte automáticamente al generar el PDF.
Rompe la regla no negociable #2 (*"no hay envío automático"*) y RF-14, y
desarma el argumento #2 del pitch.

**Lo que se hizo:** generar la denuncia es la acción dominante, y el aporte se
ofrece **después**, cuando la persona ya obtuvo lo que vino a buscar. La
pantalla de confirmación muestra **los seis campos con sus valores reales**
antes de decidir — nadie debería tener que confiar en una promesa sobre qué se
envía cuando se le puede mostrar. El opt-in explícito queda intacto y deja de
ser una elección contra la denuncia.

El distrito se pregunta ahí, en el momento del aporte, y no antes: es el único
dato que la app pide, y es una celda de distrito, nunca una coordenada
(RNF-04). La app no consulta el GPS.

**Requerimientos:** RF-15, RF-16, RF-17, RF-19, RF-20, RF-21, RNF-04, RNF-06.

---

### B.2 (continuación) — Guardado cifrado e historial ✅

**Archivos creados**

| Archivo | Qué es |
|---|---|
| [`app/lib/reportes/reporte.dart`](../app/lib/reportes/reporte.dart) | Modelo de un caso guardado |
| [`app/lib/reportes/repositorio_reportes.dart`](../app/lib/reportes/repositorio_reportes.dart) | Almacén cifrado (RNF-17) |
| [`app/lib/pantallas/mis_reportes.dart`](../app/lib/pantallas/mis_reportes.dart) | Historial con fecha, tipo, monto y estado (RF-18) |
| `app/android/.../res/xml/reglas_de_extraccion.xml` | Excluye todo de copias de seguridad |
| [`app/test/reporte_test.dart`](../app/test/reporte_test.dart) | 13 tests de persistencia y estado |

**Dependencia:** `flutter_secure_storage`.

#### Cifrado real, y una corrección de documentación

En Android el paquete cifra cada valor con AES y guarda la llave en el
**Android Keystore**, respaldado por hardware donde existe. La llave no está en
el código ni en el APK y no se puede extraer del dispositivo.

> ⚠️ El analizador detectó que `encryptedSharedPreferences` **está deprecado**:
> Google descontinuó la librería Jetpack Security y el paquete pasó a usar sus
> propios cifradores. El comentario del archivo afirmaba lo primero, así que se
> corrigió. Documentación equivocada sobre el cifrado es peor que no tenerla.

#### Nada sale del teléfono, tampoco por la puerta de atrás

```xml
android:allowBackup="false"
android:dataExtractionRules="@xml/reglas_de_extraccion"
```

Excluyen **todo** de las copias en la nube y de la transferencia entre equipos.
Los reportes guardados contienen evidencia de un delito que la víctima puede no
haber denunciado; sacarlos del teléfono, aunque sea hacia su propia copia de
seguridad, crearía una segunda ubicación con ese material fuera de control.

Verificado sobre el APK de release:

```
aapt dump permissions  ->  sigue SIN android.permission.INTERNET
aapt dump xmltree      ->  android:allowBackup = 0x0 (falso)
```

Las cuatro dependencias nuevas (`pdf`, `printing`, `crypto`,
`flutter_secure_storage`) **no agregaron el permiso de INTERNET**.

#### El estado dejó de ser una etiqueta única

Como denunciar y aportar ya no son excluyentes, un caso puede ser las dos
cosas. El estado no es un valor sino dos hechos independientes:

| Hizo | Muestra |
|---|---|
| Nada | Guardado |
| Generó el PDF | Denunciado |
| Aportó | Aportado |
| Ambas | Denunciado y aportado |

Generar la denuncia **guarda el caso automáticamente**: si alguien vuelve a
buscarlo, tiene que estar. Y entrar a un caso desde el historial trabaja sobre
ese mismo caso en vez de crear uno nuevo, para no duplicar entradas.

#### Lo que sigue sin fingir

El botón de enviar el aporte avisa que el canal no está conectado, y el caso
**no** se marca como "Aportado" si el envío no ocurrió. La imagen original
tampoco se copia a ningún almacén de la app: se conserva su huella SHA-256, no
el archivo.

**Verificación:** `flutter analyze` limpio, **54/54 tests**, APK compilado e
instalado.

**Requerimientos:** RF-18, RNF-17.

**Estado:** el flujo ciudadano está completo de punta a punta. Lo único que
falta para cerrar el círculo es el endpoint de Cloud Run (C.1) y el panel
CODISEC (C.2).

---

### B.3 — Identidad visual, trazabilidad y canal DIRINCRI ✅

**Archivos creados**

| Archivo | Qué es |
|---|---|
| `app/assets/logo_solo.png` · `logo_con_letras.png` | El logotipo, el mismo archivo que usa el panel web |
| [`app/lib/ui/formatos.dart`](../app/lib/ui/formatos.dart) | Fechas, cifras y nombres de clasificación, en un solo lugar |
| [`app/lib/denuncia/canal_dirincri.dart`](../app/lib/denuncia/canal_dirincri.dart) | Abre WhatsApp con el mensaje redactado |
| [`app/lib/pantallas/detalle_reporte.dart`](../app/lib/pantallas/detalle_reporte.dart) | Ficha de un caso guardado |

**Dependencia nueva:** `url_launcher ^6.3.1`.

#### La interfaz se alineó al logotipo

`Paleta.primario` pasó de `#1A237E` a `#12297E` —el azul marino del escudo— y se
agregó `Paleta.acento` (`#0B63E8`), el azul brillante de la palabra "Cero". El
acento se reserva para el filamento de la barra superior, el degradado de la
portada y el punto activo del historial: **nunca para el botón primario**, que
sigue siendo un bloque sólido, porque el contraste de un solo botón dominante es
lo que sostiene RNF-08.

El `Icons.shield` genérico de la barra superior se reemplazó por el archivo real
de marca. La app y el panel ahora se ven como el mismo producto porque cargan el
mismo PNG, no porque alguien eligió un icono parecido.

> 📌 **Pendiente declarado:** el icono de lanzador de Android sigue siendo el de
> Flutter por defecto (`@mipmap/ic_launcher`). Reemplazarlo pide generar el PNG
> en cinco densidades, y en esta máquina no hay ninguna librería de imágenes
> instalada para redimensionar.

#### Guardar dejó de ser irreversible, y borrar dejó de ser fácil

El historial tenía un icono de papelera en cada fila que borraba de verdad tras
un diálogo. Un reporte guardado es evidencia de un delito que la víctima puede
no haber denunciado: un toque accidental no debería poder destruirla.

Ahora hay tres bandejas y un evento por cada cosa que le pasa a un caso:

| Gesto | Qué hace | Reversible |
|---|---|---|
| Deshacer el guardado | Borra el caso recién guardado | — (es el deshacer) |
| Archivar | Lo saca de la vista principal | Sí |
| Enviar a la papelera | Lo aparta sin borrarlo | Sí |
| Borrar para siempre | Borra de verdad | No, y solo desde la papelera |

**Deshacer agrega un evento, nunca borra el anterior.** El historial de la ficha
muestra la secuencia completa, incluidos los arrepentimientos, porque de eso se
trata la trazabilidad.

**Tres decisiones que valen el porqué:**

1. **"Deshacer el guardado" desaparece si el caso ya se denunció o se aportó.**
   Borrarlo entero dejaría a la persona sin registro de algo que sí ocurrió. A
   partir de ahí lo que se ofrece es archivar o papelera.
2. **Deshacer la denuncia no borra el PDF descargado, y el diálogo lo dice.** Ese
   archivo salió de la app; afirmar que se recupera sería mentir.
3. **No existe "deshacer el aporte".** El aporte ya llegó al servidor y allá no
   hay identificador que permita encontrarlo de vuelta —esa es exactamente la
   propiedad que lo vuelve anónimo—. Un deshacer que no puede cumplirse sería una
   promesa falsa justo donde más importa la confianza.

#### El canal de WhatsApp a la DIRINCRI

Tras generar el PDF aparece un botón que abre WhatsApp con el mensaje escrito y
el número puesto. **La app no envía nada**: quien toca "Enviar" es la persona,
desde su cuenta. El texto precargado es genérico a propósito —sin monto, sin
número del extorsionador, sin fecha—, porque un mensaje precargado con datos del
caso sacaría información del teléfono sin una confirmación específica para eso.
El PDF lo adjunta la persona si quiere, con el archivo que ya descargó.

> ⚠️ **La DIRINCRI no tiene hoy un canal de WhatsApp.** Lo que se implementó es
> la vía técnica para que exista. Mientras tanto el número es de pruebas
> (`958377113`, del equipo) y **la pantalla lo declara con un aviso permanente**.
> Presentarlo como la línea oficial de la policía sería información falsa, y peor
> aún, alguien podría mandar su denuncia a un destinatario que no la va a
> atender. El número se cambia al compilar, sin tocar código, y el aviso
> desaparece solo:
>
> ```
> flutter build apk --release --dart-define=DIRINCRI_WHATSAPP=51...
> ```

`url_launcher` **no agrega ningún permiso**; sí necesita un `<queries>` en el
manifest, porque desde Android 11 una app no puede ni preguntar si otra existe.
Verificado sobre el APK: las únicas `uses-permission` siguen siendo INTERNET y
las cuatro que ya traía el stack de LiteRT-LM, y `allowBackup` sigue en falso.

#### La ficha del caso

Entrar a un reporte del historial era un callejón sin salida. Ahora la ficha
ofrece las dos acciones completas sobre el caso ya guardado —generar el PDF y
enviar el aporte— sin volver a analizar nada. Un caso guardado "por si acaso" en
marzo puede necesitar su denuncia en mayo, y quien no aportó en su momento puede
querer hacerlo cuando se entera de que a un vecino le pasó lo mismo.

**Verificación:** `flutter analyze` limpio · **85/85 tests** (13 nuevos de
bandejas, deshacer y compatibilidad con reportes de la versión anterior) ·
`flutter build apk --release` → 144,8 MB, con los assets y el número dentro.

> 🔧 **Arreglo colateral:** `prompts_sincronizados_test.dart` fallaba en Windows
> desde antes de este cambio. Git deja los `.md` con CRLF y las constantes de
> `prompts.dart` usan LF, así que la comparación fallaba por el final de línea y
> no por el contenido. Un guardián que falla siempre deja de vigilar, porque se
> ignora. Se normaliza el CRLF antes de comparar.

---

## Carril C — Backend y Panel · Responsable: Renato

### C.1 — Canal de aporte anónimo ✅

**Desplegado:** `https://cupo-cero-api-44876315078.southamerica-west1.run.app`
(región **southamerica-west1**, Santiago — sostiene la regla no negociable #8,
sin flujo transfronterizo, D.S. 016-2024-JUS).

| Archivo | Qué es |
|---|---|
| [`backend/schemas.py`](../backend/schemas.py) | El contrato. `extra="forbid"` es la garantía de privacidad |
| [`backend/main.py`](../backend/main.py) | Endpoint de aporte + rutas de lectura del panel |
| [`backend/test_schemas.py`](../backend/test_schemas.py) | 38 tests del contrato |
| [`backend/test_endpoint.py`](../backend/test_endpoint.py) | 23 tests sobre HTTP real |
| [`backend/test_panel.py`](../backend/test_panel.py) | 22 tests del k-anonimato y el filtro |
| [`backend/sembrar.py`](../backend/sembrar.py) | Carga y limpieza de datos sintéticos |
| [`app/lib/aporte/aporte_service.dart`](../app/lib/aporte/aporte_service.dart) | **El único archivo de la app que hace red** |

#### Lo que se endureció

El endpoint ya rechazaba campos extra. Se agregó: modalidad y rango como listas
cerradas, validación de que la fecha **exista** de verdad (`2026-02-31` pasaba
antes) y que no sea futura, saneamiento del sector para que no sirva de vector
de inyección hacia el panel, límite de tasa por origen (RNF-19) y CORS.

> ⚠️ **Limitación declarada:** el contador del límite de tasa vive en la memoria
> de cada instancia de Cloud Run. Con varias instancias el límite efectivo se
> multiplica y se reinicia en cada despliegue. Frena el abuso casual, no a un
> atacante decidido. Un límite serio necesitaría un contador compartido.

#### El permiso de INTERNET, y qué cambió en el argumento del pitch

Hasta esta fase el APK **no declaraba `android.permission.INTERNET`**, y esa
ausencia era el argumento más fuerte de privacidad. El aporte necesita red, así
que el permiso se agregó y **ese argumento ya no está disponible**. Se
actualizaron el manifest, el README de la app y los comentarios para que nadie
lo repita por costumbre: decirlo ahora sería información falsa.

La garantía se apoya en cuatro cosas verificables:

1. **El análisis funciona en modo avión** (RNF-14). Sigue siendo la prueba que
   no admite discusión.
2. **Toda la red cabe en un archivo**: `grep -rn "package:http" lib/` devuelve
   uno solo.
3. **Ese archivo solo acepta seis campos** — recibe un `AporteAnonimo`, no
   texto ni bytes.
4. **El servidor rechaza el resto** — 83 tests, incluidos los que intentan
   enviar el mensaje, la imagen, el número en claro y el UID.

Se agregó además un **test estructural** que falla si cualquier archivo de
`lib/` distinto de `aporte_service.dart` importa un cliente HTTP. Antes esa
regla dependía de que alguien la recordara.

---

### C.2 — Panel CODISEC ✅

**Desplegado:** https://cupo-cero-hackathon.web.app · credencial `codisec2026`

| Archivo | Qué es |
|---|---|
| `panel/index.html` + `acceso.js` | Pantalla de acceso |
| `panel/panel.html` + `panel.js` | Tablero |
| `panel/comun.js` | Centroides de distrito y vocabulario compartido |
| `panel/estilos.css` | Mismo sistema de diseño que la app |
| [`data/generar_sinteticos.py`](../data/generar_sinteticos.py) | Genera los 150 reportes de demostración |

#### El k-anonimato se aplica en el servidor, no en el navegador

Es la decisión de arquitectura más importante del panel. Si la página leyera
Firestore directamente, el navegador recibiría **todos** los reportes y el
filtro sería decorativo: bastaría abrir las herramientas de desarrollo para ver
los que se supone ocultos. Aplicándolo en el servidor, los sectores por debajo
del umbral **nunca salen de la nube**.

Hay un test que lo verifica comprobando que el nombre del sector oculto no
aparezca ni siquiera en el cuerpo de la respuesta.

Las coordenadas tampoco existen del lado del servidor: el aporte solo trae el
nombre del distrito (RNF-04), y el mapa lo traduce a un punto usando una tabla
pública de centroides que vive en el navegador.

#### Dos correcciones tras la primera revisión

**1. El filtro por municipalidad era cosmético.** El `select` de acceso solo
cambiaba el título de la cabecera y el centro del mapa: `/metricas` y
`/patrones` nunca recibían el distrito, así que un comité de Independencia veía
las cifras de todo Lima. Ahora ambas rutas aceptan `?sector=`.

| | Antes | Ahora |
|---|---|---|
| Métricas | Todo Lima | Solo el distrito propio |
| Patrones | Todos | Solo los que **tocan** el distrito |
| Mapa | Plano | El distrito propio resaltado, el resto atenuado |

El mapa mantiene todo Lima a propósito: un comité también necesita ver si la
presión viene del distrito vecino, y ese contexto se pierde dibujando un solo
círculo.

Al filtrar patrones **no se recorta** la lista de distritos donde además opera
cada número, ni su conteo de repeticiones. Esa es justamente la información que
una municipalidad no puede obtener por su cuenta —que el número que extorsiona
en su jurisdicción opera también en otras seis— y recortarla vaciaría la
función de sentido.

**Riesgo que introdujo el filtro, y cómo se cerró:** pedir `?sector=X` para un
distrito con dos reportes habría devuelto "dos reportes", esquivando el umbral
por la puerta de atrás. El servidor responde `datos_suficientes: false` sin
ninguna cifra, y el panel explica por qué en vez de mostrar guiones.

**2. El acceso estaba en la misma página que el tablero**, mostrándose y
ocultándose con `hidden`. Ahora son dos páginas, con la municipalidad en
`sessionStorage`.

> ⚠️ **Sigue sin ser autenticación real.** La credencial se compara en el
> navegador, así que con las herramientas de desarrollo se puede saltar. Es
> aceptable para datos agregados y sintéticos en una demostración, y la propia
> pantalla lo declara. Producción necesitaría un proveedor de identidad y que
> las rutas de lectura exijan token.

#### Datos sintéticos, declarados como tales

150 reportes generados con distribución realista según las fuentes públicas
(SJL 24, Ate 18, Cercado 15, Callao 13). La semilla está fija: el archivo es
idéntico en cualquier máquina.

Cada registro sembrado lleva `sintetico: true`, y el panel muestra
**"150 sintéticos · N recibidos en vivo"** por separado. Presentar datos
simulados como reales es la causal de descalificación por información falsa.

**4 sectores caen bajo el umbral**, así que el momento de demostración de RF-31
es real y no está montado.

#### Verificación en producción

```
/metricas?sector=Independencia  ->  5 reportes (4 sintéticos + 1 real)
/metricas                       ->  152 reportes
/metricas?sector=Miraflores     ->  datos_suficientes: false, todo null
```

Ese `1 real` es un aporte enviado desde el celular: **la cadena completa
—teléfono → Cloud Run → Firestore → panel— está cerrada y verificada**.

**Requerimientos:** RF-20, RF-21, RF-22, RF-23, RF-24, RF-26, RF-28, RF-31,
RF-32, RNF-04, RNF-05, RNF-06, RNF-18, RNF-19, RNF-22.

**Pendiente:** autenticación real en el panel, límite de tasa con contador
compartido, filtros por fecha y modalidad (RF-25), exportación (RF-29, RF-30) y
alertas de modalidades emergentes (RF-27).

---

### C.3 — Los aportes reales entran al panel nuevo ✅

**Archivos creados**

| Archivo | Qué es |
|---|---|
| [`panel/src/services/apiAdapter.js`](../panel/src/services/apiAdapter.js) | Traduce las respuestas de Cloud Run a la estructura del frontend |
| [`panel/src/components/common/DataOriginBanner.jsx`](../panel/src/components/common/DataOriginBanner.jsx) | Declara cuántos datos son reales, sintéticos y ocultos |
| [`panel/src/components/common/OrigenChip.jsx`](../panel/src/components/common/OrigenChip.jsx) | Marca "Real" o "Demo" en cada fila |

**Modificados:** `backend/main.py` (ruta `/reportes`), `reportsService.js`,
`useMapReports.js`, `ReportsPage`, `HeatmapPage`, `ComplaintDetailModal`,
`PatternCard`, `PatternDetailModal`, `PatternInformeModal`, `AlertCard`,
`AlertDetailModal`.

#### El problema: el panel nuevo no veía los aportes

El panel se rehízo en React sobre `demoData.js`, y esa forma —puntos con
`lat`/`lng`, patrones con `denunciasVinculadas`— es la base del frontend. El
`reportsService` pedía `/mapa`, `/metricas` y `/patrones` y usaba la respuesta
**cruda**, que no tiene esa forma. Resultado: las pantallas de denuncias y de
alertas quedaban vacías aunque hubiera aportes reales en Firestore. Los seis
campos que salían de un teléfono llegaban a la nube y ahí se quedaban.

Segundo problema: era todo o nada. Con dos aportes reales el panel mostraba dos
aportes reales y nada más. En una demostración en vivo, el aporte que se acaba de
enviar desde el celular **reemplazaba** el tablero en vez de sumarse a él.

#### La solución: un adaptador, y mezcla en vez de reemplazo

`apiAdapter.js` convierte cada respuesta a la estructura del frontend, y
`reportsService` mezcla: primero lo real, después lo sintético, cada objeto
marcado con su `origen`. El aporte recién enviado aparece arriba de la lista y se
puede señalar con el dedo, y el tablero conserva cuerpo suficiente para que se
entienda para qué sirve.

#### La regla que gobierna el adaptador

**Un campo que el aporte no trae se devuelve `null`, nunca un valor plausible.**

Un aporte anónimo son seis campos. No trae el rubro del negocio, ni el monto
exacto, ni un alias, ni un nivel de confianza. `demoData.js` sí los tiene porque
los inventa a propósito y está declarado como sintético. Rellenar esos huecos en
el adaptador convertiría al panel en una fuente de información falsa **sobre
hechos reales**, que es la peor de las dos mitades.

Eso obligó a revisar las pantallas, que asumían que los campos siempre venían.
Lo que se encontró, y ya estaba fallando también para los datos sintéticos:

| Dónde | Decía | Ahora |
|---|---|---|
| Detalle de denuncia | `*** *** 4821`, cuenta `YAPE **** 7392` y alias "El Ingeniero", escritos fijos | "No se entrega al navegador" / "No forma parte del aporte" |
| Detalle de denuncia | Tres hitos de trazabilidad con horas fijas (09:42, 10:15, 11:30) y vinculación a `PTR-00892` | Un solo hito, el que sí ocurrió, más las notas del analista |
| Detalle de denuncia | "Rubro Afectado: Bodegas / Comercio Local" | El rubro que venga, o "No informado" |
| Tabla de denuncias | Riesgo por defecto "Alto" | "Sin evaluar" hasta que un analista lo evalúe |
| Mapa | "Monto Promedio Exigido: S/ 1 200" | "Rango de monto más frecuente" |
| Mapa | 147 reportes, +12 %, "frente a 131 la semana anterior", por defecto | Las cifras del servidor, o `—` |
| Patrones | "Confianza 85 %" por defecto | "Coincidencia exacta de hash" |

El caso del **monto promedio** es el más claro: no se puede calcular, porque el
monto exacto nunca sale del teléfono (RNF-06). Un promedio derivado de rangos
sería una cifra inventada con apariencia de estadística, y esa cifra terminaría
citada en un informe municipal.

#### La ubicación es el distrito, y se dice

El aporte trae el nombre del distrito y nada más: la app no consulta el GPS
(RNF-04). Para dibujarlo se usa el centroide, con la tabla pública que ya vivía
en el navegador. Todos los aportes reales de un distrito caen **exactamente en el
mismo punto**, y eso es correcto: es literalmente toda la precisión que existe.
Se descartó repartirlos con una dispersión aleatoria "para que se vea mejor" —
eso sería inventar ubicaciones. Van marcados con `ubicacionReferencial` y la
interfaz lo explica.

#### La ruta `/reportes` y una regla que cambió

Hasta ahora el backend no devolvía reportes individuales, y había un test que
exigía que `/reportes` **no existiera**. La bandeja de denuncias del panel
necesita una fila por caso para poder derivarla y asignarle un responsable, así
que la ruta se creó. El cambio se documentó en vez de hacerse en silencio:

- **El umbral se aplica igual.** Solo salen aportes de sectores que ya superan
  k=3. Un distrito con dos reportes no entrega sus dos filas, ni siquiera
  pidiéndolo con `?sector=`.
- **Los hashes no viajan al navegador.** SHA-256 sobre un número de nueve dígitos
  se recorre por fuerza bruta en minutos: un hash entregado al cliente es un
  número de teléfono entregado al cliente. La agrupación por número recurrente se
  sigue haciendo en el servidor, que solo publica doce caracteres enmascarados.
- **`recibido_en` tampoco viaja.** La hora exacta de llegada, cruzada con el
  sector, acerca demasiado a un caso concreto.

El test que exigía el 404 se reemplazó por otro que verifica lo que de verdad
importa: que `hash_numero`, `hash_cuenta` y `recibido_en` no aparezcan **ni
siquiera en el cuerpo** de la respuesta.

#### Alertas derivadas, sin motor inventado

El backend no tiene detección de anomalías y no se le fabricó una. Lo que sí se
puede afirmar sin inventar nada es que un mismo número operando en varios
distritos es material para derivar al Ministerio Público — y es la información
que una municipalidad no puede obtener por su cuenta. Se emite una alerta por
cada patrón que cruza distritos, con las cifras que la sustentan a la vista y
`confianza: null`. Si ningún patrón cruza distritos, no hay alertas reales, y eso
es un resultado, no un error.

#### Lo sintético va declarado en pantalla

Cada fila lleva un chip "Real" o "Demo", y la cabecera muestra tres cifras
separadas: aportes reales, casos sintéticos y **aportes ocultos por k-anonimato**.
El tercero importa: sin él, un comité podría leer un distrito vacío como "aquí no
pasa nada", cuando lo que el sistema está diciendo es "todavía no puedo mostrarlo
sin arriesgar a quien lo reportó".

**Verificación:** `pytest` → **88/88** (11 nuevos sobre el umbral en la ruta
nueva) · `npm run build` → compila.

**Requerimientos:** RF-22, RF-24, RF-26, RF-28, RF-31, RNF-04, RNF-05, RNF-06.

---
