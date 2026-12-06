# sergio-velandia.github.io

Página de recepción de **[sergio-velandia.dev](https://sergio-velandia.dev)**. Dice quién soy y
reparte hacia mis cuatro proyectos. No tiene backend, ni cuentas, ni formulario.

## A dónde lleva

| | |
|---|---|
| [Portafolio](https://sergio-velandia.dev/mi-portafolio/) | Quién soy y qué he construido |
| [Moss](https://sergio-velandia.dev/Moss/) | Componentes, bitácora y rutas de aprendizaje |
| [Moss Nexus](https://sergio-velandia.dev/Moss-Nexus/) | Flujos de n8n listos para copiar |
| [Moss Taste](https://sergio-velandia.dev/Moss-Taste/) | Recetario con cálculo de porciones y costo |

## Cómo está hecho

La portada es una página larga que se construye mientras bajas, y se lee como un flujo de n8n: cada
parte es un nodo y una línea conectora los une. Doce cursores con nombre de nodo de n8n (cinco en
celular) construyen cada escena delante del visitante: el inicio, Moss Nexus, Moss, Moss Taste, el
portafolio y el cierre. Cada proyecto lleva su propio color, tomado del tema oscuro de su sitio.

HTML, CSS y JavaScript planos, sin build, sin framework y sin librerías. GitHub Pages publica la rama
tal cual: un paso de compilación obligaría a cambiar el origen de Pages a mano y pondría en riesgo la
raíz del dominio, de la que cuelgan los cuatro proyectos. Sin JavaScript o con
`prefers-reduced-motion`, la página se ve entera, ya construida y con la línea llena.

Para verlo en local hay que servir la carpeta con cualquier servidor estático, por ejemplo
`npx serve`. Abierto directamente, `index.html` no carga el CSS ni las fuentes, porque usa rutas
absolutas.

## Ojo al tocar este repo

Es el **repo de usuario**: sirve la raíz del dominio y es donde vive el `CNAME`.

- No borres ni edites el `CNAME`: sin él se cae el dominio completo, con los cuatro proyectos dentro.
- No crees carpetas llamadas `Moss`, `Moss-Nexus`, `Moss-Taste` ni `mi-portafolio`: esas rutas las
  sirven sus propios repos.
- El `404.html` de aquí atiende las rutas equivocadas de la raíz. Dentro de `/mi-portafolio/`, `/Moss/`,
  `/Moss-Nexus/` y `/Moss-Taste/` responde el 404 de cada proyecto.

## Notas técnicas

- `robots.txt` se amplía, no se reescribe: declara los sitemaps de todos los sitios.
- `404.html` usa rutas absolutas porque se sirve desde cualquier profundidad.
- Todo lo que esté en este repo se publica: los documentos de trabajo no van aquí.
- `assets/hub.css` es solo el estilo de los 404: lo cargan el de la raíz y el del portafolio. La
  portada usa `assets/flujo.css`.

### Archivos

| Archivo | Qué hace |
|---|---|
| `index.html` | Todo el contenido, en orden de lectura, con las piezas que se construyen marcadas con `data-build` |
| `assets/flujo.css` | La capa base, ya construida, y lo que se oculta para construirlo (solo con `.js`) |
| `assets/swarm.js` | Los agentes, las escenas, el HUD, el respaldo de la línea conectora y copiar el correo |
| `assets/previews/` | Capturas de los cuatro sitios a 1200×630 y a 600×315, en WebP |
| `_herramientas/` | Scripts que se corren a mano; no forman parte de la página ni se publican |

### Cuándo se ve qué

Un `<script>` corto en el `<head>` pone la clase `js` antes del primer pintado. Solo con esa clase se
ocultan las piezas que el swarm va a construir.

| Situación | Qué se ve |
|---|---|
| Sin JavaScript | Todo construido, con la línea llena |
| `prefers-reduced-motion` | Todo construido, sin agentes, sin HUD y con la línea llena |
| `swarm.js` no carga, falla o tarda más de 4 s | Todo construido |
| Recargar en la misma pestaña | Lo ya construido aparece completo (`sessionStorage`) |

### Cómo se construye

- **Se dispara, no se arrastra.** Cada escena se construye una vez, cuando su parte de arriba cruza
  el 65 % de la pantalla, y lo construido se queda al subir.
- **Una escena a la vez.** Si llega una nueva mientras otra se construye, la anterior termina al
  instante. Las que quedaron atrás sin construir (por un salto, la tecla Fin o un ancla) aparecen
  completas al instante.
- **Cómo se arma cada pieza.** Como en un editor de diseño: el cursor va a la esquina superior
  izquierda, arrastra en diagonal y el cuadro de selección crece pegado a su punta; al soltar
  aparecen los ocho tiradores, la medida y la pieza. Cada escena se arma en unas diez piezas; los
  agentes sin pieza propia recorren la obra.
- **Duración.** El inicio tarda hasta 4 s y cada escena hasta 3,6 s; un texto largo se teclea en unos
  600 ms. Si algo se alarga, lo que falte aparece de una vez.
- **La línea conectora sí sigue el scroll**, con `animation-timeline: view()`, y se llena cuando la
  misma línea del 65 % pasa por cada nodo. Sin soporte, la mueve un `requestAnimationFrame` que solo
  se pide tras un scroll.
- **Atajos.** Esc o «Mostrar todo» construyen lo que falta; «Repetir» vuelve al inicio y reinicia el
  flujo. Si el foco del teclado cae en una escena sin construir, aparece al instante.
- **Sin saltos de diseño.** Solo se anima `transform` y `opacity`. El tecleo revela, letra por letra,
  una copia con el texto completo (`aria-hidden`) sobre el texto real, que queda en el DOM para el
  lector de pantalla; el cursor es el `::after` de la última letra.

### Herramientas

Se instalan una vez con `npm --prefix _herramientas install` y usan el Chrome o el Edge del equipo.

| Comando | Qué hace |
|---|---|
| `npm --prefix _herramientas run capturas` | Vuelve a tomar las vistas previas de los cuatro sitios |

Las tarjetas no llevan versiones ni cifras: se desactualizan y no se mantienen aquí.

### Colores

Superficies en tres niveles (`--fondo` `#07080c`, `--superficie` `#12151d`, `--superficie-2`
`#181c27`), con brillo superior y sombra de dos capas.

| Token | Valor | De dónde sale | Botón (texto `#07080c` encima) | Como texto sobre la tarjeta |
|---|---|---|---|---|
| `--nexus` | `#f2647a` | Moss Nexus, `--c-nexus` | 6,56:1 | 5,98:1 |
| `--moss` | `#7fa06b` | Moss, `--c-accent` del tema oscuro | 6,81:1 | 6,21:1 |
| `--taste` | `#c9a0ea` | Moss Taste, `--c-accent` del tema oscuro | 9,25:1 | 8,43:1 |
| `--portafolio` | `#c9a96e` | Portafolio, `--accent` | 8,94:1 | 8,15:1 |
| `--ok` | `#6fcf97` | Hub: nodos ejecutados y cierre | 10,53:1 | 9,60:1 |
| `--n8n` | `#ea4b71` | Hub: inicio y el agente Webhook | 5,47:1 | 4,99:1 |

El texto principal (`#f0ede8`) da 15,63:1 sobre la tarjeta y el de apoyo (`#a3a6af`), 7,50:1. Todo
el texto de las cabeceras, sobre su degradado de color, da 5:1 o más. Fuentes autoalojadas: Syne 800
para el nombre y los títulos, DM Sans para el texto y JetBrains Mono para los agentes, las medidas y
el HUD.

## Licencia

MIT para el código. Los textos, las imágenes y la marca personal no están cubiertos. Las fuentes de
`assets/fonts/` tienen su propia licencia SIL OFL. Ver [LICENSE](LICENSE).
