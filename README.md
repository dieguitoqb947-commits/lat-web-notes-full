# SnapOne

Libreta web. Escribes un borrador y, al guardar, se conserva el original y queda una versión corregida. Cada persona tiene sus propios cuadernos.

| Parte | Enlace |
| --- | --- |
| Cliente | https://lat-web-notes-full-nine-wheat.vercel.app/ |
| Servidor | https://lat-web-notes-full-nine-wheat.vercel.app/ |

## Qué puedes hacer

- Crear una cuenta e iniciar sesión. Los cuadernos y las notas son solo de quien entra.
- Crear, renombrar y borrar cuadernos. Si no hay ninguno, aparece uno llamado **Notas**.
- Crear, abrir y editar notas. **Buscar** filtra las del cuaderno abierto.
- Escribir en **Original**. Al guardar se arma la versión **Corregida**.
- Poner una etiqueta: Life, School o Work.
- Eliminar manda la nota a la papelera. Desde ahí se recupera o se borra del todo.

El título sale de la primera línea. El idioma se elige en cada nota. Si el corrector no responde, la nota se guarda igual.

## Stack

| Parte | Tecnología |
| --- | --- |
| Pantalla | React y Vite |
| API | Express y TypeScript |
| Datos | MongoDB con Mongoose |
| Sesión | JWT y bcrypt |
| Corrección | [LanguageTool](https://languagetool.org/) y reglas en el servidor |

## Local

Hace falta Node.js 20 y MongoDB (local o Atlas).

```bash
npm run install:all
cp server/.env.example server/.env
```

En Windows: `copy server\.env.example server\.env`. Completa al menos `MONGO_URI`, `JWT_SECRET` y `CLIENT_ORIGIN`.

| Variable | Uso |
| --- | --- |
| `MONGO_URI` | Dirección de MongoDB, con el nombre de la base |
| `PORT` | Puerto de la API. Por defecto `3000` |
| `JWT_SECRET` | Clave de los tokens |
| `CLIENT_ORIGIN` | Dirección del front (`http://localhost:5173`) |
| `LANGUAGETOOL_URL` | Corrector. La de ejemplo ya sirve |

```bash
npm run dev:server
npm run dev:client
```

La pantalla queda en `http://localhost:5173` y llama a `http://localhost:3000`. Si la API está en otra dirección, usa `VITE_API_URL` en `client/.env`.

## Publicar

En Vercel, un proyecto con raíz `client` (`VITE_API_URL`) y otro con raíz `server` (`MONGO_URI`, `JWT_SECRET`, `CLIENT_ORIGIN`).

```text
client/    pantalla
server/    API
```
