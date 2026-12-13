# SnapOne design system

SnapOne es una app de notas con tres columnas: cuadernos, notas y la nota abierta. La interfaz es clara y quieta. El contenido de la nota ocupa el centro. El amarillo señala la acción principal. El rojo solo se usa para borrar.

## Fuente

La fuente es **Outfit**. Si no carga, se usa `system-ui, sans-serif`.

| Uso | Peso |
|---|---|
| Texto de la nota, campos y párrafos | 400 |
| Botones, enlaces de la cabecera y estados | 500 |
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
- Sombra solo en la tarjeta del formulario.

El foco es un anillo de 2 px en el color de foco, separado 2 px del control.

## Pantallas

**Entrar.** El hero, con el nombre y una frase, ocupa la mitad izquierda. El formulario ocupa la mitad derecha, en una tarjeta blanca. En el celular se apilan.

**Notas.** Columna de cuadernos, lista de notas del cuaderno abierto y la nota. La papelera vive al fondo de los cuadernos. Buscar filtra las notas ya cargadas. Si no hay coincidencias: «No encontramos notas con esa búsqueda.»

**Nota abierta.** Se escribe el original. Al guardar se conserva el borrador y se muestra la versión corregida. Las etiquetas se eligen encima del texto. Eliminar pide confirmación y mueve la nota a la papelera.

## Iconos

Trazos simples de 16 px, a la izquierda de la palabra. El botón sigue diciendo la acción, para que un lector de pantalla oiga el texto y no solo el dibujo.
