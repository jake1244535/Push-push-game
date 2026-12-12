# Orbital Interceptor: Dyson Protocol

Simulador espacial y juego de acción 2D/2.5D en **HTML5 Canvas + Web Audio API** listo para jugar en navegador (GitHub Pages) y empaquetado como **app nativa de Android (APK)**.

---

## Cómo jugar en línea (GitHub Pages)

1. En tu repositorio de GitHub, ve a **Settings → Pages**.
2. En **Source**, elige **Deploy from a branch**.
3. Selecciona la rama **`main`** (o `master`) y la carpeta **`/ (root)`**, luego haz clic en **Save**.
4. Espera ~1 minuto y abre tu enlace web:
   `https://TU-USUARIO.github.io/TU-REPOSITORIO/`

---

## Cómo descargar e instalar el APK de Android

Tienes dos formas de obtener el archivo `.apk`:

### Opción 1: Automático desde GitHub (ya incluido)
Cada vez que subas cambios a GitHub, el flujo automático (`.github/workflows/build-apk.yml`) compila el proyecto y publica el archivo **`Orbital-Interceptor-Dyson-Protocol.apk`** en dos lugares:
- **Pestaña Releases** de tu repositorio (`https://github.com/TU-USUARIO/TU-REPOSITORIO/releases`) — también enlazada directamente desde el botón **ANDROID APK** en la pantalla inicial de GitHub Pages.
- **Pestaña Actions → Build Android APK → Artifacts**.

### Opción 2: Desde Google AI Studio
En el menú de configuración de Google AI Studio también puedes generar directamente el **APK / AAB** del proyecto.

---

## Controles

| Acción | Móvil (Táctil) | PC (Teclado) |
|---|---|---|
| Mover nave / Apuntar Mass Driver | Joystick izquierdo | `W A S D` o Flechas |
| Capturar / Soltar asteroide | **DYSON CLAW** | `G` |
| Retro-freno (Push-Pull) | **BRAKE THRUST** | `Espacio` |
| Recolectar chatarra (Combustible) | **HARVEST DEBRIS** | `H` |
| Escáner de Rayos X (en bahía) | **X-RAY SCAN** | `X` |
| Disparar Mass Driver (0.1c al Sol) | **MASS DRIVER** | `F` |
