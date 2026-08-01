# Cupo Cero — Documento de requerimientos del sistema

**AI Competition Gemma 4 — GDG Lima** · 01 de agosto de 2026 · ESAN University
**Equipo:** Renato, Jeanpier y Leonel
**Versión 1.0** — nombre del proyecto sujeto a cambio

---

## Leyenda de prioridades

| Prioridad | Significado en el contexto del sprint de 1 día |
|---|---|
| 🔴 **Alta** | Sin esto no hay demo. Se implementa sí o sí |
| 🟡 **Media** | Se implementa si sobra tiempo tras cerrar todas las Altas |
| 🟢 **Baja** | Se menciona en el writeup como roadmap, no se implementa |

---

## 1. Requerimientos funcionales

### 1.1 Aplicación móvil — Registro y configuración

| ID | Requerimiento | Prioridad |
|---|---|---|
| **RF-01** | Permitir el uso de la aplicación mediante **autenticación anónima**, sin solicitar nombre, correo electrónico ni número telefónico | 🔴 Alta |
| **RF-02** | Solicitar al usuario, **una única vez** durante la configuración inicial, la selección de su distrito y sector mediante listas desplegables | 🔴 Alta |
| **RF-03** | Permitir opcionalmente el uso del GPS del dispositivo para determinar el sector, **degradando la coordenada a una celda de grilla** antes de cualquier transmisión | 🟡 Media |
| **RF-04** | Permitir al usuario modificar su distrito y sector en cualquier momento | 🟢 Baja |

### 1.2 Aplicación móvil — Captura y análisis ⭐ *funcionalidad estrella*

| ID | Requerimiento | Prioridad |
|---|---|---|
| **RF-05** | Permitir adjuntar una captura de pantalla desde la galería del dispositivo | 🔴 Alta |
| **RF-06** | Permitir el ingreso manual del texto del mensaje como alternativa a la captura | 🔴 Alta |
| **RF-07** | Procesar la captura mediante un **modelo Gemma multimodal ejecutado localmente** en el dispositivo | 🔴 Alta |
| **RF-08** | Extraer del mensaje los campos: **número emisor, monto exigido, plazo, cuenta de destino del extorsionador, tipo de amenaza y fecha de recepción** | 🔴 Alta |
| **RF-09** | Clasificar el mensaje en una de las categorías: **extorsión, amenaza, estafa o no concluyente** | 🔴 Alta |
| **RF-10** | Mostrar un indicador de progreso durante el análisis, informando que el procesamiento ocurre en el dispositivo | 🟡 Media |
| **RF-11** | Permitir al usuario **editar manualmente cada campo extraído** antes de continuar | 🔴 Alta |
| **RF-12** | Identificar de forma explícita que los datos extraídos corresponden **al extorsionador y no al usuario** | 🔴 Alta |

> **Nota crítica sobre RF-11:** no es un parche, es el seguro contra el cuello de botella #1 (precisión de extracción). Debe mostrarse en vivo durante la demo como decisión de diseño deliberada.

> **Nota crítica sobre RF-09:** la categoría `no concluyente` es obligatoria. Un modelo que nunca duda pierde credibilidad ante un jurado técnico.

### 1.3 Aplicación móvil — Acciones del usuario

| ID | Requerimiento | Prioridad |
|---|---|---|
| **RF-13** | Presentar **tres acciones excluyentes** tras el análisis: guardar localmente, generar denuncia formal o aportar patrón anónimo | 🔴 Alta |
| **RF-14** | **No transmitir información alguna sin confirmación explícita** del usuario | 🔴 Alta |
| **RF-15** | Generar un documento **PDF de denuncia** con los requisitos formales del **artículo 328 del Nuevo Código Procesal Penal** | 🔴 Alta |
| **RF-16** | Generar un **hash y una marca temporal** de la evidencia original para efectos de cadena de custodia | 🔴 Alta |
| **RF-17** | Permitir descargar y compartir el PDF generado por los canales del dispositivo | 🔴 Alta |
| **RF-18** | Permitir consultar el **historial de reportes previos** con su fecha, tipo detectado, monto y estado | 🟡 Media |
| **RF-19** | **No emitir recomendaciones sobre pagar o no pagar**, ni sugerir contactar o bloquear al extorsionador | 🔴 Alta |

> **Nota sobre RF-19:** es un requerimiento de responsabilidad, no de producto. Aconsejar mal a una víctima de extorsión puede costarle la vida. Vale la pena nombrarlo en el pitch — demuestra madurez ética ante el jurado.

### 1.4 Transmisión de datos agregados

| ID | Requerimiento | Prioridad |
|---|---|---|
| **RF-20** | Al elegir aportar de forma anónima, transmitir **únicamente**: sector, fecha, modalidad, rango de monto e identificadores de número y cuenta **en formato hash** | 🔴 Alta |
| **RF-21** | **No transmitir** la imagen original, el texto completo del mensaje ni dato personal alguno del usuario | 🔴 Alta |
| **RF-22** | Registrar el aporte en una base de datos en la nube mediante un **endpoint que valide la estructura** del paquete recibido | 🔴 Alta |

> **Nota sobre RF-22:** la validación de esquema *es* la garantía de privacidad, y es demostrable en código. Mostrar ese archivo al jurado vale más que cualquier promesa.

### 1.5 Panel CODISEC — Municipalidades

| ID | Requerimiento | Prioridad |
|---|---|---|
| **RF-23** | Autenticar a los usuarios institucionales mediante credenciales asignadas por municipalidad | 🔴 Alta |
| **RF-24** | Mostrar un **mapa de calor** del distrito con densidad de reportes agregada por sector | 🔴 Alta |
| **RF-25** | Permitir filtrar el mapa por modalidad, rango de monto, tipo de negocio y rango de fechas | 🟡 Media |
| **RF-26** | Mostrar **métricas de resumen**: reportes del periodo, variación respecto al periodo anterior, monto promedio exigido y sector más afectado | 🔴 Alta |
| **RF-27** | Generar **alertas de modalidades emergentes** cuando se detecte un guion o patrón nuevo con frecuencia creciente | 🟡 Media |
| **RF-28** | Mostrar una **tabla de patrones recurrentes** con identificador enmascarado, modalidad, número de repeticiones, fechas activas y sectores impactados | 🔴 Alta |
| **RF-29** | Permitir exportar los patrones en un formato apto para su derivación al Ministerio Público | 🟡 Media |
| **RF-30** | Generar reportes periódicos en PDF o Excel utilizables como insumo del **Plan de Acción Distrital de Seguridad Ciudadana** | 🟡 Media |
| **RF-31** | **No mostrar celdas geográficas con menos de tres reportes registrados** | 🔴 Alta |
| **RF-32** | Mostrar de forma visible un **aviso permanente** sobre el carácter agregado y anonimizado de los datos | 🔴 Alta |

> **Nota sobre RF-31 (k-anonimato):** implementarlo de verdad, no simularlo. Durante la demo, filtrar deliberadamente a una celda con 2 reportes y mostrar el mensaje *"datos insuficientes"*. Eso convence más que un párrafo sobre privacidad.

> **Nota sobre RF-32:** en el contexto de la hackathon, este aviso debe incluir además el banner **"Datos sintéticos de demostración"** para blindarse contra la causal de descalificación por información falsa.

---

## 2. Requerimientos no funcionales

### 2.1 Privacidad y cumplimiento normativo

| ID | Requerimiento | Prioridad |
|---|---|---|
| **RNF-01** | El procesamiento del contenido del mensaje debe realizarse **íntegramente en el dispositivo**, sin transmisión a servidores externos | 🔴 Alta |
| **RNF-02** | Cumplir con la **Ley N.º 29733** de Protección de Datos Personales y su reglamento (**D.S. N.º 016-2024-JUS**) | 🔴 Alta |
| **RNF-03** | **No realizar flujo transfronterizo** de datos personales | 🔴 Alta |
| **RNF-04** | La ubicación transmitida debe estar generalizada a nivel de sector o **celda de grilla de ~200 a 300 metros**, nunca como coordenada exacta | 🔴 Alta |
| **RNF-05** | Los datos agregados deben cumplir un umbral mínimo de **k-anonimato de tres registros por celda** antes de su visualización | 🔴 Alta |
| **RNF-06** | Los identificadores de número telefónico y cuenta bancaria deben almacenarse y mostrarse en **formato hash o enmascarado** | 🔴 Alta |

### 2.2 Usabilidad

| ID | Requerimiento | Prioridad |
|---|---|---|
| **RNF-07** | Interfaz diseñada para usuarios de **40 a 65 años con educación básica y baja familiaridad digital** | 🔴 Alta |
| **RNF-08** | Cada pantalla debe presentar un **único propósito principal**, con un botón primario claramente dominante | 🔴 Alta |
| **RNF-09** | Fuente mínima de **16 pt** para texto de cuerpo; objetivos táctiles no menores a **48 × 48 px** | 🔴 Alta |
| **RNF-10** | Lenguaje claro en español, sin jerga técnica ni terminología jurídica innecesaria | 🔴 Alta |
| **RNF-11** | El flujo completo, de adjuntar la captura a obtener el PDF, **no debe exceder los cuatro pasos** | 🟡 Media |
| **RNF-12** | Evitar estética alarmista; paleta sobria de tono institucional | 🟡 Media |

### 2.3 Rendimiento

| ID | Requerimiento | Prioridad |
|---|---|---|
| **RNF-13** | El análisis local de una captura **no debe superar los 60 segundos** en un Android de gama media | 🔴 Alta |
| **RNF-14** | La aplicación debe **operar sin conexión a internet** para todas las funciones de análisis, generación y almacenamiento local | 🔴 Alta |
| **RNF-15** | El panel web debe cargar el mapa de calor en **menos de tres segundos** con hasta 10 000 registros | 🟡 Media |
| **RNF-16** | El tamaño de instalación de la app, incluyendo el modelo, debe mantenerse dentro de límites razonables para gama media | 🟡 Media |

> **RNF-14 es el argumento más fuerte del pitch.** Poner el celular en modo avión durante la demo y correr el análisis. Es la prueba visual de que Gemma corre local, y no admite discusión.

### 2.4 Seguridad

| ID | Requerimiento | Prioridad |
|---|---|---|
| **RNF-17** | El almacenamiento local de evidencias debe estar **cifrado** en el dispositivo | 🔴 Alta |
| **RNF-18** | Toda comunicación con la nube mediante **HTTPS con TLS 1.2 o superior** | 🔴 Alta |
| **RNF-19** | El backend debe validar y **limitar la tasa de envíos** por dispositivo para mitigar reportes falsos masivos | 🟡 Media |
| **RNF-20** | El acceso al Panel CODISEC debe estar **restringido por rol** y registrar trazabilidad de consultas | 🟡 Media |

### 2.5 Arquitectura y tecnología

| ID | Requerimiento | Prioridad |
|---|---|---|
| **RNF-21** | Utilizar un modelo **Gemma de pesos abiertos ejecutado localmente mediante Google AI Edge** | 🔴 Alta |
| **RNF-22** | La infraestructura en la nube debe desplegarse sobre **Google Cloud Platform**, con **Cloud Run** para el endpoint y **Firestore** para el almacenamiento agregado | 🔴 Alta |
| **RNF-23** | La autenticación mediante **Firebase Authentication en modalidad anónima** | 🔴 Alta |
| **RNF-24** | La arquitectura debe mantener **separados el canal privado local y el canal agregado remoto**, sin puntos de unión que permitan reidentificación | 🔴 Alta |

> **RNF-21 y RNF-22 no son solo técnicos: son requisitos de la rúbrica.** Gemma como componente central vale 30 puntos y el stack GCP fue solicitado explícitamente.

### 2.6 Mantenibilidad y escalabilidad

| ID | Requerimiento | Prioridad |
|---|---|---|
| **RNF-25** | Permitir la incorporación de nuevos distritos **sin modificación del código base** | 🟡 Media |
| **RNF-26** | Las plantillas de denuncia deben ser **configurables** para adaptarse a cambios en los formatos oficiales | 🟡 Media |
| **RNF-27** | Estar preparado para incorporar nuevas modalidades delictivas sin rediseño estructural | 🟢 Baja |

---

## 3. Resumen cuantitativo

| Categoría | 🔴 Alta | 🟡 Media | 🟢 Baja | Total |
|---|---|---|---|---|
| RF — App móvil (config) | 2 | 1 | 1 | 4 |
| RF — Captura y análisis | 7 | 1 | 0 | 8 |
| RF — Acciones del usuario | 6 | 1 | 0 | 7 |
| RF — Transmisión agregada | 3 | 0 | 0 | 3 |
| RF — Panel CODISEC | 5 | 5 | 0 | 10 |
| **Total RF** | **23** | **8** | **1** | **32** |
| RNF — Privacidad | 6 | 0 | 0 | 6 |
| RNF — Usabilidad | 4 | 2 | 0 | 6 |
| RNF — Rendimiento | 2 | 2 | 0 | 4 |
| RNF — Seguridad | 2 | 2 | 0 | 4 |
| RNF — Arquitectura | 4 | 0 | 0 | 4 |
| RNF — Mantenibilidad | 0 | 2 | 1 | 3 |
| **Total RNF** | **18** | **8** | **1** | **27** |
| **TOTAL** | **41** | **16** | **2** | **59** |

**41 requerimientos de prioridad alta en una jornada de un día es inviable.** Ver el criterio de alcance mínimo abajo.

---

## 4. Criterio de alcance mínimo (MVP demostrable)

Si el tiempo resulta insuficiente, el alcance mínimo comprende:

**Núcleo irrenunciable (13 requerimientos):**
`RF-05` `RF-06` `RF-07` `RF-08` `RF-09` `RF-11` `RF-13` `RF-14` `RF-15` `RF-16` `RF-17` + `RNF-01` `RNF-14`

Más una **versión estática del panel** con `RF-24` `RF-26` `RF-31` `RF-32`.

> **La prioridad absoluta es que la funcionalidad estrella opere sin fallos durante la demostración en vivo.** Vale más una función que nunca falla que cinco funciones que a veces funcionan.

**Qué se sacrifica primero si hay que cortar:** RF-03 (GPS), RF-04, RF-18 (historial), RF-25, RF-27, RF-29, RF-30, RNF-19, RNF-20. Todos pasan al README como *roadmap*.

---

## 5. Riesgos identificados y mitigaciones

| Riesgo | Mitigación |
|---|---|
| Capacidad de Gemma para interpretar capturas de WhatsApp con **jerga peruana** | Validación previa en Fase 0 (AI Studio) y disponibilidad del ingreso manual de texto (RF-06) como alternativa |
| **Fidelidad del formato legal** de la denuncia | Obtener un modelo oficial de escrito de denuncia **antes del evento** |
| **Tiempo de inferencia** del modelo en dispositivo | Seleccionar la variante más ligera de Gemma 4 que mantenga calidad aceptable |
| **Adopción** por parte del usuario final | Interfaz simplificada validada con el perfil demográfico real del bodeguero (RNF-07 a RNF-12) |
| Capturas reales de baja calidad (borrosas, foto de pantalla) | Probar con "capturas feas" a propósito; documentar la tasa de acierto en el writeup |
| Falsos positivos/negativos de clasificación | Categoría `no concluyente` (RF-09); tener un caso límite preparado que falle con gracia en vivo |

---

*Documento elaborado como insumo de desarrollo para AI Competition Gemma 4. Las cifras citadas provienen del Ministerio Público, el INEI, el Ministerio del Interior y la Asociación de Bodegueros del Perú.*
