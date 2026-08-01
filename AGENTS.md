# AGENTS.md — Contexto para asistentes de código

Proyecto: **Cupo Cero** · Hackathon Build with Gemma (GDG Lima) · 01 ago 2026
Equipo: Jeanpier Robles · Leonel Cruzado · Renato Gutierrez

---

## Qué es esto

App móvil que convierte la captura de pantalla de un mensaje extorsivo en una denuncia formal en PDF, procesando el mensaje **íntegramente en el dispositivo** con Gemma 4. Los usuarios pueden opcionalmente aportar el patrón de forma anónima a un panel web para municipalidades.

**Contexto:** en Perú solo el 15,5 % de las víctimas denuncia. Las municipalidades están obligadas por ley a elaborar mapas del delito, pero los construyen sobre menos del 5 % de los hechos reales. Cupo Cero ataca la fricción de denunciar.

---

## Reglas no negociables

Estas reglas vienen de requerimientos del sistema y de normativa peruana. **No las relajes por conveniencia técnica. Si una tarea parece exigir romperlas, detente y pregunta.**

1. **El contenido del mensaje, la imagen original y los datos personales NUNCA salen del dispositivo.** El análisis con Gemma corre local vía Google AI Edge / LiteRT-LM.
2. **Nada se transmite sin confirmación explícita del usuario.** No hay envío automático, ni telemetría, ni analytics.
3. **Lo único que puede viajar** al aportar: `sector`, `fecha`, `modalidad`, `rango_monto`, `hash_numero`, `hash_cuenta`. Ningún campo más. El endpoint rechaza campos extra.
4. **Sin datos personales:** no se pide nombre, correo ni teléfono. Autenticación anónima de Firebase.
5. **Ubicación solo a nivel de sector** (celda de 200–300 m). Nunca coordenada exacta.
6. **k-anonimato ≥ 3:** el panel no renderiza celdas con menos de 3 reportes.
7. **La app NO aconseja** sobre pagar o no pagar, ni sugiere contactar o bloquear al extorsionador. Es un requerimiento de responsabilidad: aconsejar mal a una víctima de extorsión puede costarle la vida.
8. **Sin flujo transfronterizo de datos** (D.S. 016-2024-JUS). Recursos GCP en región compatible.
9. **El modelo debe poder decir que no sabe.** La clasificación incluye `NO_CONCLUYENTE`. Nunca rellenar campos con valores plausibles inventados — devolver `null`.

---

## Arquitectura: dos dominios que no se tocan

```
DOMINIO CIUDADANO (offline)          │  DOMINIO INSTITUCIONAL (nube)
─────────────────────────────────────┼──────────────────────────────
Captura → Gemma 4 local → JSON       │
  ├─ Guardar (local cifrado)         │
  ├─ PDF denuncia (local)            │
  └─ Aportar ──── HTTPS POST ────────►  Cloud Run (valida esquema)
                                     │       ↓
                                     │   Firestore
                                     │       ↓ (k-anonimato ≥3)
                                     │   Panel CODISEC (Firebase Hosting)
```

- **Unidireccional.** El panel nunca consulta al móvil.
- **Sin identificadores.** No viaja UID, imagen, texto original ni número en claro.
- **Opt-in explícito.** Ningún byte sale sin que el usuario toque "Aportar".

`app/` y `panel/` son **aplicaciones separadas**, no dos vistas de la misma. No compartan base de datos local ni estado. Esa separación es la propuesta de valor del proyecto.

---

## Stack

| Componente | Tecnología |
|---|---|
| Modelo | Gemma 4 multimodal (pesos abiertos) |
| Inferencia | Google AI Edge / LiteRT-LM, en dispositivo |
| App móvil | Flutter / Dart (Android) |
| Auth | Firebase Authentication anónima |
| Endpoint | Cloud Run — Python + FastAPI + Pydantic |
| Base de datos | Firestore |
| Panel web | HTML + JS + Leaflet.js, en Firebase Hosting |
| PDF | paquete `pdf` de Flutter, generado en dispositivo |

**No sustituyas Gemma por otro modelo.** Es requisito obligatorio de la competencia y vale el 30 % del puntaje.

---

## Estructura del repositorio

```
cupo-cero/
├── README.md          entregable de la competencia
├── AGENTS.md          este archivo
├── docs/              arquitectura, requerimientos, diagrama
├── prompts/           ⭐ prompts de Gemma + schema.json
├── app/               Flutter (Android)
├── backend/           FastAPI para Cloud Run
├── panel/             Panel CODISEC (web estático)
└── data/              datasets de prueba y sintéticos
```

### Archivos con responsabilidad única — respétalos

- `app/lib/gemma/gemma_service.dart` — **el único** archivo que invoca el modelo.
- `app/lib/services/aporte_service.dart` — **el único** archivo que hace peticiones de red desde la app.
- `backend/schemas.py` — la validación Pydantic que rechaza campos extra. **Esta validación es la garantía de privacidad del sistema**; mantenla legible y comentada, va a ser mostrada a jueces.

Si necesitas red o inferencia en otro lado, es señal de que algo está mal diseñado. Pregunta antes.

---

## Contrato de datos

`prompts/schema.json` — salida de Gemma:

```json
{
  "clasificacion": "EXTORSION|AMENAZA|ESTAFA|NO_CONCLUYENTE",
  "confianza": 0.0,
  "numero_emisor": "string|null",
  "monto": {"valor": 0, "moneda": "PEN"},
  "plazo": "string|null",
  "cuenta_destino": "string|null",
  "tipo_amenaza": "string|null",
  "fecha_recepcion": "YYYY-MM-DD|null"
}
```

Campos no encontrados van en `null`, nunca cadena vacía ni valor inventado.

Payload del aporte anónimo (lo único que sale del teléfono):

```json
{
  "sector": "string",
  "fecha": "YYYY-MM-DD",
  "modalidad": "string",
  "rango_monto": "0-500|500-1500|1500-5000|5000+",
  "hash_numero": "sha256",
  "hash_cuenta": "sha256"
}
```

---

## Usabilidad — perfil del usuario real

Bodegueros y comerciantes de **40 a 65 años, educación básica, baja familiaridad digital**.

- Fuente de cuerpo **mínimo 16 pt**. Objetivos táctiles **mínimo 48×48 px**.
- **Un solo propósito por pantalla**, con un botón primario claramente dominante.
- Español claro, sin jerga técnica ni terminología jurídica innecesaria.
- El flujo de captura a PDF **no excede 4 pasos**.
- Paleta institucional sobria. **Nada de estética alarmista** — rojos de alarma, íconos de peligro parpadeantes, lenguaje de urgencia. El usuario ya está asustado.

---

## Prioridades — sprint de un día

**Núcleo irrenunciable:** adjuntar captura o pegar texto → análisis local con Gemma → extracción de 6 campos → edición manual de cada campo → PDF de denuncia con hash y marca temporal → descargar/compartir.

**Después:** aporte anónimo, endpoint, panel con mapa de calor.

**Al final o nunca:** GPS, filtros avanzados, exportaciones, historial.

> Vale más una función que nunca falla que cinco que a veces funcionan.

Prefiere soluciones simples y legibles sobre abstracciones. Este código va a ser leído por jueces en pocos minutos, no mantenido por años.

---

## Reglas de la competencia que afectan el código

- El repositorio es **público** y se usa para **validar la autenticidad** del proyecto. El uso de Gemma debe ser evidente y estar comentado, no enterrado en capas de abstracción.
- **"Información falsa" es causal de descalificación.** Aplica al código y a la UI:
  - Cualquier pantalla con datos sintéticos lleva un **banner permanente y visible**: *"Datos sintéticos de demostración"*.
  - No escribas en comentarios, README o UI afirmaciones sobre capacidades que el sistema no tiene realmente.
  - No inventes cifras ni estadísticas en documentación. Todo dato lleva URL de fuente pública (ver `data/fuentes.md`).
- No copies código de terceros sin acreditarlo.

---

## Cómo ayudar mejor

- Si una petición choca con las reglas no negociables, **dilo en vez de resolverla**.
- No agregues dependencias de analytics, crash reporting ni telemetría.
- No propongas subir imágenes o texto de mensajes a la nube "para mejorar la precisión".
- Cuando generes código de Gemma, explica el porqué de la decisión: el equipo tiene que poder defenderla ante el jurado.
- Comentarios y nombres de variables en español están bien; el equipo y los jueces son hispanohablantes.
