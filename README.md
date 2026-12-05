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
parte es un nodo y una línea conectora los une. Unos cursores con nombre de nodo de n8n (Webhook,
AI Agent, Code, HTTP Request y Set) construyen cada escena delante del visitante: el inicio, Moss
Nexus, Moss, Moss Taste, el portafolio y el cierre.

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
- **Duración.** El inicio tarda hasta 2,5 s y cada escena hasta 1,5 s; un texto largo se teclea en
  unos 600 ms.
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

| Token | Valor | Uso | Contraste |
|---|---|---|---|
| `--fondo` / `--panel` | `#0b0d12` / `#13161e` | Fondo y tarjetas | — |
| `--texto` | `#f0ede8` | Texto principal | 15,49:1 sobre `--panel` |
| `--texto-2` | `#a3a6af` | Texto de apoyo | 7,43:1 sobre `--panel` |
| `--n8n` | `#ea4b71` | Moss Nexus, botón principal, el agente Webhook | Texto `#0b0d12` encima: 5,32:1 |
| `--oro` / `--oro-2` | `#c9a96e` / `#e6c78f` | Cajas de construcción, rol del inicio | — |
| `--ok` | `#6fcf97` | Nodos ejecutados | — |

Los cinco agentes usan `--n8n`, `--oro`, `--ok`, `--texto` y `--texto-2`. Fuentes autoalojadas: Syne
800 para el nombre, DM Sans para el texto y JetBrains Mono para los agentes, las medidas y el HUD.

## Licencia

MIT para el código. Los textos, las imágenes y la marca personal no están cubiertos. Las fuentes de
`assets/fonts/` tienen su propia licencia SIL OFL. Ver [LICENSE](LICENSE).
