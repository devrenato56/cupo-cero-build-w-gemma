# Cupo Cero — Plan de trabajo por fases y responsables

**Sprint de 1 día** · 01 de agosto de 2026 · ESAN University
**Equipo:** Leonel · Jeanpier · Renato

---

## 0. Reconciliación con el plan de 7 fases del documento de requerimientos

El documento original define 7 fases secuenciales (Fase 0 a Fase 6). Ese plan es correcto pero **secuencial**, y en un sprint de un día tres personas no pueden trabajar en fila. Aquí las mismas fases se reagrupan en **tres carriles paralelos**, uno por persona:

| Fase original | Carril asignado | Responsable |
|---|---|---|
| Fase 0 — Prompt validado y plantilla de denuncia | Carril A (pre-evento + mañana) | **Leonel** |
| Fase 1 — Entorno GCP, Firebase, repo | Carril C (pre-evento) | **Renato** |
| Fase 2 — Análisis local con Gemma, extracción, edición | Carriles A + B | **Leonel → Jeanpier** |
| Fase 3 — PDF de denuncia con sellado | Carril B | **Jeanpier** |
| Fase 4 — Endpoint Cloud Run + aporte anónimo | Carril C | **Renato** |
| Fase 5 — Panel CODISEC con datos sintéticos | Carril C | **Renato** |
| Fase 6 — Integración end-to-end y ensayo del pitch | Los tres, última hora | **Todos** |

---

## 1. Reparto de las tres partes críticas

| Parte | Peso en rúbrica | Responsable principal |
|---|---|---|
| **A. Prototipo funcional con Gemma 4 en el núcleo** | 50 % (Gemma 30 + Funcionalidad 20) | Los tres |
| **B. Kaggle Writeup + repositorio público** | 20 % (Presentación) | **Renato** |
| **C. Pitch narrativo con datos de impacto** | 30 % (Innovación e Impacto) | **Jeanpier** |

> **La trampa clásica:** los tres se meten a codear y a las 5 pm nadie escribió el writeup. B y C valen 50 % del puntaje y no son "lo que sobra al final".

---

# 🟦 CARRIL A — Núcleo Gemma (motor de extracción)
## Responsable: **LEONEL**

*Cubre las fases 0 y 2 del documento original. Es la funcionalidad estrella: si esto falla, no hay proyecto.*

### Fase A.0 — Preparación previa (hoy y mañana, antes del evento)

| # | Tarea | Requerimiento |
|---|---|---|
| A.0.1 | Validar en **Google AI Studio** que Gemma 4 multimodal lee correctamente capturas de WhatsApp con jerga peruana. Probar 5 capturas antes de llegar al evento | Riesgo #1 |
| A.0.2 | Descargar y tener listo el peso del modelo Gemma 4 (variante ligera) en el equipo. **No depender del WiFi del evento para bajar el modelo** | RNF-16 |
| A.0.3 | Conseguir un **modelo oficial de escrito de denuncia** conforme al art. 328 del NCPP y pasárselo a Jeanpier | RF-15 |
| A.0.4 | Construir `dataset_mensajes.csv` — 15 a 20 mensajes redactados por el equipo (ver sección de datos) | — |

### Fase A.1 — Motor de extracción (evento, primeras 3 horas)

| # | Tarea | Requerimiento |
|---|---|---|
| A.1.1 | Montar Gemma 4 multimodal vía **Google AI Edge / LiteRT-LM** en Android | RF-07, RNF-21 |
| A.1.2 | **Punto de control a las 2 horas:** si el modelo no corre local, activar fallback a Gemma 4 vía API en Cloud Run y avisar al equipo. El pitch cambia a *"arquitectura diseñada para local, demostrada en nube"*. **Nunca afirmar lo que no es** | Descalificación |
| A.1.3 | Escribir el **prompt de extracción estructurada** que devuelve JSON con los 6 campos: `numero_emisor`, `monto`, `plazo`, `cuenta_destino`, `tipo_amenaza`, `fecha` | RF-08 |
| A.1.4 | Forzar el esquema con el **function calling nativo de Gemma 4**. Esto es exactamente lo que el brief de la hackathon destaca y suma directo en Integración con Gemma | RF-08, rúbrica |
| A.1.5 | Prompt de clasificación: `EXTORSION \| AMENAZA \| ESTAFA \| NO_CONCLUYENTE`. El cuarto valor es obligatorio | RF-09 |
| A.1.6 | Prompt que marca explícitamente que los datos son **del extorsionador, no del usuario** | RF-12 |
| A.1.7 | Guardar los prompts versionados en `/prompts/` del repo, comentados. Un juez debe poder abrirlos y entenderlos en 30 segundos | Repositorio |
| A.1.8 | Entregar a Jeanpier una función con **contrato fijo**: `analizarMensaje(imagen \| texto) → JSON` | Integración |

### Fase A.2 — Validación y evidencia (evento, mediodía)

| # | Tarea | Requerimiento |
|---|---|---|
| A.2.1 | Batería de prueba con **15 capturas**: 5 limpias, 5 "feas" (borrosas, foto de pantalla con otro celular, dedo tapando esquina), 5 casos límite | Riesgo #2 |
| A.2.2 | Casos límite obligatorios: cobrador de deuda agresivo legítimo (no debe dar extorsión) y extorsión sutil tipo *"tu negocio está bonito, cuídalo"* | Riesgo #3 |
| A.2.3 | **Registrar la tasa de acierto por campo.** Ese número va literal al writeup — decir "8 de 10 campos correctos en capturas degradadas" vale más que decir "funciona bien" | Writeup |
| A.2.4 | Elegir y ensayar **el caso de la demo en vivo**, más un caso de respaldo por si el primero falla | Fase 6 |
| A.2.5 | Verificar `RNF-13`: el análisis no supera los 60 s en gama media | RNF-13 |

> **🚩 Deadline duro de Leonel: mediodía.** Sin la función `analizarMensaje()` entregada, los carriles B y C se paralizan.

---

# 🟩 CARRIL B — App móvil ciudadana (Flutter) + Pitch
## Responsable: **JEANPIER**

*Cubre las fases 2 (UI) y 3 del documento original. El prototipo de Stitch ya dio las pantallas; esto es cablearlas.*

### Fase B.1 — Flujo de la app (evento, mañana, en paralelo a Leonel)

| # | Tarea | Requerimiento |
|---|---|---|
| B.1.1 | Estructura Flutter con las 4 pantallas del prototipo Stitch: Inicio → Adjuntar/Pegar → Revisión → Vista previa | RNF-11 |
| B.1.2 | Pantalla de captura: adjuntar desde galería **y** campo de texto manual | RF-05, RF-06 |
| B.1.3 | Indicador de progreso con el mensaje *"Analizando en tu teléfono"* durante la inferencia | RF-10 |
| B.1.4 | **Pantalla de revisión con los 6 campos editables** (paso 3 de 4). Es el seguro contra el cuello de botella #1 | RF-11 |
| B.1.5 | Aplicar reglas de usabilidad: fuente ≥16 pt, táctiles ≥48×48 px, un botón dominante por pantalla, paleta institucional sobria | RNF-07 a RNF-12 |
| B.1.6 | Configuración inicial de distrito y sector con listas desplegables, una sola vez | RF-02 |

### Fase B.2 — Denuncia y evidencia (evento, tarde)

| # | Tarea | Requerimiento |
|---|---|---|
| B.2.1 | Generación del **PDF de denuncia en el dispositivo** con el paquete `pdf` de Flutter, usando la plantilla del art. 328 que trae Leonel | RF-15 |
| B.2.2 | **Hash SHA-256 + marca temporal** de la imagen original para cadena de custodia | RF-16 |
| B.2.3 | Descargar y compartir el PDF por los canales del dispositivo | RF-17 |
| B.2.4 | **Pantalla de decisión de 3 rutas excluyentes**: guardar / denunciar / aportar anónimo. Es el corazón ético del proyecto y el jurado lo va a notar | RF-13, RF-14 |
| B.2.5 | Almacenamiento local cifrado de las evidencias | RNF-17 |
| B.2.6 | Historial de casos con estados Denunciado / Aportado / Guardado | RF-18 (media) |
| B.2.7 | Verificar que **todo el flujo funciona en modo avión** | RNF-14 |

### Fase B.3 — APK descargable

| # | Tarea | Requerimiento |
|---|---|---|
| B.3.1 | Compilar **APK release firmado** (`flutter build apk --release`) | Entregable |
| B.3.2 | Subirlo a **GitHub Releases** con nota de versión | Entregable |
| B.3.3 | **Probar la descarga e instalación desde el celular de alguien de otro equipo.** Si no instala en un dispositivo ajeno, no existe | Live Demo |

### Fase B.4 — Pitch (última hora)

| # | Tarea |
|---|---|
| B.4.1 | Escribir el guion con storytelling: **una bodeguera recibe el mensaje** → el círculo cerrado del subregistro → la app → el mapa que la municipalidad nunca tuvo |
| B.4.2 | Insertar los 3 datos de impacto: 23 213 denuncias ene–oct 2025 · solo 15,5 % denuncia · 99 % de bodegueros extorsionados |
| B.4.3 | Preparar el **momento del modo avión** — es la prueba visual de que Gemma corre local |
| B.4.4 | Preparar el momento del **k-anonimato**: filtrar a una celda con 2 reportes y mostrar "datos insuficientes" |
| B.4.5 | Ensayar la declaración de datos sintéticos **de entrada**, no como respuesta a una pregunta incómoda |
| B.4.6 | Cronometrar. Dos pasadas completas antes de subir al escenario |

---

# 🟨 CARRIL C — Backend, Panel y entregables
## Responsable: **RENATO**

*Cubre las fases 1, 4 y 5 del documento original, más los entregables escritos.*

### Fase C.0 — Preparación previa (antes del evento)

| # | Tarea | Requerimiento |
|---|---|---|
| C.0.1 | Crear proyecto en **GCP** + habilitar Cloud Run, Firestore, Firebase Auth y Hosting | RNF-22 |
| C.0.2 | Inicializar el **repositorio público en GitHub** con estructura de carpetas y licencia | Entregable |
| C.0.3 | Descargar los 3 datasets del MININTER (ver sección de datos) | Writeup |
| C.0.4 | Generar `reportes_sinteticos.csv` (~150 filas) | Panel |

### Fase C.1 — Canal de aporte anónimo (evento, mañana)

| # | Tarea | Requerimiento |
|---|---|---|
| C.1.1 | Endpoint en **Cloud Run** que recibe `{sector, fecha, modalidad, rango_monto, hash_numero, hash_cuenta}` | RF-20, RF-22 |
| C.1.2 | **Validación de esquema que rechaza cualquier campo extra.** Esa validación *es* la garantía de privacidad y es demostrable en código — dejarla en un archivo con nombre obvio | RF-21, RNF-24 |
| C.1.3 | Escritura en **Firestore** | RNF-22 |
| C.1.4 | **Firebase Authentication anónima** | RF-01, RNF-23 |
| C.1.5 | HTTPS con TLS 1.2+ y rate limiting básico por dispositivo | RNF-18, RNF-19 |
| C.1.6 | Hashing de número telefónico y cuenta bancaria | RNF-06 |

### Fase C.2 — Panel CODISEC (evento, tarde)

| # | Tarea | Requerimiento |
|---|---|---|
| C.2.1 | Web desplegada en **Firebase Hosting** | RNF-22 |
| C.2.2 | **Mapa de calor** por sector, precargado con `reportes_sinteticos.csv` | RF-24 |
| C.2.3 | Métricas de resumen: reportes del periodo, variación, monto promedio, sector más crítico | RF-26 |
| C.2.4 | Tabla de patrones recurrentes con ID enmascarado, repeticiones, fechas activas, sectores | RF-28 |
| C.2.5 | **Implementar el k-anonimato ≥3 de verdad**: las celdas con menos de 3 reportes no se renderizan y muestran "datos insuficientes" | RF-31, RNF-05 |
| C.2.6 | **Banner permanente: "Datos sintéticos de demostración"** + aviso de carácter agregado y anonimizado. No negociable — blinda contra la causal de información falsa | RF-32, Descalificación |
| C.2.7 | Login institucional simple por credenciales | RF-23 |
| C.2.8 | Si sobra tiempo: filtros y exportación PDF/Excel | RF-25, RF-29, RF-30 |

### Fase C.3 — Entregables escritos (tarde, en paralelo)

| # | Tarea | Requerimiento |
|---|---|---|
| C.3.1 | **README completo** (estructura abajo) | Entregable |
| C.3.2 | **Diagrama de arquitectura** en Mermaid dentro del README | Entrega final |
| C.3.3 | **Kaggle Writeup ≤1 500 palabras** con los 6 bloques exigidos | Entregable |
| C.3.4 | Track seleccionado: **IA Local e Inteligencia Edge**, mencionando Impacto Social y Multimodal en el cuerpo | Writeup |
| C.3.5 | Verificar que **cada cifra del writeup tiene URL pública**. La que no la tenga, se elimina | Descalificación |
| C.3.6 | **Enviar el writeup temprano** (no dejarlo en borrador) y seguir editándolo. Los borradores no son evaluados | Writeup |
| C.3.7 | Verificar el repo desde ventana de incógnito: público, sin login, sin paywall | Repositorio |
| C.3.8 | Sección de **limitaciones conocidas** en el README. La honestidad suma, no resta | Presentación |

---

# 🔴 FASE FINAL — Integración y ensayo
## Responsables: **los tres**, última hora del evento

| # | Tarea |
|---|---|
| F.1 | Integración end-to-end: captura real en el móvil → aporte anónimo → **el reporte aparece en vivo en el mapa del panel**. Este es *el* momento del pitch |
| F.2 | Ensayar la demo dos veces completas, con el caso principal y el de respaldo |
| F.3 | Checklist de cierre (abajo) revisado por los tres, en voz alta |
| F.4 | Confirmar que el writeup está **enviado**, no guardado |

---

## 2. Cómo se integran app móvil y panel web

La respuesta corta para el jurado: **no se integran por datos sensibles. Se integran por un solo canal unidireccional y minimalista.**

```mermaid
graph LR
    subgraph "Dominio ciudadano — offline"
        A[Captura de pantalla] --> B[Gemma 4 local<br/>AI Edge / LiteRT-LM]
        B --> C[JSON con 6 campos<br/>editables]
        C --> D[Guardar local<br/>cifrado]
        C --> E[PDF denuncia<br/>+ hash + timestamp]
        C --> F[Aportar]
    end
    subgraph "Dominio institucional — nube"
        G[Cloud Run<br/>valida esquema] --> H[(Firestore)]
        H --> I[Panel CODISEC<br/>k-anonimato ≥3]
    end
    F -->|HTTPS · solo sector, fecha,<br/>modalidad, rango monto, hashes| G
```

**Tres reglas que convierten esto en arquitectura y no en accidente:**

1. **Unidireccional.** El panel nunca consulta al móvil. No existe canal de vuelta.
2. **Sin identificadores.** No viaja el UID, ni la imagen, ni el texto original, ni el número en claro. Solo sector (celda de 200–300 m), fecha, modalidad, rango de monto y hashes.
3. **Opt-in explícito.** Ningún byte sale del teléfono sin que el usuario toque "Aportar".

> **Frase para el pitch:** *"La app y el panel comparten un solo dato: el patrón. Nunca la víctima."*

---

## 3. Estructura del README (obligatoria)

```markdown
# Cupo Cero
De una captura de pantalla a una denuncia formal, sin que el mensaje salga de tu teléfono.

## El problema
[Cifras con enlace a cada fuente]

## Arquitectura
[Diagrama Mermaid + explicación de los dos dominios]

## Uso de Gemma 4
- Modelo: gemma-4-[variante]
- Ejecución: Google AI Edge / LiteRT-LM, en dispositivo
- Prompts: /prompts/extraccion.md · /prompts/clasificacion.md
- Function calling: esquema en /prompts/schema.json
- Resultados de validación: X/Y campos correctos sobre 15 capturas de prueba

## Cómo ejecutar
### App móvil
Requisitos · `flutter pub get` · `flutter run`
📦 **APK descargable: [enlace a Releases]**
### Panel web
`firebase emulators:start` · URL desplegada: [...]

## Limitaciones conocidas
[Lista honesta]

## Fuentes de datos
[Todas con URL]

## Equipo
Jeanpier Robles · Leonel Cruzado · Renato Gutierrez
```

> Hacer que la carpeta `/gemma/` o `/prompts/` sea **lo primero que un juez encuentre** al abrir el repo. Kaggle dice explícitamente que el código se usa para validar la autenticidad del proyecto.

---

## 4. Datos requeridos

### 4.1 Descargables — responsable **Renato**, ~30 min

| # | Dataset | Fuente exacta | Qué extraer |
|---|---|---|---|
| 1 | **Hechos delictivos SIDPOL** | https://observatorio.mininter.gob.pe/proyectos/base-de-datos-hechos-delictivos-basados-en-denuncias-en-el-sidpol | Filtrar `Extorsión` + `Lima Metropolitana` + 2024–2025. Columnas: `anio, mes, departamento, provincia, distrito, tipo_delito, cantidad` |
| 2 | **Mapa del Delito Georreferenciado** | https://observatorio.mininter.gob.pe/MapaDelDelitoGeorreferenciado | Si exporta coordenadas, es la capa base del heatmap y da legitimidad instantánea |
| 3 | **Central Única de Denuncias** | https://observatorio.mininter.gob.pe/central-unica-de-denuncias | Tabla de composición temática (31,2 % estafas / 19,6 % delitos informáticos) para citar con fuente exacta |

**Fuentes de respaldo para el writeup:**
- INEI, Seguridad Ciudadana: https://www.inei.gob.pe/media/MenuRecursivo/boletines/informe_seguridad_ciudadana.pdf
- SIDPOL octubre 2025: https://observatorio.mininter.gob.pe/sites/default/files/proyecto/archivos/Reporte_denuncias_OCT2025.pdf
- SIDPOL diciembre 2024: https://observatorio.mininter.gob.pe/sites/default/files/proyecto/archivos/Reporte_denuncias_DIC2024.pdf
- SIDPOL enero 2026: https://observatorio.mininter.gob.pe/sites/default/files/proyecto/archivos/Reporte_SIDPOL_Enero2026.pdf

### 4.2 A construir

**`dataset_mensajes.csv`** — responsable **Leonel**, 15 a 20 filas

```csv
id,texto,modalidad_esperada,monto_esperado,plazo_esperado,dificultad
```

Redactados por el equipo a partir de las modalidades públicamente documentadas: gota a gota, falso sindicato, ciber-extorsión de fotos, cobro de cupo a bodega. Incluir variantes de monto (`500 soles` / `S/500` / `quinientos`) para probar el parseo.
**Nunca usar mensajes reales de personas identificables.**

**`reportes_sinteticos.csv`** — responsable **Renato**, ~150 filas

```csv
timestamp,sector,distrito,modalidad,rango_monto
```

Distribuir según la geografía real documentada: peso alto en Lima Este, SJL, Ate, Callao, Cercado de Lima. Un heatmap que coincide con la realidad del delito peruano se ve creíble; uno uniforme se ve inventado.

### 4.3 Advertencia sobre una cifra

El dato de **12 634 denuncias del Ministerio Público (ene–jun 2026)** aparece en los documentos del proyecto pero **no tiene URL pública trazable** en la lista de fuentes. Si no se consigue el enlace antes de escribir el writeup, se retira y se usan las cifras SIDPOL, que sí están enlazadas. La causal "información falsa" no distingue entre mentira y descuido.

---

## 5. Checklist de cierre — revisar en voz alta entre los tres

**Prototipo**
- [ ] La funcionalidad estrella corre sin fallar dos veces seguidas
- [ ] Caso de demo principal y de respaldo ensayados
- [ ] Modo avión probado
- [ ] Celda con 2 reportes muestra "datos insuficientes"
- [ ] APK instalado con éxito en un celular ajeno

**Entregables**
- [ ] Writeup **enviado** (no borrador), ≤1 500 palabras, track seleccionado
- [ ] Repo público verificado desde incógnito
- [ ] Enlace de live demo funcionando desde otro dispositivo
- [ ] README con arquitectura e instrucciones de ejecución
- [ ] Limitaciones conocidas escritas

**Blindaje contra descalificación**
- [ ] Banner de datos sintéticos visible en el panel
- [ ] Cada cifra del writeup con su URL
- [ ] Ninguna afirmación sobre lo que el sistema hace que no sea literalmente cierta
- [ ] Fuentes, librerías y datasets externos acreditados

---

## 6. Regla de oro

> Vale más **una función que nunca falla** que cinco funciones que a veces funcionan.
> Y si el sistema falla en vivo, que diga **"no concluyente"** — nunca que invente datos.
