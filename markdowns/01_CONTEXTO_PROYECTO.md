# Cupo Cero — Contexto completo del proyecto

**Equipo:** Unicoders
**Integrantes:** Jeanpier Alexander Robles Fabian · Leonel Adriano Cruzado Vega · Renato Enrique Gutierrez Serra
**Evento:** AI Competition Gemma 4 — Build with Gemma, GDG Lima
**Fecha:** 01 de agosto de 2026 · ESAN University, Lima, Perú
**Versión:** 1.0 (nombre del proyecto sujeto a cambio)

---

## 1. Resumen en una línea

Cupo Cero convierte la captura de pantalla de un mensaje extorsivo en una denuncia formal lista para presentar, procesando el mensaje íntegramente en el teléfono del usuario mediante un modelo Gemma 4.

---

## 2. La problemática

### 2.1 Magnitud del delito

La extorsión y la estafa son los dos delitos de mayor crecimiento en el Perú, y comparten un mismo vector de ataque: **el mensaje digital**.

**Extorsión — escalada documentada (SIDPOL / PNP):**

| Periodo | Denuncias por extorsión | Variación |
|---|---|---|
| Ene–abr 2023 | 6 321 | — |
| Ene–abr 2024 | 7 632 | +20,7 % |
| Todo 2024 | 18 215 | — |
| Ene–abr 2025 | 9 097 | +19,2 % |
| Ene–jun 2025 | 13 667 | +25,5 % |
| Ene–ago 2025 | 18 385 | +29,3 % |
| Ene–oct 2025 | 23 213 | récord histórico |

En promedio se presenta **una denuncia por extorsión cada 19 minutos** en todo el Perú.

Ministerio Público, ene–jun 2026: **12 634 denuncias** por extorsión y chantaje ≈ 1 053 al mes, 70 al día, 3 por hora.

> ⚠️ **Nota de verificación:** el dato del Ministerio Público 2026 aún no tiene URL pública trazable en nuestra lista de fuentes. Si no se consigue el enlace antes del writeup, **se retira** y se usan las cifras SIDPOL, que sí están enlazadas. La causal de descalificación "información falsa" no distingue entre mentira y descuido.

**Estafa y delitos informáticos (Central Única de Denuncias, MININTER, abril 2026):**

| Temática | Cantidad | % |
|---|---|---|
| Estafas y otras defraudaciones | 313 | 31,2 % |
| Delitos informáticos | 196 | 19,6 % |
| Conductas indebidas personal policial | 177 | 17,7 % |
| Violencia contra la mujer y grupo familiar | 150 | 15,0 % |
| Maltrato animal | 54 | 5,4 % |
| Puntos de venta de drogas | 44 | 4,4 % |
| Extorsión | 27 | 2,7 % |
| Trata de personas | 18 | 1,8 % |
| Extorsión "gota a gota" | 3 | 0,3 % |
| **Total** | **1 002** | **100 %** |

**50,8 %** de las denuncias ciudadanas admitidas corresponden a estafas, defraudaciones y delitos informáticos — exactamente el problema que Cupo Cero atiende.

### 2.2 Distribución territorial

- **Por región (SIDPOL, ene–oct 2025):** Lima Metropolitana 9 750 denuncias (>30 % nacional); La Libertad 3 789.
- **Por distrito fiscal (MP, 1er semestre 2026):** Lima Este 1 638 · La Libertad 1 435 · Lima Centro 1 309 · Lima Norte 1 163 · Lima Sur 1 155. Los cinco reúnen el **53,3 %** nacional.
- **Por distrito geográfico:** Trujillo, San Juan de Lurigancho, Cercado de Lima, Ate y Callao.

La extorsión se concentra en distritos **populosos y periféricos**, no en los de mayor poder adquisitivo.

### 2.3 El sector más golpeado: el comercio de barrio

Asociación de Bodegueros del Perú: **99 %** de sus asociados sufrió extorsión en los últimos años; algunos negocios destinan hasta **S/ 7 000 mensuales** a seguridad. Entre 2023 y 2024 cerraron cerca de **3 000 bodegas** por esta presión.

### 2.4 El hallazgo central: el subregistro estructural

El problema de fondo **no es el volumen de mensajes, es el silencio de las víctimas.**

- Solo el **15,5 %** de la población víctima de un delito presenta denuncia (INEI).
- Solo el **4,7 %** de las víctimas registraba denuncias previas en los sistemas del Ministerio Público.
- Razones para no denunciar (INEI): *"es una pérdida de tiempo"* **33,4 %** · *"desconoce al delincuente"* 21,1 % · *"delito de poca importancia"* 14,2 %. En la medición del MP: 28,2 % pérdida de tiempo y **19,6 % temor a represalias**.

**Consecuencia estructural:** los mapas del delito que la **Ley N.º 27933** obliga a elaborar a los gobiernos locales se construyen sobre *denuncias*, no sobre *delitos*. Los distritos con mayor cultura de denuncia aparecen sobrerrepresentados frente a distritos populosos donde el delito es mayor pero la denuncia es mínima. **El patrullaje y el presupuesto se asignan según dónde se denuncia, no según dónde se delinque.** Hoy las municipalidades planifican sobre menos del 5 % de los hechos reales.

**La distorsión es verificable.** Distritos con mayor proporción de víctimas medida por encuesta: San Juan de Miraflores (40,0 %), Puente Piedra (35,5 %), San Juan de Lurigancho (33,2 %), Carabayllo (32,9 %), Villa El Salvador (32,5 %) — periféricos, no los de mayor densidad policial.

### 2.5 La incertidumbre de las cifras oficiales

Entre enero y abril de 2025 la PNP registró **5 781** denuncias por extorsión en SIDPOL mientras el Ministerio Público registró **8 105** en el mismo periodo. Un análisis independiente detectó que más de **2 300** denuncias de 2025 no habrían sido registradas en el sistema usado por el Gobierno. Si las cifras oficiales difieren en más del 40 % entre entidades, la magnitud real es aún mayor que la reportada.

### 2.6 El círculo cerrado

```
Miedo + fricción → no se denuncia → no hay datos → no hay investigación
        ↑                                                    ↓
        └──────── las bandas operan sin costo ←──────────────┘
```

Cupo Cero rompe el círculo por el eslabón más barato de intervenir: **la fricción de denunciar.**

---

## 3. La solución

### 3.1 Funcionalidad estrella

**De captura de pantalla a denuncia formal, sin que el mensaje salga del teléfono.**

1. El usuario adjunta la captura del mensaje (o pega el texto).
2. Gemma 4, ejecutándose localmente, **extrae los datos estructurados**: número emisor, monto exigido, plazo, cuenta de destino, tipo de amenaza y fecha de recepción.
3. **Clasifica** la modalidad conforme a la tipificación penal peruana: `EXTORSIÓN · AMENAZA · ESTAFA · NO CONCLUYENTE`.
4. El usuario **revisa y edita** cada campo (pantalla de revisión, paso 3 de 4).
5. Se **redacta un PDF de denuncia** con los hechos ordenados cronológicamente y la evidencia sellada con hash y marca temporal, conforme al **art. 328 del Nuevo Código Procesal Penal**.

### 3.2 Las tres rutas del usuario

Terminado el análisis, el usuario elige **una acción excluyente**:

| Ruta | Qué ocurre | ¿Sale algo del teléfono? |
|---|---|---|
| **Guardar** | Evidencia cifrada en el dispositivo | No |
| **Denunciar** | Genera el PDF formal, descargable y compartible | No |
| **Aportar** | Envía solo el patrón agregado y anonimizado | Sí, y solo esto |

**Ninguna información se transmite sin confirmación explícita.**

### 3.3 Componente institucional — Panel CODISEC

Los aportes anónimos alimentan una interfaz web para municipalidades:

- **Mapa de calor** por sector, con métricas de resumen (reportes del periodo, variación, monto promedio exigido, sector más afectado).
- **Alertas de modalidades emergentes** (gota a gota, falso sindicato, ciber-extorsión de fotos, cobro de cupo).
- **Tabla de patrones recurrentes** con identificador enmascarado, repeticiones, fechas activas y sectores impactados.
- **Reportes exportables** en PDF/Excel como insumo del Plan de Acción Distrital de Seguridad Ciudadana.

Opera exclusivamente sobre datos agregados, con **umbral de k-anonimato ≥ 3** por celda.

### 3.4 Principio de diseño no negociable

> **El contenido del mensaje, la imagen original y los datos personales del usuario nunca abandonan el dispositivo.**

Este principio responde a dos cosas a la vez: al **temor a represalias** documentado en las víctimas (19,6 %) y al **Decreto Supremo N.º 016-2024-JUS**, vigente desde marzo de 2025, que restringe el flujo transfronterizo de datos personales.

---

## 4. Arquitectura

### 4.1 Los dos dominios

```
DOMINIO CIUDADANO (offline)          │  DOMINIO INSTITUCIONAL (nube)
─────────────────────────────────────┼──────────────────────────────
Captura → Gemma 4 local → JSON       │
  ├─ Guardar (local cifrado)         │
  ├─ PDF denuncia (local)            │
  └─ Aportar ──── HTTPS POST ────────►  Cloud Run (valida esquema)
       {sector, fecha, modalidad,    │       ↓
        rango_monto, hash_num,       │   Firestore
        hash_cuenta}                 │       ↓ (k-anonimato ≥3)
                                     │   Panel CODISEC (Firebase Hosting)
```

### 4.2 Las tres reglas de la frontera

1. **Unidireccional.** El panel nunca consulta al móvil. No hay canal de vuelta.
2. **Sin identificadores.** No viaja el UID, ni la imagen, ni el texto original, ni el número en claro. Solo sector (celda de 200–300 m), fecha, modalidad, rango de monto y hashes.
3. **Opt-in explícito.** Ningún byte sale del teléfono sin que el usuario toque "Aportar".

> **Frase para el pitch:** *"La app y el panel comparten un solo dato: el patrón. Nunca la víctima."*

La frontera entre ambos dominios es la pieza de diseño más importante del sistema: **nada que cruce esa línea puede identificar a una víctima.**

### 4.3 Stack tecnológico

| Capa | Tecnología | Rol |
|---|---|---|
| Modelo de IA | **Gemma 4 multimodal** | Extracción y clasificación del mensaje |
| Ejecución en el borde | **Google AI Edge (LiteRT-LM)** | Corre Gemma dentro del dispositivo, sin red |
| Aplicación móvil | **Flutter (Android)** | Interfaz del ciudadano |
| Autenticación | **Firebase Authentication** (anónimo) | Identifica el dispositivo sin datos personales |
| Backend / endpoint | **Cloud Run** | Recibe y valida el paquete agregado |
| Base de datos | **Firestore** | Almacena los reportes agregados |
| Panel institucional | **Firebase Hosting** | Sirve la web del Panel CODISEC |
| Generación de PDF | Librería local (paquete `pdf` de Flutter) | Construye la denuncia sin pasar por servidor |
| Prototipado y pruebas | **Google AI Studio** | Valida prompts de extracción antes de integrarlos |
| Prototipo visual | **Stitch** | Diseño de pantallas (ya generado) |

---

## 5. Público objetivo y modelo de negocio

### 5.1 Público objetivo

No es un perfil socioeconómico único, sino **cualquier persona o negocio que reciba un mensaje de extorsión o estafa por mensajería instantánea**, con mayor concentración en Lima Este, Lima Norte, Lima Sur y La Libertad.

- **Segmento comercial** (bodegueros, mypes): mayor exposición recurrente por cobro de cupos.
- **Población general**: mayor volumen por estafas digitales puntuales.

Perfil de diseño de interfaz: usuarios de **40 a 65 años, educación básica, baja familiaridad digital**.

### 5.2 Modelo B2B2C

- **Lado gratuito (B2C):** el ciudadano usa la app sin costo, sin límite y sin registro. Recibe documentación rápida de evidencia y una denuncia lista.
- **Lado pagado (B2B):** las municipalidades pagan por el Panel CODISEC a través de sus comités de seguridad ciudadana.

**La víctima nunca es el cliente que paga.** Cobrarle a alguien que ya está siendo extorsionado sería moralmente inaceptable y mataría la adopción. El costo se traslada a quien tiene la obligación legal (Ley 27933) y el presupuesto: el Estado local.

**Qué se vende exactamente** — no el dato de ninguna víctima, sino un servicio de tres componentes:
a) Mapa de calor georreferenciado por sector, para priorizar el despliegue de serenazgo.
b) Alertas de modalidades emergentes, para emitir comunicados preventivos antes de que un modus operandi se masifique.
c) Reportes periódicos con metodología citable para el Plan de Acción Distrital.

---

## 6. Prototipo visual existente (Stitch)

**App ciudadana:**
- Inicio: botón dominante "Reportar un mensaje" + promesa de privacidad.
- Captura: adjuntar screenshot o pegar texto manualmente.
- Paso 3/4: revisión de los 6 campos, cada uno editable con ícono de lápiz.
- Vista previa: denuncia formal con referencia y sello, botones Descargar / Compartir / Editar datos.
- Historial de casos con estados **Denunciado / Aportado / Guardado**.

**Panel institucional:**
- Mapa de calor con Resumen Operativo (reportes semana, monto promedio S/ 1 200, sector más crítico).
- Alertas por modalidad con fragmento interceptado y botón "Generar Comunicado".
- Patrones con ID enmascarado, modus operandi, repeticiones, línea de tiempo.
- Reportes exportables PDF/Excel con metodología CODISEC.

---

## 7. Riesgos y cuellos de botella conocidos

| # | Riesgo | Mitigación |
|---|---|---|
| 1 | **Precisión de extracción.** "500 soles" vs "S/500" vs "quinientos" confunden el parseo | Edición manual (RF-11) y function calling con esquema forzado |
| 2 | **Calidad de imagen real.** Capturas borrosas, dedo tapando, foto de pantalla con otro celular | Probar con "capturas feas" a propósito; ingreso manual de texto como alternativa |
| 3 | **Falsos positivos/negativos.** Cobrador agresivo legítimo vs. extorsión sutil ("tu negocio está bonito, cuídalo") | Categoría `NO CONCLUYENTE` obligatoria; tener un caso límite preparado que falle con gracia |
| 4 | **Huevo y gallina.** El mapa solo vale con masa crítica, pero nadie usa la app si el mapa está vacío | El valor al primer usuario es el PDF, no el mapa. El mapa es valor para el B2B |
| 5 | **Sobre-prometer en la demo.** Panel con datos sintéticos presentado como real | Declararlo de entrada, con banner permanente en pantalla |
| 6 | **Tiempo de inferencia en dispositivo** | Seleccionar la variante más ligera de Gemma 4 con calidad aceptable |
| 7 | **Fidelidad del formato legal** | Obtener un modelo oficial de escrito de denuncia antes del evento |

> **Regla de oro para la demo:** si el sistema falla, que diga *"no concluyente"*, nunca que invente datos.

---

## 8. Fuentes de datos

### 8.1 Usadas en el documento

| Fuente | Dato aportado | URL |
|---|---|---|
| INEI — Informe Técnico Estadísticas de Seguridad Ciudadana | 15,5 % de víctimas que denuncia; razones de no denuncia | https://www.inei.gob.pe/media/MenuRecursivo/boletines/informe_seguridad_ciudadana.pdf |
| INEI — Colección de boletines de Seguridad Ciudadana | Índice de todas las ediciones | https://www.gob.pe/institucion/inei/colecciones/6094-estadisticas-de-seguridad-ciudadana |
| MININTER — Reporte SIDPOL enero 2026 | Mapa de calor por región, crecimiento | https://observatorio.mininter.gob.pe/sites/default/files/proyecto/archivos/Reporte_SIDPOL_Enero2026.pdf |
| MININTER — Reporte SIDPOL octubre 2025 | 23 213 denuncias ene–oct 2025 | https://observatorio.mininter.gob.pe/sites/default/files/proyecto/archivos/Reporte_denuncias_OCT2025.pdf |
| MININTER — Reporte SIDPOL diciembre 2024 | 18 215 denuncias, cierre 2024 | https://observatorio.mininter.gob.pe/sites/default/files/proyecto/archivos/Reporte_denuncias_DIC2024.pdf |
| MININTER — Base de datos hechos delictivos SIDPOL | Datos crudos | https://observatorio.mininter.gob.pe/proyectos/base-de-datos-hechos-delictivos-basados-en-denuncias-en-el-sidpol |
| MININTER — gob.pe, Reporte Denuncias SIDPOL 2024 | Serie 2024 | https://www.gob.pe/institucion/mininter/informes-publicaciones/6539974-reporte-denuncias-registradas-en-el-sidpol-2024 |

### 8.2 Complementarias a explorar

- Mapa del Delito Georreferenciado — https://observatorio.mininter.gob.pe/MapaDelDelitoGeorreferenciado
- Ficha de servicio del Mapa del Delito — https://www.gob.pe/33281-observatorio-nacional-de-seguridad-ciudadana-mapa-del-delito-georreferenciado
- Base de Datos del Observatorio — https://observatorio.mininter.gob.pe/basededatos
- Central Única de Denuncias — https://observatorio.mininter.gob.pe/central-unica-de-denuncias
- Indicador Nacional — https://observatorio.mininter.gob.pe/content/indicador-nacional
- Incidencia Delictiva Provincial — https://observatorio.mininter.gob.pe/content/incidencia-delictiva-provincial
- Reporte Macro Región Centro, octubre 2025 — https://observatorio.mininter.gob.pe/sites/default/files/proyecto/archivos/Reporte-Macro-Region-Centro-octubre-2025.pdf
- Reporte SIDPOL enero 2025 — https://observatorio.mininter.gob.pe/sites/default/files/proyecto/archivos/Reporte_denuncias_ENE2025%20(1).pdf
- Portal del Observatorio — https://observatorio.mininter.gob.pe/

### 8.3 Regla de citación

**Todo dato que aparezca en el writeup o en el pitch debe ser trazable a una URL pública.** Dato sin fuente = dato eliminado. No vale la pena arriesgar la descalificación por una cifra.

---

## 9. Marco normativo aplicable

| Norma | Relevancia |
|---|---|
| **Ley N.º 27933** — Sistema Nacional de Seguridad Ciudadana | Obliga a los gobiernos locales a elaborar mapa del delito y Plan de Acción Distrital. Es la puerta de entrada comercial del Panel CODISEC |
| **Ley N.º 29733** — Protección de Datos Personales | Marco general de cumplimiento |
| **D.S. N.º 016-2024-JUS** (vigente desde marzo 2025) | Restringe el flujo transfronterizo de datos personales. Justifica normativamente el procesamiento local |
| **Art. 328 del NCPP** | Requisitos formales del escrito de denuncia. Define la plantilla del PDF |
| **Tipificación penal peruana de extorsión** | Base de la clasificación que hace Gemma |

---

## 10. Los tres argumentos que ganan la ronda

1. **El problema no es el delito, es el dato.** Las municipalidades planifican seguridad sobre menos del 5 % de los hechos reales.
2. **La privacidad no es una promesa, es una arquitectura.** El mensaje no sale del teléfono porque Gemma corre en el teléfono. Es verificable en el código.
3. **La víctima no paga nunca.** El modelo B2B2C traslada el costo a quien tiene la obligación legal y el presupuesto.
