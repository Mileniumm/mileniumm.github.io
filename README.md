# Portafolio de Milena Previgliano

Mi web personal: <https://mileniumm.github.io>

La portada es una isla en 3D que se gira arrastrando, con una casa que se abre y
muestra mi taller. Tiene mis proyectos, el caso de estudio de ISCGB y una galería
donde los dibujos caen y se pueden tirar.

HTML, CSS y JavaScript, con Three.js para la isla y Matter.js para la física de
la galería. No necesita compilarse.

## Verla en la computadora

Abrí la carpeta en VS Code y usá la extensión Live Server, o corré:

```bash
npx serve
```

Abrir `index.html` con doble clic no alcanza: el navegador bloquea la carga del 3D.

## Qué cambiar y dónde

| Quiero cambiar | Archivo |
| --- | --- |
| Textos y proyectos | `index.html` |
| Colores y tamaños | `css/estilos.css` (los colores están arriba, en `:root`) |
| Dibujos | `dibujos/` y `dibujos/dibujos.json` |
| Isla y casa en 3D | `js/isla.js` y `modelos/taller.json` |
| Paisaje y recorrido | `js/paisaje.js` |
| Física y visor de la galería | `js/galeria.js` |
| Caso de estudio | `index.html` y `js/caso.js` |
| Diseño en Figma, dentro del caso | `index.html` y `js/diseno.js` |

## Sumar un dibujo

1. Guardá la imagen en `dibujos/`, en WebP o JPG de hasta 2000 px.
2. Agregala en `dibujos/dibujos.json`, entre los corchetes y separadas por comas:

```json
[
  { "archivo": "luna.webp", "titulo": "Luna", "tecnica": "Acuarela", "anio": "2026" }
]
```

Mientras la lista esté vacía, esa sección muestra solo las cosas del taller.

Con `"atril": true` aparece en el atril de la casa. Con `"recorte": true` se
muestra sin marco, para dibujos con fondo transparente.

Cada cambio que llega a `main` se publica solo en un par de minutos.

Los dibujos son míos: no se pueden usar sin permiso.
