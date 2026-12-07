# CLAUDE.md

Guía para Claude Code (y para cualquier persona) que trabaje en este repositorio.

## Qué es

**Listas**: app de listas de tareas (todo list) sencilla para Android.

- Crear, editar (renombrar) y borrar listas, cada una con un título.
- Dentro de cada lista: añadir, editar, marcar como hecha y borrar tareas.
- Todo se guarda en el propio teléfono. Sin servidor, sin cuentas, funciona sin internet.

## Stack

| Capa | Tecnología |
|---|---|
| Interfaz y lógica | HTML + CSS + JavaScript puro (ES modules), sin framework ni bundler |
| Persistencia | `localStorage` (clave `listas.v1`, JSON) |
| App Android | Capacitor (envuelve la web en un APK) |
| Compilación del APK | GitHub Actions (`.github/workflows/android.yml`) |
| Distribución | GitHub Releases (el APK se descarga desde el teléfono) |
| Extra | PWA (manifest + service worker), instalable también desde el navegador |

## Estructura

```
www/                  # La app web (es lo que Capacitor mete en el APK)
  index.html
  css/styles.css
  js/app.js           # Vistas, eventos y enrutado por hash (#/ y #/lista/<id>)
  js/store.js         # Lectura/escritura de datos en localStorage
  manifest.webmanifest
  sw.js               # Service worker (modo offline / PWA)
  icons/
assets/               # Iconos y splash de Android (@capacitor/assets en la CI)
package.json          # Dependencias de Capacitor
capacitor.config.json # appId: com.listas.app, webDir: www
.github/workflows/    # CI que compila y publica el APK
ETAPAS.md             # Plan de trabajo por etapas
```

La carpeta `android/` **no se versiona**: la genera la CI con `npx cap add android`.

## Modelo de datos

```json
{
  "version": 1,
  "lists": [
    {
      "id": "uuid",
      "title": "Compra",
      "createdAt": 1733580000000,
      "items": [
        { "id": "uuid", "text": "Leche", "done": false }
      ]
    }
  ]
}
```

Si cambia la forma de los datos, subir `version` y añadir una migración en `store.js`
para no perder las listas ya guardadas en el teléfono.

## Cómo probar en local

La app es estática: basta con abrir `http://localhost/Listas/www/` (XAMPP/LAMPP)
o `npx serve www`. Usar las herramientas de desarrollo del navegador en modo móvil.

## Cómo se genera el APK

1. Push a `main` → GitHub Actions instala Node y Java, ejecuta `npx cap add android`,
   `npx cap sync` y compila con Gradle.
2. Al crear un tag `vX.Y.Z` se publica el APK en GitHub Releases.
3. En el teléfono: abrir la página de Releases, descargar `listas.apk`, instalar
   (permitir "orígenes desconocidos" la primera vez).

El APK se firma siempre con la **misma clave** para que las actualizaciones se instalen
encima sin borrar los datos. La clave está en `~/listas-firma/listas.p12` (nunca en el repo)
y en los secrets `KEYSTORE_BASE64`, `KEYSTORE_PASSWORD` y `KEY_ALIAS`. La firma se pasa a
Gradle con `-Pandroid.injected.signing.*`; `versionCode` = número de ejecución de la CI.

## Convenciones

- Idioma de la interfaz y de los comentarios: español.
- Sin dependencias en tiempo de ejecución; mantener la app pequeña y sencilla.
- Diseño mobile-first, botones grandes (mínimo 44px), soporte de modo oscuro.
- Confirmar antes de borrar una lista.
- Escapar siempre el texto del usuario al pintarlo (usar `textContent`, nunca `innerHTML` con datos).
