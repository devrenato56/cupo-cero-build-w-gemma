# Formato de denuncia formal — Cupo Cero

Especificación del documento PDF que genera la app en el flujo de "Generar denuncia formal" (RF-15, RF-16, RF-17).

---

## 1. Base legal

| Artículo | Qué regula | Por qué importa aquí |
|---|---|---|
| **Art. 200 del Código Penal** | Tipifica el delito de extorsión | Fundamento de derecho: qué se está denunciando |
| **Art. 328 del NCPP** (Decreto Legislativo 957, modificado por Ley N.º 32332 del 13/05/2025) | Contenido y forma de la denuncia | Fundamento formal: cómo debe presentarse la denuncia para ser válida |

### Texto vigente del Art. 328 NCPP

> *"Toda denuncia debe contener la identidad del denunciante, una narración detallada y veraz de los hechos, y —de ser posible— la individualización del presunto responsable. La denuncia podrá formularse por cualquier medio: si es escrita, el denunciante firmará y colocará su impresión digital; si es verbal se sentará el acta respectiva; si es digital, se realizará a través de la plataforma Denuncia Digital, con identificación mediante la Plataforma Nacional de Identificación y Autenticación de la Identidad Digital (ID Perú)."*

**Fuente:** Código Procesal Penal, D. Leg. 957, Art. 328, modificado por Ley 32332.
https://lpderecho.pe/nuevo-codigo-procesal-penal-peruano-actualizado/

**Dato relevante para el pitch:** la ley peruana ya reconoce explícitamente la denuncia digital como modalidad válida desde mayo de 2025. Cupo Cero no inventa un mecanismo paralelo al sistema legal — se apoya en una vía que la ley ya contempla.

---

## 2. La tensión de diseño y su resolución

El Art. 328 exige la **identidad del denunciante**. RF-01 exige **autenticación anónima, sin nombre, correo ni teléfono**. Estas dos reglas chocan si la app intenta resolverlas de la misma forma.

**Decisión: el PDF se genera con espacios en blanco para los datos del denunciante.** El sistema nunca pregunta, captura, ni almacena esa información en ningún punto del flujo — el usuario completa esos campos a mano (a lapicero, o escribiendo directamente sobre el PDF con cualquier lector) en el momento de presentar la denuncia, fuera del sistema.

Esto permite sostener, sin matices ni excepciones, que **el sistema no captura datos personales en ningún momento** (RF-01, RNF-06) — porque es literalmente cierto.

---

## 3. Estructura del documento

```
┌─────────────────────────────────────────────┐
│   SEÑOR FISCAL PROVINCIAL PENAL DE           │
│   ___________________________ (en blanco)   │
├─────────────────────────────────────────────┤
│ I.   DATOS DEL DENUNCIANTE                   │
│      Nombre: _______________ (en blanco)     │
│      DNI: __________________ (en blanco)     │
│      Domicilio: ____________ (en blanco)     │
├─────────────────────────────────────────────┤
│ II.  HECHOS DENUNCIADOS                      │
│      Narración generada a partir de los      │
│      campos extraídos por Gemma:             │
│      fecha, tipo de amenaza, plazo, monto    │
├─────────────────────────────────────────────┤
│ III. DATOS DEL PRESUNTO RESPONSABLE          │
│      (de ser posible, según Art. 328)        │
│      Número emisor, cuenta de destino        │
├─────────────────────────────────────────────┤
│ IV.  FUNDAMENTOS DE HECHO Y DE DERECHO       │
│      Art. 200 Código Penal (extorsión)       │
│      Art. 328 NCPP (forma de la denuncia)    │
├─────────────────────────────────────────────┤
│ V.   MEDIOS PROBATORIOS                      │
│      Evidencia + hash SHA-256 + timestamp    │
│      (RF-16, cadena de custodia)             │
├─────────────────────────────────────────────┤
│ VI.  PETITORIO                               │
│      "Solicito se admita la denuncia y se    │
│      dé el trámite de ley."                  │
├─────────────────────────────────────────────┤
│      Fecha: ____________ (en blanco)         │
│      Firma: ____________ (en blanco)         │
│      Huella digital: ___ (en blanco, opc.)   │
└─────────────────────────────────────────────┘
```

---

## 4. Mapeo de campos — de `schema.json` al documento

| Campo de `prompts/schema.json` | Va en la sección | Cómo se usa |
|---|---|---|
| `clasificacion` | IV. Fundamentos | Determina si se cita Art. 200 CP (extorsión) u otro tipo penal |
| `numero_emisor` | III. Presunto responsable | Tal cual, o enmascarado si se prefiere en el PDF impreso |
| `monto.valor` / `monto.moneda` | II. Hechos | "...exigiendo el pago de S/ [valor]..." |
| `plazo` | II. Hechos | "...bajo amenaza de [tipo_amenaza] en un plazo de [plazo]..." |
| `cuenta_destino` | III. Presunto responsable | Cuenta a la que se exige el depósito |
| `tipo_amenaza` | II. Hechos | Redactado en la narración cronológica |
| `fecha_recepcion` | II. Hechos | Fecha del hecho denunciado |

**Regla de redacción:** si un campo llegó como `null` (Gemma no lo encontró y el usuario no lo completó en la pantalla de revisión, RF-11), ese dato se omite de la narración — nunca se rellena con un valor genérico ni se inventa. Es preferible una denuncia con un campo menos que una con un dato falso.

---

## 5. Lo que NO va en el documento

- Nombre, DNI o cualquier dato personal del denunciante generado por el sistema (quedan en blanco, sección 2)
- La imagen original del mensaje (solo el hash + timestamp, no el archivo)
- Cualquier recomendación de pagar, no pagar, contactar o bloquear al extorsionador (RF-19)
- Datos inventados en campos que Gemma no pudo extraer

---

## 6. Nota sobre la fuente de este formato

No existe un formato único "oficial" de denuncia descargable directamente del Poder Judicial o el Ministerio Público con este layout exacto. La estructura anterior surge de la convergencia de varios modelos de denuncia penal usados por estudios legales y guías jurídicas peruanas (ver referencias), todos consistentes entre sí en estos seis bloques, más el texto legal verificado del Art. 328 NCPP tomado directamente del código actualizado.

**Referencias consultadas:**
- https://lpderecho.pe/nuevo-codigo-procesal-penal-peruano-actualizado/ (texto legal del Art. 328, actualizado a 2026)
- https://modelo.pe/denuncia-penal-por-extorsion/ (estructura de denuncia por extorsión, Art. 200 CP)
- https://es.slideshare.net/LuisRosado/modelo-de-denuncia-fiscalia (estructura general de denuncia ante Fiscalía)
