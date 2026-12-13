# SnapOne design system

SnapOne es una app de notas. En la vista de notas no hay cabecera: la columna izquierda lleva la marca, los cuadernos y la cuenta. Al lado están la lista de notas y la nota abierta. La interfaz es clara y quieta. El amarillo señala la acción principal. El rojo solo se usa para borrar.

## Fuente

La fuente es **Outfit**. Si no carga, se usa `system-ui, sans-serif`.

| Uso | Peso |
|---|---|
| Texto de la nota, campos y párrafos | 400 |
| Botones, navegación y estados | 500 |
| Títulos de sección y de formulario | 600 |
| Nombre SnapOne | 700 |

El texto de la nota se lee a 18 px y ocupa el ancho de su columna.

## Color

| Token | Hex | Uso |
|---|---|---|
| Texto principal | `#161616` | Títulos, nota y botones |
| Texto auxiliar | `#686868` | Etiquetas, metadatos y avisos |
| Papel | `#FFFFFF` | Tarjetas, campos y paneles |
| Fondo | `#F7F7F8` | Fondo de la app |
| Borde | `#E4E4E4` | Bordes y divisores |
| Amarillo | `#DAAA1B` | Guardar, iniciar sesión y registrarse |
| Amarillo oscuro | `#7B600F` | Hover de esa acción |
| Foco y enlaces | `#967513` | Anillo de foco y enlaces |
| Peligro | `#B42318` | Borrar y errores |

El texto sobre el botón amarillo es carbón, no blanco. El amarillo no se usa para borrar.

## Forma

- Campos: radio de 6 px.
- Botones y tarjetas: radio de 10 px.
- Diálogo: radio de 16 px.
- Etiquetas Life, School y Work: píldora.
- Borde de 1 px.
- Sombra en la tarjeta del formulario y en los paneles de la vista de notas.

El foco es un anillo de 2 px en el color de foco, separado 2 px del control.

## Pantallas

**Entrar.** El hero ocupa la mitad izquierda, sobre un beige plano. Arriba hay una pastilla, luego el título en tres líneas (Escribe, SnapOne, y ordena), una frase y tres datos separados por una línea: cuadernos, corrección y etiquetas. El formulario ocupa la mitad derecha, en una tarjeta blanca sobre fondo gris. En el celular se apilan.

**Notas.** El fondo es gris y las tres zonas son paneles blancos. La columna izquierda muestra SnapOne arriba, la lista de cuadernos, la papelera y, al fondo, el nombre, el correo y cerrar sesión. Entrar y registrarse conservan la cabecera. Buscar filtra las notas ya cargadas. Si no hay coincidencias: «No encontramos notas con esa búsqueda.»

**Nota abierta.** Se escribe el original. Al guardar se conserva el borrador y se muestra la versión corregida. Las etiquetas se eligen encima del texto. Eliminar pide confirmación y mueve la nota a la papelera.

## Iconos

Trazos simples de 16 px, a la izquierda de la palabra. El botón sigue diciendo la acción, para que un lector de pantalla oiga el texto y no solo el dibujo.
