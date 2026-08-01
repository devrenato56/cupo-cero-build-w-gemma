# Cupo Cero — app móvil

App Flutter (Android) que convierte la captura de un mensaje extorsivo en una
denuncia formal, analizándolo con **Gemma 4 dentro del teléfono**.

## Cómo correrla

### 1. Dependencias

```bash
flutter pub get
```

### 2. Copiar el modelo al dispositivo

El archivo `.litertlm` pesa 2,4 GB y **no va dentro del APK**. Se copia una sola
vez al teléfono y sobrevive a las reinstalaciones de la app:

```bash
adb shell mkdir -p /data/local/tmp/gemma
adb push gemma-4-E2B-it.litertlm /data/local/tmp/gemma/
```

Verifica que llegó completo:

```bash
adb shell ls -l /data/local/tmp/gemma/
```

> `adb` vive en el SDK de Android, en
> `%LOCALAPPDATA%\Android\sdk\platform-tools\`. Si no lo encuentra la terminal,
> agrega esa carpeta al PATH.

La ruta está en `GemmaService.rutaModeloPorDefecto`
([lib/gemma/gemma_service.dart](lib/gemma/gemma_service.dart)). Si usas otra,
pásala al constructor: `GemmaService(rutaModelo: '...')`.

**Dónde conseguir el modelo:** `litert-community/gemma-4-E2B-it-litert-lm`. Hay
que aceptar la licencia de Gemma antes de descargarlo.

### 3. Correr

```bash
flutter run
```

La pantalla que aparece es un **banco de pruebas provisional**: carga el modelo y
analiza un mensaje de texto. No es la interfaz del producto.

## Verificar sin dispositivo

Estas dos cosas corren en la laptop, sin celular ni modelo:

```bash
flutter analyze   # el código compila y usa bien la API de flutter_gemma
flutter test      # 16 tests del parseo defensivo
```

## Estructura

```
lib/
├── main.dart                      registro del motor LiteRT-LM + diagnóstico
└── gemma/
    ├── gemma_service.dart         EL ÚNICO archivo que invoca al modelo
    └── resultado_analisis.dart    contrato de datos (espejo de prompts/schema.json)
test/
└── resultado_analisis_test.dart   parseo defensivo, sin dispositivo
```

## Privacidad

El mensaje, la imagen y los datos de la víctima **no salen del teléfono**. Lo
único que puede salir son seis campos agregados, y solo cuando la persona los
ve en pantalla y confirma el envío.

Cómo se verifica, sin tener que confiar en nuestra palabra:

**1. El análisis funciona en modo avión.** Gemma corre en el dispositivo
(RNF-01, RNF-14). Es la prueba que no admite discusión: pon el teléfono en modo
avión y analiza un mensaje.

**2. Toda la red de la app cabe en un archivo.**
[`lib/aporte/aporte_service.dart`](lib/aporte/aporte_service.dart) es el único
que importa un cliente HTTP. Se puede auditar en un minuto:

```bash
grep -rn "package:http\|HttpClient\|dart:io.*Socket" lib/
```

**3. Ese archivo solo acepta seis campos.** Su método recibe un `AporteAnonimo`,
no texto libre ni bytes. Para colar un dato de más habría que modificar también
`aporte_anonimo.dart`.

**4. El servidor rechaza lo que no corresponde.**
[`backend/schemas.py`](../backend/schemas.py) responde 422 ante cualquier campo
extra, y hay 61 tests que lo demuestran, incluidos los que intentan enviar el
texto del mensaje, la imagen, el número en claro y el UID del dispositivo.

> El APK declara `android.permission.INTERNET` desde que existe el aporte
> anónimo. Antes no lo declaraba, y esa ausencia era la garantía; ahora la
> garantía son los cuatro puntos de arriba.
