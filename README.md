# SnapOne

Libreta web inspirada en OneNote, más corta de usar. Escribes un borrador rápido y, al guardar, la app conserva ese texto y guarda otra versión corregida.

Cada persona tiene sus propios cuadernos. La pantalla tiene tres columnas: los cuadernos, las notas de ese cuaderno y la nota abierta.

## Qué puedes hacer

- Crear una cuenta e iniciar sesión. Cada cuaderno y cada nota pertenecen a quien entró.
- Crear, renombrar y borrar cuadernos. Si todavía no tienes ninguno, aparece uno llamado **Notas** y las notas que ya existían quedan ahí. Un cuaderno solo se borra si no le quedan notas vivas, y siempre tiene que quedar al menos uno. Las de la papelera no lo impiden.
- Crear, abrir, editar y eliminar notas. En el centro se ven las del cuaderno abierto, la última que tocaste arriba. El campo **Buscar** filtra esa lista por el título y por el texto, sin distinguir mayúsculas ni acentos. Eliminar manda la nota a la papelera. Desde ahí se recupera o se borra del todo.
- Escribir en **Original**. Esa es la única vista que se edita.
- Ponerle a la nota una etiqueta: Life, School o Work. Se guarda junto con el texto. Pulsar otra vez la misma la quita.
- Ver **Corregida** después de guardar. Ahí el texto tiene la ortografía revisada y la primera letra en mayúscula. Una línea que empieza por `- ` se muestra como una lista.
- El título de la lista sale solo de la primera línea. No hay un campo de título aparte.

Una nota vacía no se envía al corrector. Si el corrector no responde, la nota se guarda igual y la pantalla avisa: «Se guardó, pero no se pudo corregir la ortografía.»

El texto del borrador sale del servidor hacia [LanguageTool](https://languagetool.org/) solo para revisar la ortografía. El idioma se elige en la nota. Una palabra que ya esté bien en otro idioma frecuente, y un nombre de código como `useState` o `MongoDB`, se quedan como los escribiste. No hace falta una clave.

## Cómo está hecha

| Parte | Tecnología |
| --- | --- |
| Pantalla | React y Vite |
| API | Express y TypeScript |
| Datos | MongoDB con Mongoose |
| Sesión | JWT y contraseñas con bcrypt |
| Corrección | LanguageTool y reglas propias en el servidor |

Todas las respuestas de la API tienen esta forma:

```json
{ "success": true, "data": {}, "error": null }
```

## Puesta en marcha

Hace falta Node.js 20 o superior y un MongoDB. Puede ser uno local o un cluster de Atlas. En Atlas, el nombre de la base es el tramo final de `MONGO_URI` (por ejemplo `/notes-app`). Las colecciones se crean solas al guardar la primera cuenta o la primera nota.

Desde la raíz del proyecto:

```bash
npm run install:all
cp server/.env.example server/.env
```

En Windows, copia el archivo así:

```powershell
copy server\.env.example server\.env
```

Abre `server/.env` y pon tu `MONGO_URI` y un `JWT_SECRET` propio:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'));"
```

| Variable | Para qué sirve |
| --- | --- |
| `MONGO_URI` | Dirección de MongoDB, incluido el nombre de la base |
| `PORT` | Puerto de la API. Por defecto `3000` |
| `JWT_SECRET` | Clave con la que se firman los tokens |
| `CLIENT_ORIGIN` | Dirección del front. Tiene que coincidir con la que abre Vite |
| `LANGUAGETOOL_URL` | Dirección del corrector. La de ejemplo ya sirve |

Arranca la API:

```bash
npm run dev:server
```

Tienes que ver:

```text
Conectado a MongoDB
Servidor ejecutándose en el puerto 3000
```

En otra terminal, arranca la pantalla:

```bash
npm run dev:client
```

Se abre en `http://localhost:5173`. Si Vite usa otro puerto, cambia `CLIENT_ORIGIN` en `server/.env` y reinicia la API. Nodemon no vigila ese archivo: en la terminal del servidor escribe `rs` y pulsa Enter.

El cliente llama a `http://localhost:3000`. Si la API está en otra dirección, créalo en `client/.env`:

```text
VITE_API_URL=http://localhost:3000
```

## Publicar

La pantalla y la API se publican por separado. En los dos casos, el proyecto de Vercel usa la carpeta indicada como raíz.

| Parte | Raíz en Vercel | Variables |
| --- | --- | --- |
| Pantalla | `client` | `VITE_API_URL` con la dirección pública de la API |
| API | `server` | `MONGO_URI`, `JWT_SECRET`, `CLIENT_ORIGIN`, `LANGUAGETOOL_URL` |

`CLIENT_ORIGIN` tiene que ser la dirección del cliente publicado, por ejemplo `https://snapone.vercel.app`. La API ya se publica desde `server`, sin una carpeta de entrada aparte.

## API

Todas las rutas de cuadernos y notas piden el token en la cabecera `Authorization: Bearer <token>`.

| Método | Ruta | Descripción |
| --- | --- | --- |
| `POST` | `/auth/register` | Crea una cuenta. El cuerpo lleva `email`, `password` y `name`. El correo se guarda en minúsculas |
| `POST` | `/auth/login` | Devuelve un token y los datos de la cuenta |
| `GET` | `/auth/me` | Devuelve la cuenta del token |
| `GET` | `/health` | Responde que la API está en marcha |
| `GET` | `/languages` | Lista los idiomas del corrector. No pide token |
| `GET` | `/notebooks` | Lista tus cuadernos. Si no hay ninguno, crea **Notas** |
| `POST` | `/notebooks` | Crea un cuaderno. El cuerpo lleva `name` |
| `PATCH` | `/notebooks/:id` | Cambia el nombre |
| `DELETE` | `/notebooks/:id` | Lo borra si está vacío y no es el último |
| `GET` | `/notes` | Lista tus notas vivas, de la más reciente a la más antigua. Con `?notebook=` solo las de ese cuaderno. Con `?trash=1`, las de la papelera |
| `POST` | `/notes` | Crea una nota. El cuerpo lleva `body` y, si quieres, `notebook`, `language` y `tag` (`life`, `school` o `work`). El título lo calcula el servidor |
| `PATCH` | `/notes/:id` | Guarda el borrador, el idioma y la etiqueta, y vuelve a armar la versión corregida |
| `DELETE` | `/notes/:id` | Manda una nota tuya a la papelera. Una ajena responde 403 |
| `POST` | `/notes/:id/restore` | Saca la nota de la papelera |
| `DELETE` | `/notes/:id/permanent` | Borra la nota del todo. Una ajena responde 403 |

Al crear o editar, la nota guarda:

- `body`: el borrador, tal como lo escribiste
- `correctedBody`: el texto corregido
- `correctionFailed`: `true` si LanguageTool no respondió
- `title`: la primera línea con texto, sin el guion de una lista
- `language`: el código del idioma elegido, por ejemplo `es` o `en-US`
- `tag`: `life`, `school`, `work` o `null`

## Estructura

```text
client/    React. Páginas de sesión y la libreta de tres columnas
server/    Express. Rutas, modelos y la corrección en server/src/services
```


