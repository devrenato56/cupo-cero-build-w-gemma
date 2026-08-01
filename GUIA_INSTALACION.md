# Guía de instalación y arranque — Cupo Cero

Este proyecto tiene tres partes independientes que puedes instalar por separado según lo que necesites tocar:

| Componente | Carpeta | Stack |
|---|---|---|
| App móvil | `app/` | Flutter (Android) + modelo Gemma local (LiteRT-LM) |
| Backend | `backend/` | Python + FastAPI + Firestore, desplegado en Cloud Run |
| Panel web | `panel/` | HTML/CSS/JS estático, desplegado en Firebase Hosting |

Si solo vas a tocar el panel, no necesitas Flutter ni Python. Si solo vas a tocar el backend, no necesitas Flutter. Instala solo lo que corresponda a tu tarea.

---

## 1. Software necesario

### 1.1 Git
Ya lo tienes si pudiste clonar el repo. Si no:
- **Instalador:** https://git-scm.com/downloads
- **Comando (winget, más rápido):**
  ```powershell
  winget install --id Git.Git -e
  ```

### 1.2 Python 3.12+ (para el backend)
- **Instalador:** https://www.python.org/downloads/
- **Comando (winget, más rápido):**
  ```powershell
  winget install --id Python.Python.3.12 -e
  ```
> El proyecto se probó con Python 3.14 (ver `backend/__pycache__`), pero cualquier versión ≥3.12 funciona con las dependencias listadas.

### 1.3 Flutter SDK (para la app móvil)
- **Instalador manual (más control):** https://docs.flutter.dev/get-started/install/windows
- **Comando (winget, más rápido):**
  ```powershell
  winget install --id Google.FlutterSDK -e
  ```
Después de instalar, verifica todo con:
```powershell
flutter doctor
```

### 1.4 Android Studio + Android SDK (requerido por Flutter para compilar/correr en Android)
- **Instalador:** https://developer.android.com/studio
- **Comando (winget, más rápido):**
  ```powershell
  winget install --id Google.AndroidStudio -e
  ```
Desde Android Studio, instala al menos un SDK Platform y crea/conecta un dispositivo (emulador o físico con depuración USB activada).

`adb` queda instalado dentro del SDK en:
```
%LOCALAPPDATA%\Android\sdk\platform-tools\
```
Agrega esa ruta al PATH si la terminal no encuentra `adb`.

### 1.5 Node.js (opcional, solo si vas a usar herramientas del panel o Firebase CLI)
- **Instalador:** https://nodejs.org/
- **Comando (winget, más rápido):**
  ```powershell
  winget install --id OpenJS.NodeJS.LTS -e
  ```

### 1.6 Firebase CLI (para desplegar el panel a Firebase Hosting)
Requiere Node.js instalado primero.
```powershell
npm install -g firebase-tools
```
No hay alternativa de instalador binario independiente recomendada por Firebase para Windows; `npm` es la vía estándar y más rápida.

### 1.7 Google Cloud CLI (opcional, solo si vas a desplegar el backend a Cloud Run o administrar Firestore desde consola)
- **Instalador:** https://cloud.google.com/sdk/docs/install
- **Comando (winget, más rápido):**
  ```powershell
  winget install --id Google.CloudSDK -e
  ```

### Resumen de velocidad de instalación
En todos los casos donde existen ambas opciones, **`winget` es más rápido** que descargar e instalar manualmente el instalador desde el navegador (menos clics, no requiere abrir el instalador gráfico). La excepción es Firebase CLI, que solo se instala vía `npm`.

---

## 2. Pasos para inicializar el proyecto

### 2.1 Clonar el repositorio
```powershell
git clone <url-del-repo>
cd cupo-cero-unicoders
```

### 2.2 Backend (FastAPI)

```powershell
cd backend
python -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
.venv\Scripts\python.exe -m pip install -r requirements-dev.txt   # solo si vas a correr tests
```

Correr el servidor en local:
```powershell
.venv\Scripts\python.exe -m uvicorn main:app --reload
```
El servicio queda disponible en `http://127.0.0.1:8000`. Sin credenciales de Google Cloud, los aportes se guardan en memoria automáticamente (no hace falta configurar Firestore para desarrollar).

Correr los tests (61 tests sobre el contrato y el endpoint):
```powershell
.venv\Scripts\python.exe -m pytest -v
```

**Solo si necesitas conectar a Firestore real** (por ejemplo para probar `sembrar.py`):
1. Autentícate con `gcloud auth application-default login` (requiere Google Cloud CLI, sección 1.7).
2. El proyecto de Firebase/GCP es `cupo-cero-hackathon` (ver `.firebaserc`).
3. Nunca subas archivos `*serviceAccount*.json` — ya están en `.gitignore`.

Cargar datos sintéticos de prueba en Firestore (opcional, requiere credenciales):
```powershell
cd backend
python sembrar.py --sembrar
```

### 2.3 App móvil (Flutter)

```powershell
cd app
flutter pub get
```

Verificar sin dispositivo (no requiere celular ni modelo):
```powershell
flutter analyze
flutter test
```

Para correr la app con el modelo de IA real necesitas copiar el modelo Gemma al dispositivo (pesa 2.4 GB, no va dentro del APK):
```powershell
adb shell mkdir -p /data/local/tmp/gemma
adb push gemma-4-E2B-it.litertlm /data/local/tmp/gemma/
adb shell ls -l /data/local/tmp/gemma/
```
El modelo se descarga desde `litert-community/gemma-4-E2B-it-litert-lm` (hay que aceptar la licencia de Gemma antes).

Correr la app:
```powershell
flutter run
```

### 2.4 Panel web (estático)

No requiere build ni instalación de dependencias — es HTML/CSS/JS plano. Para verlo en local, cualquier servidor estático sirve, por ejemplo:
```powershell
cd panel
npx serve .
```
o simplemente abre `panel/index.html` en el navegador.

El panel ya apunta a un backend desplegado en Cloud Run (`https://cupo-cero-api-44876315078.southamerica-west1.run.app`), así que **funciona sin correr el backend en local**. Si quieres que use tu backend local, cambia la constante `API` en [panel/panel.js](panel/panel.js).

Credencial de acceso de la demo (definida en `panel/acceso.js`): `codisec2026`.

Para desplegar el panel a Firebase Hosting (requiere Firebase CLI, sección 1.6):
```powershell
firebase login
firebase deploy --only hosting
```

### 2.5 Variables de entorno relevantes (backend)

| Variable | Default | Uso |
|---|---|---|
| `ORIGENES_PERMITIDOS` | URLs de Firebase Hosting del proyecto | Orígenes permitidos por CORS |
| `LIMITE_ENVIOS` | `20` | Máximo de aportes por IP en la ventana de tiempo |
| `VENTANA_SEGUNDOS` | `3600` | Ventana de tiempo para el límite de tasa |
| `K_SERVICE` | (la define Cloud Run automáticamente) | Si está presente, usa Firestore; si no, usa memoria |

---

## 3. Checklist rápido

- [ ] Git instalado
- [ ] Python 3.12+ instalado → backend
- [ ] Flutter + Android Studio instalados → app móvil
- [ ] `flutter doctor` sin errores bloqueantes
- [ ] `pip install -r requirements.txt` corrido en `backend/.venv`
- [ ] `flutter pub get` corrido en `app/`
- [ ] (Opcional) Node.js + Firebase CLI si vas a desplegar el panel
- [ ] (Opcional) Google Cloud CLI si vas a tocar Firestore/Cloud Run reales
