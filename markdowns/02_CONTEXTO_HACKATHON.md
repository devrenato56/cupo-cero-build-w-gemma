# Contexto de la hackathon — Build with Gemma / AI Competition Gemma 4

---

## 1. Datos del evento

| Campo | Valor |
|---|---|
| **Nombre** | Build with Gemma — AI Competition Gemma 4 |
| **Organizador** | Google Developer Group Lima (GDG Lima) |
| **Fecha** | Sábado 01 de agosto de 2026 |
| **Lugar** | ESAN University Campus, Lima, Perú |
| **Formato** | Hackathon presencial de **1 día** (sprint) |
| **Modelo obligatorio** | **Gemma 4** (familia de modelos abiertos de Google DeepMind) |
| **Consultas** | gdglima@gmail.com |

---

## 2. Naturaleza del evento — lo que dice el brief textualmente

> *"This hackathon is not about writing polished, production-ready code. It is a sprint to experiment, learn, break things, and build great solutions to real-world problems in just a few hours."*

Y, sobre el objetivo:

> **"Your Goal: Tell a story.** Show us the problem and how your Gemma 4 application solves it in a powerful way. While your technical execution is vital, **the ability to communicate your vision through a compelling writeup and pitch is what will set the winners apart."**

**Traducción operativa:** el código perfecto no gana. Gana la narrativa respaldada por una funcionalidad núcleo que funciona sin fallar en vivo.

Gemma 4 se destaca por tres capacidades que conviene explotar y nombrar explícitamente:
- **Local frontier intelligence** (inteligencia de frontera corriendo localmente)
- **Native function calling** (llamada a funciones nativa)
- **Multimodal understanding** (comprensión multimodal)

---

## 3. Tracks de la competencia

| # | Track | Descripción |
|---|---|---|
| 1 | **IA para Impacto Social** | Soluciones con IA usando **Datos Abiertos del Perú** para resolver problemas reales alineados con los **ODS** de la ONU |
| 2 | **Agentes de IA y Automatización** | Agentes inteligentes capaces de razonar, usar herramientas, interactuar con APIs y automatizar procesos |
| 3 | **Aplicaciones de IA Multimodal** | Soluciones que combinan texto, imágenes, audio u otros tipos de datos |
| 4 | **IA Local e Inteligencia Edge** | Aplicaciones eficientes y *privacy-first* con Gemma ejecutándose localmente en dispositivos o entornos edge |
| 5 | **Herramientas para Desarrolladores y Productividad** | Soluciones con IA para mejorar flujos de desarrollo y productividad |

**Tracks de Cupo Cero:** 1 (Impacto Social) · 3 (Multimodal) · 4 (Local & Edge).
En el writeup hay que **seleccionar un track**; la recomendación es **IA Local e Inteligencia Edge**, porque es donde la arquitectura de privacidad es el diferenciador, y mencionar los otros dos en el cuerpo del texto.

---

## 4. Rúbrica de evaluación

| Criterio | Descripción | Puntaje |
|---|---|---|
| **Integración con Gemma** | ¿El equipo utilizó Gemma 4 de manera efectiva? ¿El modelo es un **componente central** de la solución? | **0–30** |
| **Innovación e Impacto** | ¿La aplicación resuelve un problema relevante? ¿La propuesta es creativa, útil y tiene potencial de impacto? | **0–30** |
| **Funcionalidad** | ¿El prototipo funciona correctamente? ¿La demostración evidencia que la solución cumple su objetivo? | **0–20** |
| **Presentación** | ¿El Kaggle Writeup es claro, está bien estructurado y explica adecuadamente el problema, la solución y el uso de Gemma? | **0–20** |

Los jueces se enfocarán en la **funcionalidad principal, la creatividad y el impacto en el mundo real**. No esperan pulido de producción.

### Lectura estratégica de la rúbrica

- **50 % del puntaje (Gemma + Funcionalidad)** depende de que *una sola función estrella* corra impecable y que Gemma sea evidentemente el núcleo, no un adorno.
- **50 % restante (Impacto + Presentación)** no requiere código. Es narrativa y escritura. **No puede quedar para el final del día.**
- "¿El modelo es un componente central?" es una pregunta trampa: si Gemma se puede quitar y el producto sigue funcionando, se pierden puntos. En Cupo Cero, Gemma **es** el producto: sin extracción no hay denuncia.

---

## 5. Entregables obligatorios

Una submission válida debe contener **los tres**:

### 5.1 Kaggle Writeup

Es **"The Proof of Work"** — la verificación técnica. Debe explicar claramente la arquitectura, cómo se usó Gemma 4 específicamente, los retos superados en el sprint de 1 día y por qué las decisiones técnicas fueron las correctas. Su propósito es probar a los jueces que la demo está respaldada por ingeniería real.

**Estructura exigida (6 bloques + metadatos):**
1. Descripción del proyecto
2. Problema que resuelve
3. Arquitectura de la solución
4. **Uso de Gemma 4**
5. Principales retos y decisiones técnicas
6. Seleccionar el Track correspondiente

**Restricciones:**
- **Máximo 1 500 palabras.** Excederse puede ser penalizado.
- Requiere título, subtítulo y análisis detallado.
- Se crea con el botón "New Writeup"; se guarda y luego aparece "Submit" arriba a la derecha.
- **Un solo Writeup por equipo.** Puede des-enviarse, editarse y reenviarse cuantas veces se quiera antes del deadline.
- **Los borradores no enviados NO son considerados por los jueces.** Enviar temprano y editar después.
- Si se adjunta un recurso privado de Kaggle al Writeup público, ese recurso se vuelve público automáticamente tras el deadline.

### 5.2 Repositorio público de código

**"The Source of Truth"**. Se usará para **validar la autenticidad del proyecto** — esto es no negociable.

- Código fuente del proyecto
- **Implementación de Gemma 4 claramente visible y documentada**
- Documentación básica
- Acceso público (GitHub o Kaggle Notebook), **sin login ni paywall**
- El enlace va en la sección "Attachments" del writeup, bajo "Project Links"

### 5.3 Live Demo

- URL o archivos de una demo funcional: web app hosteada, grabación interactiva de terminal, o Kaggle Notebook plenamente funcional.
- Permite a los jueces experimentar el proyecto de primera mano.
- **Públicamente accesible, sin login ni paywall.**
- Se adjunta en "Attachments" del writeup.
- Si se crean variantes nuevas de modelos Gemma, revisar las *naming guidelines*.

---

## 6. Entrega final adicional (equipos ganadores)

Los equipos ganadores deberán entregar:

- ✅ Código fuente del proyecto
- ✅ **Documentación técnica**
- ✅ **Arquitectura de solución**
- ✅ **Instrucciones para ejecutar y reproducir el proyecto**

> **Implicancia:** aunque es un requisito post-premio, conviene tenerlo listo desde el repo. Cuesta poco y suma directamente en el criterio de Presentación. El README debe incluir arquitectura + pasos de ejecución desde el inicio.

---

## 7. Motivos de descalificación

- ❌ Uso de **múltiples cuentas en Kaggle**
- ❌ **Compartir código privado con otros equipos**
- ❌ **Uso indebido de datos o software**
- ❌ **Información falsa**
- ❌ Prácticas que afecten la competencia justa

Del Code of Conduct de Kaggle se agrega: presentar trabajo original, reconocer apropiadamente recursos externos, librerías, datasets y referencias; respetar derechos de propiedad intelectual; evitar plagio o uso no autorizado de trabajo de terceros. **Cualquier submission con plagio, información fraudulenta o uso indebido de contenido de terceros puede ser descalificada.**

### ⚠️ Riesgos específicos de Cupo Cero frente a "información falsa"

| Riesgo | Acción obligatoria |
|---|---|
| Panel municipal poblado con datos sintéticos | **Banner permanente visible** en pantalla: *"Datos sintéticos de demostración"*. Y declararlo de entrada en el pitch, antes de que un juez lo pregunte |
| Cifras del writeup sin fuente trazable | Cada dato con URL pública. El que no la tenga, se elimina |
| Afirmar que Gemma corre 100 % local si en la demo corre por API | Decir exactamente lo que ocurre. La arquitectura *diseñada* para local es un argumento fuerte por sí sola |
| Datasets y mensajes de prueba | Redactados por el equipo a partir de modalidades públicamente documentadas. **Nunca mensajes reales de personas identificables** |

> Ocultar algo y que lo descubran se ve mucho peor que decirlo primero.

---

## 8. Premios

| Premio | Criterio | Reconocimiento |
|---|---|---|
| **Primer lugar** | Mayor puntaje: innovación destacada, uso efectivo de Gemma, excelencia técnica e impacto real | Kudos |
| **Segundo lugar** | Segundo mayor puntaje: creatividad, calidad técnica y uso significativo de Gemma | Kudos |
| **Tercer lugar** | Tercer mayor puntaje: innovación, funcionalidad e impacto potencial | Kudos |

---

## 9. Tecnologías permitidas / sugeridas

Gemma · Google AI Studio · Gemini API · Kaggle · Hugging Face · Google AI Edge · Python · JavaScript · Flutter · Android · Firebase · Cloud Run

Cupo Cero usa: **Gemma 4, Google AI Edge, Flutter, Android, Firebase, Cloud Run, Google AI Studio, Kaggle**. Cobertura amplia de GCP — esto es un punto a nombrar explícitamente en el writeup.

---

## 10. Recursos

- Registro / competencia Kaggle: https://bit.ly/kaggle-iacomp
- Datos Abiertos Perú: https://www.datosabiertos.gob.pe/
- ODS de la ONU: https://www.un.org/sustainabledevelopment/es/sustainable-development-goals

---

## 11. Checklist de cierre del día

- [ ] Writeup **enviado** (no en borrador), ≤ 1 500 palabras, con track seleccionado
- [ ] Repositorio público y accesible sin login, verificado desde una ventana de incógnito
- [ ] Enlace a live demo funcionando desde un dispositivo ajeno
- [ ] APK descargable desde GitHub Releases, probado en un celular que no sea del equipo
- [ ] README con arquitectura + instrucciones de ejecución
- [ ] Banner de datos sintéticos visible en el panel
- [ ] Cada cifra del writeup con su URL
- [ ] Sección de limitaciones conocidas escrita con honestidad
