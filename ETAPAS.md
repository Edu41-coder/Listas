# Etapas del proyecto

## Etapa 0 — Preparación
- [ ] Dar permisos de escritura a la carpeta del proyecto
- [x] `CLAUDE.md` y este plan
- [ ] `git init`
- [x] `.gitignore`

## Etapa 1 — App web funcional
- [x] Estructura `www/` (HTML, CSS, JS)
- [x] `store.js`: guardar/cargar listas en `localStorage`
- [x] Vista de listas: crear, renombrar, borrar (con confirmación)
- [x] Vista de una lista: añadir, editar, marcar y borrar tareas
- [x] Diseño móvil y modo oscuro
- [ ] Probar en el navegador (`http://localhost/Listas/www/`)

## Etapa 2 — PWA
- [x] `manifest.webmanifest` e iconos
- [x] Service worker para funcionar sin conexión

## Etapa 3 — Capacitor
- [x] `package.json` con `@capacitor/core`, `@capacitor/cli`, `@capacitor/android`
- [x] `capacitor.config.json` (appId `com.listas.app`, webDir `www`)

## Etapa 4 — Subir a GitHub
- [ ] Crear el repositorio en GitHub
- [ ] Primer commit y push

## Etapa 5 — Compilar el APK con GitHub Actions
- [ ] Generar una clave de firma (keystore) y guardarla en los secrets del repo
- [ ] Workflow `.github/workflows/android.yml`: compila el APK firmado
- [ ] Al crear un tag `vX.Y.Z`, publicar el APK en GitHub Releases

## Etapa 6 — Instalar en el teléfono
- [ ] Descargar `listas.apk` desde Releases en el Android
- [ ] Permitir instalar desde orígenes desconocidos e instalar
- [ ] Probar: crear, editar y borrar listas y tareas; cerrar y reabrir la app

## Etapa 7 — Mejoras opcionales
- [ ] Reordenar tareas y listas arrastrando
- [ ] Exportar/importar copia de seguridad (JSON)
- [ ] Publicar también la PWA en GitHub Pages
