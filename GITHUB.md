# Subir este proyecto a GitHub

El repositorio ya está listo para subir. Sigue estos pasos.

## 1. Crear el repositorio en GitHub

1. Entra en [github.com](https://github.com) e inicia sesión.
2. Clic en **+** (arriba a la derecha) → **New repository**.
3. Configura:
   - **Repository name:** por ejemplo `AppMonitoreoCO2` o `monitoreo-co2`
   - **Description:** (opcional) "App de monitoreo de calidad del aire con ThingSpeak y Firebase"
   - **Visibility:** Public o Private, como prefieras
   - **No** marques "Add a README", "Add .gitignore" ni "Choose a license" (ya los tienes en el proyecto).
4. Clic en **Create repository**.

## 2. Conectar tu proyecto local con GitHub

En la terminal, dentro de la carpeta del proyecto, ejecuta (sustituye `TU_USUARIO` y `NOMBRE_REPO` por los tuyos):

```bash
git remote add origin https://github.com/TU_USUARIO/NOMBRE_REPO.git
```

Ejemplo si tu usuario es `janne` y el repo se llama `AppMonitoreoCO2`:

```bash
git remote add origin https://github.com/janne/AppMonitoreoCO2.git
```

## 3. Subir el código

```bash
git push -u origin master
```

Si GitHub te creó el repo con rama `main` en lugar de `master`, usa:

```bash
git branch -M main
git push -u origin main
```

La primera vez puede pedirte usuario y contraseña. En GitHub ya no se usan contraseñas normales; usa un **Personal Access Token** como contraseña, o configura SSH.

---

## Resumen rápido

| Paso | Acción |
|------|--------|
| 1 | GitHub → New repository → nombre (ej. `AppMonitoreoCO2`) → Create |
| 2 | `git remote add origin https://github.com/TU_USUARIO/NOMBRE_REPO.git` |
| 3 | `git push -u origin master` (o `main` si aplica) |

---

**Importante:** `src/config.js` no se sube a GitHub (está en `.gitignore`) porque contiene claves. Quien clone el repo debe copiar `src/config.example.js` a `src/config.js` y rellenar sus propias claves.
