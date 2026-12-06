/* Hub · el swarm: cursores con nombre de nodo de n8n construyen cada escena cuando entra en pantalla.
   Fuente del efecto original: [[COMPLETAR]]

   Mejora progresiva: el HTML trae todo construido. Este archivo solo actúa si el <head> puso la clase
   .js; con ella, el CSS oculta las piezas [data-build] hasta que un agente las construye.
   Se dispara, no se arrastra: cada escena se construye una vez y lo construido se queda. */
(function () {
  "use strict";

  var raiz = document.documentElement;
  window.__swarm = true;

  /* ---------- Copiar el correo: funciona con o sin swarm ---------- */
  var avisoCopia = document.querySelector(".aviso-copia");
  [].forEach.call(document.querySelectorAll("[data-copiar]"), function (boton) {
    boton.hidden = false;
    boton.addEventListener("click", function () {
      var correo = boton.getAttribute("data-copiar");
      var listo = function (ok) {
        if (avisoCopia) avisoCopia.textContent = ok ? "Correo copiado: " + correo : "Copia este correo: " + correo;
        boton.textContent = ok ? "✓ Copiado" : "Selecciónalo y cópialo";
        setTimeout(function () { boton.textContent = "Copiar correo"; }, 2500);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(correo).then(function () { listo(true); }, function () { listo(false); });
      else listo(false);
    });
  });

  if (!raiz.classList.contains("js")) return;

  /* ---------- Constantes ---------- */

  // Nodos reales de n8n. En celular van los cinco primeros.
  var NOMBRES = ["Webhook", "AI Agent", "Code", "HTTP Request", "Set", "IF", "Merge", "Switch", "Schedule Trigger", "Google Sheets", "Gmail", "Wait"];
  // Colores de la paleta del hub y de los proyectos; el primero es el rosa de n8n.
  var COLORES = ["--n8n", "--taste", "--ok", "--oro", "--texto", "--nexus", "--moss", "--oro-2", "--texto-2", "--taste", "--ok", "--n8n"];
  var AGENTES_ESCRITORIO = 12;
  var AGENTES_CELULAR = 5;
  // Cada pieza: el cursor vuela a la esquina, arrastra el cuadro de selección hasta la esquina opuesta
  // y la pieza aparece dentro. En celular, algo más ágil porque cada agente arma dos piezas.
  var VUELO = 560, VUELO_CELULAR = 460;
  var ARRASTRE = 560, ARRASTRE_CELULAR = 460;
  var RETIRO = 260;                 // el cuadro se queda un momento sobre la pieza terminada
  var CURVA_VUELO = "cubic-bezier(0.22, 1, 0.36, 1)";
  var CURVA_ARRASTRE = "cubic-bezier(0.45, 0, 0.25, 1)";  // la misma para el cursor y el cuadro
  var PRESUPUESTO_INICIO = 4000;
  var PRESUPUESTO_ESCENA = 3600;
  var SEPARACION_INICIO = 380;
  var SEPARACION_ESCENA = 140;
  var TECLEO_MAXIMO = 600;
  var PASO_TECLEO = 18;

  var escenas = [].slice.call(document.querySelectorAll(".escena[data-escena]"));
  var TOTAL = escenas.length;
  var hud = document.getElementById("hud");
  var hudTexto = document.getElementById("hud-texto");
  var botonTodo = document.getElementById("hud-todo");
  var botonRepetir = document.getElementById("hud-repetir");
  var anuncio = document.getElementById("hud-anuncio");

  var overlay = null;
  var agentes = [];
  var hechas = new Set();
  var corrida = null; // { ctrl, i }: la única corrida en marcha
  var finalAnunciado = false;
  // Cada «Repetir» abre una generación nueva: lo que termine una corrida vieja se ignora.
  var generacion = 0;
  var reducido = matchMedia("(prefers-reduced-motion: reduce)");
  var CLAVE_SESION = "hub-swarm-escenas";

  /* ---------- Sesión: lo ya visto en esta pestaña aparece completo al recargar ---------- */

  function leerSesion() {
    try { return JSON.parse(sessionStorage.getItem(CLAVE_SESION) || "[]"); } catch (e) { return []; }
  }
  function guardarSesion() {
    try { sessionStorage.setItem(CLAVE_SESION, JSON.stringify(Array.from(hechas))); } catch (e) { /* sin sesión, sin problema */ }
  }
  function borrarSesion() {
    try { sessionStorage.removeItem(CLAVE_SESION); } catch (e) { /* idem */ }
  }

  function errorAbortado() { var e = new Error("abortado"); e.name = "AbortError"; return e; }
  function esAbortado(e) { return e && e.name === "AbortError"; }

  function esperar(ms, signal) {
    return new Promise(function (resolver, rechazar) {
      if (signal.aborted) return rechazar(errorAbortado());
      var id = setTimeout(resolver, ms);
      signal.addEventListener("abort", function () { clearTimeout(id); rechazar(errorAbortado()); }, { once: true });
    });
  }

  /* ---------- Overlay y agentes ---------- */

  // El overlay va sobre el documento, no sobre la ventana: hay scroll, así que todo se posiciona
  // con coordenadas de página (getBoundingClientRect + scroll).
  function crearOverlay() {
    overlay = document.createElement("div");
    overlay.className = "overlay";
    overlay.setAttribute("aria-hidden", "true");
    document.body.appendChild(overlay);
    medirDocumento();
  }

  function medirDocumento() {
    if (overlay) overlay.style.height = document.documentElement.scrollHeight + "px";
  }

  function cantidadAgentes() { return innerWidth < 600 ? AGENTES_CELULAR : AGENTES_ESCRITORIO; }

  function crearAgentes() {
    agentes.forEach(function (a) { a.el.remove(); });
    agentes = [];
    var x = innerWidth / 2, y = scrollY + innerHeight / 2;
    var estilo = getComputedStyle(raiz); // una sola lectura de estilo para todos los colores
    for (var i = 0; i < cantidadAgentes(); i++) {
      var color = estilo.getPropertyValue(COLORES[i]).trim();
      var el = document.createElement("div");
      el.className = "agente";
      el.innerHTML = '<svg width="16" height="16" viewBox="0 0 16 16"><path d="M1 1L6 14L8.5 8.5L14 6L1 1Z" fill="' + color + '" stroke="#0b0d12"/></svg>' +
        '<span class="agente__nombre" style="background:' + color + '">' + NOMBRES[i] + "</span>";
      overlay.appendChild(el);
      var agente = { el: el, x: 0, y: 0 };
      mover(agente, x + i * 6, y + i * 6);
      agentes.push(agente);
    }
  }

  function celular() { return innerWidth < 600; }

  // ms y curva son opcionales: por defecto, un traslado tranquilo.
  function mover(agente, x, y, ms, curva) {
    agente.x = x;
    agente.y = y;
    agente.el.style.transitionDuration = (ms || 650) + "ms, 300ms";
    agente.el.style.transitionTimingFunction = (curva || CURVA_VUELO) + ", linear";
    agente.el.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)";
  }

  // Dos cuadros de animación: el cuadro de selección ya está en la página antes de empezar a crecer.
  function dosCuadros(signal) {
    return new Promise(function (resolver, rechazar) {
      if (signal.aborted) return rechazar(errorAbortado());
      requestAnimationFrame(function () { requestAnimationFrame(resolver); });
    });
  }

  // Cuadro de selección: relleno y cuatro bordes que crecen con transform (sin saltos de diseño) y
  // ocho tiradores. El de la esquina inferior derecha viaja pegado a la punta del cursor.
  function crearCaja(m, i, acento, ms) {
    var caja = document.createElement("div");
    caja.className = "caja-obra";
    caja.dataset.obra = i;
    caja.style.cssText = "left:" + m.x + "px;top:" + m.y + "px;width:" + m.w + "px;height:" + m.h + "px;--w:" + m.w + "px;--h:" + m.h + "px;--acento:" + acento + ";--arrastre:" + ms + "ms;--curva-arrastre:" + CURVA_ARRASTRE;
    caja.innerHTML = '<span class="caja__relleno"></span>' +
      '<span class="caja__borde caja__borde--arriba"></span><span class="caja__borde caja__borde--izq"></span>' +
      '<span class="caja__borde caja__borde--der"></span><span class="caja__borde caja__borde--abajo"></span>' +
      '<span class="tirador t1"></span><span class="tirador t2"></span><span class="tirador t3"></span><span class="tirador t4"></span>' +
      '<span class="tirador t6"></span><span class="tirador t7"></span><span class="tirador t8"></span><span class="tirador t5"></span>';
    return caja;
  }

  // Entre escenas, los agentes esperan quietos a un lado de la última escena construida.
  function estacionar(i) {
    var r = escenas[i].getBoundingClientRect();
    var flujo = document.getElementById("flujo").getBoundingClientRect();
    var hayAire = innerWidth - flujo.right > 150;
    var x = hayAire ? flujo.right + 16 : document.documentElement.clientWidth - 22;
    agentes.forEach(function (a, k) {
      a.el.classList.add("quieto");
      mover(a, x, r.top + scrollY + 64 + k * 30);
    });
  }

  // Al terminar el flujo se agrupan y se desvanecen.
  function despedir() {
    var r = escenas[TOTAL - 1].getBoundingClientRect();
    var x = r.left + Math.min(r.width, 520) * 0.6, y = r.top + scrollY + r.height * 0.5;
    agentes.forEach(function (a, k) {
      a.el.classList.remove("quieto");
      mover(a, x + k * 4, y + k * 4);
      setTimeout(function () { a.el.classList.add("fuera"); }, 380);
    });
  }

  /* ---------- Construcción de un elemento ---------- */

  function terminarElemento(el) {
    var tecleo = el.querySelector(":scope > .tecleo");
    if (tecleo) tecleo.remove();
    el.classList.remove("escribiendo");
    el.style.removeProperty("--tecleo-color");
    el.classList.add("hecho");
  }

  function limpiarObra(i) {
    if (!overlay) return;
    [].forEach.call(overlay.querySelectorAll('[data-obra="' + i + '"]'), function (n) { n.remove(); });
  }

  // El texto real se queda en el DOM (transparente, así el lector de pantalla lo lee entero) y encima
  // va una copia oculta para la asistencia. La copia trae el texto completo, un span por carácter, y
  // solo cambia su opacidad: ningún carácter cambia de sitio, así que no hay saltos de diseño (CLS 0).
  // El cursor es el ::after del último carácter revelado: aparece uno nuevo en cada paso, no se mueve.
  function escribir(el, color, signal) {
    var texto = el.textContent;
    var letras = Array.from(texto);
    var paso = Math.min(PASO_TECLEO, TECLEO_MAXIMO / Math.max(1, letras.length));
    el.style.setProperty("--tecleo-color", color);
    var copia = document.createElement("span");
    copia.className = "tecleo";
    copia.setAttribute("aria-hidden", "true");
    var spans = letras.map(function (letra) {
      var s = document.createElement("span");
      s.className = "letra";
      s.textContent = letra;
      copia.appendChild(s);
      return s;
    });
    el.appendChild(copia);
    el.classList.add("escribiendo", "hecho");
    var inicio = performance.now();
    var mostradas = 0;
    return new Promise(function (resolver, rechazar) {
      var id = 0;
      function avanzar() {
        var n = Math.min(spans.length, Math.floor((performance.now() - inicio) / paso) + 1);
        if (mostradas) spans[mostradas - 1].classList.remove("cursor");
        for (; mostradas < n; mostradas++) spans[mostradas].classList.add("vista");
        if (n >= spans.length) { terminarElemento(el); resolver(); return; }
        spans[n - 1].classList.add("cursor");
        id = setTimeout(avanzar, paso);
      }
      signal.addEventListener("abort", function () { clearTimeout(id); rechazar(errorAbortado()); }, { once: true });
      avanzar();
    });
  }

  // m: medidas tomadas al empezar la escena (posición en la página, tamaño y color del texto).
  // Como en un editor de diseño: el cursor va a la esquina superior izquierda, arrastra hasta la
  // inferior derecha mientras el cuadro de selección crece pegado a su punta, y la pieza aparece.
  function construirElemento(el, m, agente, i, signal, acento) {
    var vuelo = celular() ? VUELO_CELULAR : VUELO;
    var arrastre = celular() ? ARRASTRE_CELULAR : ARRASTRE;
    var caja, medida;
    agente.el.classList.remove("quieto");
    mover(agente, m.x, m.y, vuelo, CURVA_VUELO);
    return esperar(vuelo, signal)
      .then(function () {
        caja = crearCaja(m, i, acento, arrastre);
        medida = document.createElement("span");
        medida.className = "medida";
        medida.dataset.obra = i;
        medida.textContent = Math.round(m.w) + " × " + Math.round(m.h);
        medida.style.cssText = "left:" + m.x + "px;top:" + (m.y + m.h + 6) + "px;--acento:" + acento;
        overlay.appendChild(caja);
        overlay.appendChild(medida);
        return dosCuadros(signal);
      })
      .then(function () {
        caja.classList.add("arrastrando");
        mover(agente, m.x + m.w, m.y + m.h, arrastre, CURVA_ARRASTRE);
        return esperar(arrastre, signal);
      })
      .then(function () {
        caja.classList.add("seleccionada");
        medida.classList.add("visible");
        if (m.color) return escribir(el, m.color, signal);
        terminarElemento(el);
      })
      .then(function () { return esperar(RETIRO, signal); })
      .then(function () { caja.remove(); medida.remove(); });
  }

  /* ---------- Escenas ---------- */

  function elementosDe(escena) { return [].slice.call(escena.querySelectorAll("[data-build]")); }

  function completarEscena(i) {
    elementosDe(escenas[i]).forEach(terminarElemento);
    escenas[i].classList.remove("construyendo");
    escenas[i].classList.add("hecha");
    hechas.add(i);
    limpiarObra(i);
    guardarSesion();
  }

  function construirEscena(i) {
    if (corrida) corrida.ctrl.abort(); // una escena a la vez: la anterior termina al instante
    var ctrl = new AbortController();
    var gen = generacion;
    corrida = { ctrl: ctrl, i: i };
    escenas[i].classList.add("construyendo");
    actualizarHud();

    var separacion = i === 0 ? SEPARACION_INICIO : SEPARACION_ESCENA;
    var elementos = elementosDe(escenas[i]);
    // Todas las lecturas de diseño de la escena, juntas y antes de cambiar nada: un solo cálculo de
    // diseño en vez de uno por pieza. Valen hasta el final porque construir no mueve nada (CLS 0).
    var medidas = elementos.map(function (el) {
      var r = el.getBoundingClientRect();
      return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height, color: el.hasAttribute("data-type") ? getComputedStyle(el).color : null };
    });
    var acento = getComputedStyle(escenas[i]).getPropertyValue("--acento").trim();
    hud.style.setProperty("--hud-acento", acento);
    // Cada agente arma sus piezas de una en una, en el orden de la escena (en celular, cinco agentes
    // para unas diez piezas: dos cada uno). Ninguna pieza empieza antes de su turno.
    var t0 = performance.now();
    var colas = agentes.map(function () { return []; });
    elementos.forEach(function (_, k) { colas[k % agentes.length].push(k); });
    var trabajos = colas.map(function (cola, a) {
      return cola.reduce(function (anterior, k) {
        return anterior.then(function () {
          return esperar(Math.max(0, t0 + k * separacion - performance.now()), ctrl.signal);
        }).then(function () {
          return construirElemento(elementos[k], medidas[k], agentes[a], i, ctrl.signal, acento);
        });
      }, Promise.resolve());
    });
    // Los agentes que no tienen pieza propia revisan la obra: se reparten sobre la escena.
    var marco = medidas[0];
    for (var a = elementos.length; a < agentes.length; a++) {
      var t = (a - elementos.length + 1) / (agentes.length - elementos.length + 1);
      mover(agentes[a], marco.x + marco.w * (0.15 + 0.7 * t), marco.y + marco.h * (0.25 + 0.5 * ((a * 37) % 10) / 10), 900);
      agentes[a].el.classList.remove("quieto");
    }
    // Tope de duración: si algo se alarga, lo que falte aparece de una vez.
    esperar(i === 0 ? PRESUPUESTO_INICIO : PRESUPUESTO_ESCENA, ctrl.signal).then(function () { ctrl.abort(); }, function () {});

    return Promise.all(trabajos).catch(function (e) { if (!esAbortado(e)) throw e; }).then(function () {
      if (gen !== generacion) return; // la corrida era de antes de «Repetir»
      completarEscena(i);
      if (corrida && corrida.ctrl === ctrl) {
        corrida = null;
        ctrl.abort();
        if (hechas.size === TOTAL) final();
        else estacionar(i);
        siguiente(); // si otra escena ya espera a la vista, va por ella
      }
      actualizarHud();
    });
  }

  // Escenas cuya parte de arriba ya cruzó la zona de disparo.
  var enZona = new Set();

  // Elige qué construir. La primera escena sin construir que está a la vista; si ya hay una en
  // marcha, solo una que llegue después de ella (la anterior termina al instante). Las escenas que
  // quedaron atrás (por encima, fuera de la vista) aparecen completas al instante.
  function siguiente() {
    var desde = corrida ? corrida.i + 1 : 0;
    var objetivo = -1;
    for (var i = desde; i < TOTAL; i++) if (enZona.has(i) && !hechas.has(i)) { objetivo = i; break; }
    if (objetivo < 0) return;
    for (var j = 0; j < objetivo; j++) if (!hechas.has(j) && !enZona.has(j) && !(corrida && corrida.i === j)) completarEscena(j);
    construirEscena(objetivo);
  }

  function final() {
    despedir();
    actualizarHud();
  }

  /* ---------- HUD ---------- */

  function actualizarHud() {
    var todo = hechas.size === TOTAL;
    hud.classList.toggle("completo", todo);
    if (todo) hudTexto.textContent = "Flujo completado · " + TOTAL + "/" + TOTAL + " nodos";
    else if (corrida) hudTexto.textContent = "Ejecutando · " + escenas[corrida.i].dataset.nombre + " (" + (corrida.i + 1) + " de " + TOTAL + ")";
    else hudTexto.textContent = "En pausa · " + hechas.size + "/" + TOTAL + " nodos";
    botonTodo.hidden = todo;
    botonRepetir.hidden = !todo;
    if (todo && !finalAnunciado) { anuncio.textContent = "Flujo completado: los " + TOTAL + " nodos están construidos."; finalAnunciado = true; }
  }

  function mostrarTodo() {
    if (corrida) { corrida.ctrl.abort(); corrida = null; }
    escenas.forEach(function (_, i) { if (!hechas.has(i)) completarEscena(i); });
    final();
  }

  function reiniciarEscenas() {
    generacion++;
    if (corrida) { corrida.ctrl.abort(); corrida = null; }
    hechas.clear();
    borrarSesion();
    finalAnunciado = false;
    anuncio.textContent = "";
    if (overlay) overlay.textContent = "";
    escenas.forEach(function (e) {
      e.classList.remove("hecha", "construyendo");
      elementosDe(e).forEach(function (el) {
        var tecleo = el.querySelector(":scope > .tecleo");
        if (tecleo) tecleo.remove();
        el.classList.remove("hecho", "escribiendo");
        el.style.removeProperty("--tecleo-color");
      });
    });
  }

  function repetir() {
    reiniciarEscenas();
    window.scrollTo({ top: 0, behavior: "instant" });
    crearAgentes();
    actualizarHud();
    construirEscena(0);
  }

  /* ---------- Línea conectora: respaldo sin animation-timeline ---------- */

  // Un solo requestAnimationFrame, pedido solo cuando hubo scroll. Las medidas se toman al
  // redimensionar, nunca dentro del cuadro.
  function respaldoConector() {
    if (window.CSS && CSS.supports && CSS.supports("animation-timeline: view()")) return;
    var linea = document.querySelector(".conector");
    var relleno = document.querySelector(".conector__relleno");
    if (!linea || !relleno) return;
    var arriba = 0, alto = 1, alturaVentana = innerHeight, y = scrollY, pedido = false, escrito = -1;
    function medir() {
      var r = linea.getBoundingClientRect();
      arriba = r.top + scrollY;
      alto = Math.max(1, r.height);
      alturaVentana = innerHeight;
      pintar();
    }
    function pintar() {
      pedido = false;
      var f = Math.min(1, Math.max(0, (y + alturaVentana * 0.65 - arriba) / alto));
      f = Math.round(f * 1000) / 1000;
      if (f !== escrito) { relleno.style.transform = "scaleY(" + f + ")"; escrito = f; }
    }
    addEventListener("scroll", function () {
      y = scrollY;
      if (!pedido) { pedido = true; requestAnimationFrame(pintar); }
    }, { passive: true });
    new ResizeObserver(medir).observe(document.body);
    medir();
  }

  /* ---------- Atajos, foco y tamaño ---------- */

  // Si el foco del teclado cae en una escena sin construir, esa escena (y las de arriba) aparecen
  // al instante: el enlace funciona siempre y el foco nunca queda sobre algo invisible.
  function alEnfocar(e) {
    var escena = e.target.closest && e.target.closest(".escena[data-escena]");
    if (!escena) return;
    var i = +escena.dataset.escena;
    if (hechas.has(i)) return;
    for (var j = 0; j <= i; j++) {
      if (hechas.has(j)) continue;
      if (corrida && corrida.i === j) { corrida.ctrl.abort(); corrida = null; }
      completarEscena(j);
    }
    if (hechas.size === TOTAL) final();
    actualizarHud();
  }

  // Si cambia el ancho durante una construcción, esa escena termina al instante (las medidas ya
  // no valen). Los cambios solo de alto, como la barra del navegador en celular, no cuentan.
  var anchoPrevio = innerWidth;
  function alRedimensionar() {
    if (innerWidth === anchoPrevio) return;
    var cruzaCelular = (anchoPrevio < 600) !== (innerWidth < 600);
    anchoPrevio = innerWidth;
    if (corrida) { var i = corrida.i; corrida.ctrl.abort(); corrida = null; completarEscena(i); }
    if (hechas.size === TOTAL) return;
    if (cruzaCelular) crearAgentes();
    var ultima = -1;
    hechas.forEach(function (k) { ultima = Math.max(ultima, k); });
    if (ultima >= 0) estacionar(ultima);
    actualizarHud();
    siguiente();
  }

  // Movimiento reducido: todo construido, sin agentes, con la línea llena y sin HUD.
  function quedarseQuieto() {
    generacion++;
    if (corrida) { corrida.ctrl.abort(); corrida = null; }
    escenas.forEach(function (_, i) { completarEscena(i); });
    agentes.forEach(function (a) { a.el.remove(); });
    agentes = [];
    if (overlay) overlay.textContent = "";
    hud.hidden = true;
  }

  /* ---------- Arranque ---------- */

  function iniciar() {
    if (reducido.matches) { quedarseQuieto(); return; }
    reducido.addEventListener("change", function () { if (reducido.matches) quedarseQuieto(); });

    crearOverlay();
    hud.hidden = false;
    document.addEventListener("focusin", alEnfocar);
    addEventListener("resize", alRedimensionar, { passive: true });
    // Esc construye todo lo que falta. No se cuela si alguien escribe en un campo (aquí no hay).
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && hechas.size < TOTAL) mostrarTodo();
    });

    // Lo ya construido en esta pestaña aparece completo, sin agentes.
    leerSesion().forEach(function (i) { if (escenas[i]) completarEscena(i); });
    crearAgentes();

    botonTodo.addEventListener("click", mostrarTodo);
    botonRepetir.addEventListener("click", function () {
      repetir();
      botonTodo.focus({ preventScroll: true }); // «Repetir» se oculta: el foco pasa a su vecino, no se pierde
    });

    // La parte de arriba de la escena cruza el 65 % de la pantalla: equivale a «35 % visible», y
    // también funciona con tarjetas más altas que la pantalla.
    var observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        var i = +e.target.dataset.escena;
        if (e.isIntersecting) enZona.add(i);
        else enZona.delete(i);
      });
      siguiente();
    }, { rootMargin: "0px 0px -35% 0px", threshold: 0 });
    escenas.slice(1).forEach(function (e) { observador.observe(e); });

    new ResizeObserver(medirDocumento).observe(document.body);
    respaldoConector();
    if (hechas.size === TOTAL) { agentes.forEach(function (a) { a.el.classList.add("fuera"); }); finalAnunciado = true; actualizarHud(); }
    else if (!hechas.has(0)) construirEscena(0);
    else { var ultima = 0; hechas.forEach(function (k) { ultima = Math.max(ultima, k); }); estacionar(ultima); actualizarHud(); }
  }

  try {
    iniciar();
  } catch (error) {
    raiz.classList.remove("js");
    if (window.console) console.error(error);
  }
})();
