/* GEOVISOR — arma el mapa, el menú de capas, la búsqueda y el informe.
 * Seguridad: todo texto que viene de los datos se escribe con textContent (nunca como HTML). */
(function () {
  "use strict";
  var L = window.L, C = window.CONFIG, CATS = window.CATEGORIAS, SIN = window.SINONIMOS, Lg = window.Logica;
  var $ = function (id) { return document.getElementById(id); };

  function el(tag, attrs, hijos) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "text") e.textContent = attrs[k]; else if (k === "class") e.className = attrs[k]; else e.setAttribute(k, attrs[k]);
    });
    (hijos || []).forEach(function (h) { if (h) e.appendChild(h); });
    return e;
  }
  function cargarJSON(ruta) {
    return fetch(ruta).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  }
  var catPorId = {}; CATS.forEach(function (c) { catPorId[c.id] = c; });

  /* ---------------- Mapa base ---------------- */
  var map = L.map("mapa", { center: C.CENTRO, zoom: C.ZOOM, minZoom: 8, maxZoom: 19 });
  var bases = {
    calles: L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }),
    satelite: L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      { maxZoom: 19, attribution: "Imágenes © Esri, Maxar, Earthstar Geographics" })
  };
  bases.calles.addTo(map);
  [1, 2, 3].forEach(function (g) { map.createPane("capa" + g).style.zIndex = 400 + g * 10; });
  L.control.scale({ imperial: false }).addTo(map);

  /* Botones de fondo del mapa (sobre el mapa, arriba a la derecha) */
  var ControlFondo = L.Control.extend({
    options: { position: "topright" },
    onAdd: function () {
      var caja = el("div", { class: "selector-fondo leaflet-bar", role: "group", "aria-label": "Fondo del mapa" });
      L.DomEvent.disableClickPropagation(caja);
      [["calles", "Calles"], ["satelite", "Satélite"]].forEach(function (b, i) {
        var btn = el("button", { type: "button", text: b[1], "aria-pressed": i === 0 ? "true" : "false" });
        btn.addEventListener("click", function () {
          Object.keys(bases).forEach(function (k) { if (k !== b[0]) map.removeLayer(bases[k]); });
          bases[b[0]].addTo(map); bases[b[0]].bringToBack();
          Array.prototype.forEach.call(caja.children, function (x) { x.setAttribute("aria-pressed", x === btn ? "true" : "false"); });
        });
        caja.appendChild(btn);
      });
      return caja;
    }
  });
  new ControlFondo().addTo(map);

  /* Íconos: el tamaño sigue el zoom y nunca pasa del máximo */
  function ajustarIconos() { $("mapa").style.setProperty("--isz", Lg.tamanoIcono(map.getZoom(), 16, 30) + "px"); }
  map.on("zoomend", ajustarIconos); ajustarIconos();

  /* Rayados de QGIS: se definen una vez y las capas los usan como relleno */
  (function () {
    var NS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(NS, "svg"); svg.setAttribute("width", "0"); svg.setAttribute("height", "0");
    svg.style.position = "absolute"; svg.setAttribute("aria-hidden", "true");
    var defs = document.createElementNS(NS, "defs"); svg.appendChild(defs);
    function n(tag, a, padre) { var e = document.createElementNS(NS, tag); Object.keys(a).forEach(function (k) { e.setAttribute(k, a[k]); }); if (padre) padre.appendChild(e); return e; }
    var P = window.PATRONES || {};
    Object.keys(P).forEach(function (id) {
      var d = P[id], t = d.tam;
      var pat = n("pattern", { id: "pat-" + id, patternUnits: "userSpaceOnUse", width: t, height: t }, defs);
      if (d.giro) pat.setAttribute("patternTransform", "rotate(" + d.giro + ")");
      if (d.fondo) n("rect", { width: t, height: t, fill: d.fondo, "fill-opacity": d.fondoOp == null ? 1 : d.fondoOp }, pat);
      if (d.lineas) n("line", { x1: 0, y1: 0, x2: 0, y2: t, stroke: d.lineas.color, "stroke-width": d.lineas.ancho }, pat);
      if (d.puntos) n("circle", { cx: t / 2, cy: t / 2, r: d.puntos.r, fill: d.puntos.color }, pat);
    });
    document.body.appendChild(svg);
  })();

  /* Etiquetas y capas que solo se ven al acercar: el mapa recibe una clase según el zoom */
  function claseZoom() {
    var z = map.getZoom(), c = $("mapa").classList;
    [12, 13, 14].forEach(function (m) { c.toggle("zoom-" + m, z >= m); });
  }
  map.on("zoomend", claseZoom); claseZoom();

  function pin(icono, color, aprox) {
    var d = el("div", { class: "pin" + (aprox ? " aprox" : "") });
    d.style.background = color || "#3F7A7C";
    if (Lg.iconoEsArchivo(icono)) d.appendChild(el("img", { src: icono, alt: "" })); else d.textContent = icono || "📍";
    return L.divIcon({ html: d, className: "pin-wrap", iconSize: [0, 0] });
  }
  function chip(c) {
    var s = el("span", { class: "chip" }); s.style.background = c.color;
    if (Lg.iconoEsArchivo(c.icono)) s.appendChild(el("img", { src: c.icono, alt: "" })); else s.textContent = c.icono;
    return s;
  }

  /* ---------------- Fichas ---------------- */
  /* Tamaño de las ventanas de información: se adaptan a la pantalla y, si son largas, se desplazan. */
  function opcionesPopup() {
    var w = window.innerWidth, h = window.innerHeight;
    return { maxWidth: Math.max(200, Math.min(300, w - 90)), maxHeight: Math.round(h * (w <= 760 ? 0.38 : 0.6)), autoPanPaddingTopLeft: [20, 70], autoPanPaddingBottomRight: [20, 20] };
  }
  function fila(dl, k, v) { if (v == null || v === "") return; dl.appendChild(el("dt", { text: k })); dl.appendChild(el("dd", { text: String(v) })); }

  function fichaReporte(p) {
    var f = el("div", { class: "ficha" });
    f.appendChild(el("h3", { text: p.tipos_texto || "Denuncia" }));
    f.appendChild(el("div", { class: "meta", text: [p.municipio, p.vereda, p.fecha].filter(Boolean).join(" · ") }));
    if (p.ubicacion === "generalizada") f.appendChild(el("div", { class: "aprox", text: "Ubicación aproximada: el punto está en el centro de la vereda." }));
    if (p.descripcion) f.appendChild(el("p", { text: p.descripcion }));
    var dl = el("dl");
    fila(dl, "Título minero", p.titulo_asociado);
    fila(dl, "Notificado", p.notificado);
    fila(dl, "Entidades", (p.entidades || []).join(", "));
    fila(dl, "Fecha de notificación", p.fecha_notificacion);
    fila(dl, "Respuesta", p.respuesta);
    fila(dl, "pH", p.ph); fila(dl, "Turbidez (NTU)", p.turbidez_ntu); fila(dl, "Conductividad (µS/cm)", p.conductividad_us);
    f.appendChild(dl);
    var ruta = Lg.rutaFotoSegura(p.foto);
    if (ruta) f.appendChild(el("img", { class: "foto", src: ruta, alt: "Foto de la denuncia", loading: "lazy" }));
    return f;
  }

  function bonito(k) { var t = String(k).replace(/_/g, " "); return t.charAt(0).toUpperCase() + t.slice(1); }
  function valorBonito(k, v) {
    if (/^fecha/.test(k) && typeof v === "string") return v.slice(0, 10).replace(/\//g, "-");
    if (typeof v === "number") return String(Math.round(v * 100) / 100).replace(".", ",");
    return String(v).slice(0, 240);
  }
  function fichaGenerica(p, def) {
    var f = el("div", { class: "ficha" });
    p = p || {};
    var tit = p.nombre || p.expediente || p.NOMBRE_VER || def.nombre;
    f.appendChild(el("h3", { text: String(tit) }));
    f.appendChild(el("div", { class: "meta", text: def.nombre }));
    var dl = el("dl");
    var campos = def.campos || Object.keys(p).slice(0, 16).map(function (k) { return [k, (window.ETIQUETAS || {})[k.toLowerCase()] || bonito(k)]; });
    campos.forEach(function (c) {
      var v = p[c[0]];
      if (v == null || v === "" || typeof v === "object") return;
      dl.appendChild(el("dt", { text: c[1] }));
      var u = typeof v === "string" ? Lg.urlSegura(v) : null, dd;
      if (u) { dd = el("dd"); dd.appendChild(el("a", { href: u, target: "_blank", rel: "noopener noreferrer", text: "Abrir enlace" })); }
      else dd = el("dd", { text: valorBonito(c[0], v) });
      dl.appendChild(dd);
    });
    if (dl.children.length) f.appendChild(dl);
    return f;
  }

  /* ---------------- Capas de QGIS (se cargan al encenderlas) ---------------- */
  var estado = {};        // id -> { def, layer, datos, listo, fallo, quiere }

  /* Íconos de tamaño fijo en píxeles (como en QGIS): no crecen ni tapan la pantalla al acercar */
  function marcadorIcono(m) {
    var d = el("div", { class: "mk" });
    if (m.circulos) {
      m.circulos.forEach(function (c) {
        var o = el("span", { class: "mk-c" });
        o.style.width = o.style.height = c.d + "px"; o.style.background = c.fill;
        if (c.borde) o.style.border = (c.bw || 1) + "px solid " + c.borde;
        d.appendChild(o);
      });
      if (m.op != null) d.style.opacity = m.op;
      return L.divIcon({ html: d, className: "pin-wrap", iconSize: [0, 0] });
    }
    var img = el("img", { src: m.svg, alt: "" }); img.style.width = m.ancho + "px"; d.appendChild(img);
    if (m.texto) { var t = el("span", { class: "mk-t", text: m.texto }); t.style.color = m.textoColor || "#000"; d.appendChild(t); }
    return L.divIcon({ html: d, className: "pin-wrap", iconSize: [0, 0] });
  }
  function aplicaPatron(e) {
    var o = Object.assign({}, e);
    if (o.patron) { o.fillColor = "url(#pat-" + o.patron + ")"; }
    delete o.patron; delete o.m;
    return o;
  }
  /* Devuelve la lista de estilos (uno por "capa de dibujo") o null si el objeto no se muestra */
  function estilosDe(def, p) {
    var base = def.estilo || {};
    if (!def.por) return [aplicaPatron(base)];
    var ent = def.por.mapa[String((p || {})[def.por.campo])];
    if (!ent) {
      if (def.por.ocultarOtros) return null;
      return [aplicaPatron(Object.assign({}, base, def.por.defecto || {}))];
    }
    var e = ent.estilo || {};
    return (Array.isArray(e) ? e : [e]).map(function (x) { return aplicaPatron(Object.assign({}, base, x)); });
  }
  function marcadorDe(def, p) {
    if (def.por) { var ent = def.por.mapa[String((p || {})[def.por.campo])]; return ent && ent.marcador; }
    return def.marcador;
  }

  function cargarCapa(def) {
    var s = estado[def.id];
    if (s.listo || s.fallo) return Promise.resolve(s);
    if (s.promesa) return s.promesa;
    s.promesa = cargarJSON(def.archivo).then(function (g) {
      if (!g || !g.features) { s.fallo = true; return s; }
      s.datos = g;
      var esPunto = g.features.length && /Point/.test(g.features[0].geometry.type);
      var fs = g.features.map(function (f) { return { f: f, st: esPunto ? [null] : estilosDe(def, f.properties) }; });
      var n = 1; fs.forEach(function (x) { if (x.st && x.st.length > n) n = x.st.length; });
      var capas = [];
      for (var i = 0; i < n; i++) (function (i) {
        var feats = fs.filter(function (x) { return esPunto ? !!marcadorDe(def, x.f.properties) : (x.st && x.st[i]); });
        var datosI = { type: "FeatureCollection", features: feats.map(function (x) { return x.f; }) };
        var porFeat = new Map(); feats.forEach(function (x) { porFeat.set(x.f, x.st); });
        capas.push(L.geoJSON(datosI, {
          pane: "capa" + def.grupo,
          style: function (f) { var st = porFeat.get(f); return st && st[i]; },
          pointToLayer: function (f, ll) { return L.marker(ll, { icon: marcadorIcono(marcadorDe(def, f.properties)), keyboard: false }); },
          onEachFeature: function (f, l) {
            l.bindPopup(function () { return fichaGenerica(f.properties, def); }, opcionesPopup());
            if (def.linea && l.options) l._w0 = l.options.weight;
            var e = def.etiqueta, t = e && f.properties && f.properties[e.campo];
            if (t && t !== "Nacedero") {
              var txt = el("span", { text: String(t) }); txt.style.color = e.color || "#000"; txt.style.fontSize = (e.px || 10) + "px";
              l.bindTooltip(txt, { permanent: true, direction: esPunto ? "right" : "center", offset: esPunto ? [14, 0] : [0, 0], opacity: 1, className: "etq etq-" + (e.minZoom || 13) });
            }
          }
        }));
      })(i);
      s.layer = capas.length === 1 ? capas[0] : L.featureGroup(capas);
      s.listo = true; return s;
    });
    return s.promesa;
  }
  /* Muestra u oculta la capa según esté marcada y según el zoom (las que tienen minZoom solo se ven al acercar) */
  function sincroniza(s) {
    if (!s.layer) return;
    var ver = s.quiere && (!s.def.minZoom || map.getZoom() >= s.def.minZoom);
    if (ver && !map.hasLayer(s.layer)) s.layer.addTo(map);
    if (!ver && map.hasLayer(s.layer)) map.removeLayer(s.layer);
  }
  /* Las líneas finas (ríos) se adelgazan cuando el mapa está lejos, para que no formen una mancha azul */
  function factorLinea() { var z = map.getZoom(); return z >= 14 ? 1 : Math.max(0.3, 0.3 + 0.7 * (z - 10) / 4); }
  function ajustaLineas(s) {
    if (!s.layer || !s.def.linea) return;
    var f = factorLinea();
    (function rec(g) { g.eachLayer(function (l) {
      if (l._w0 != null) l.setStyle({ weight: Math.max(0.6, l._w0 * f) }); else if (l.eachLayer) rec(l);
    }); })(s.layer);
  }
  map.on("zoomend", function () { Object.keys(estado).forEach(function (k) { var s = estado[k]; if (s.def.minZoom) sincroniza(s); if (s.def.linea) ajustaLineas(s); }); });
  function encender(def, on, itemEl, check) {
    var s = estado[def.id];
    s.quiere = on;
    if (!on) { sincroniza(s); return Promise.resolve(); }
    return cargarCapa(def).then(function (st) {
      if (st.fallo) {
        check.checked = false; check.disabled = true; itemEl.classList.add("vacia");
        var pequeno = itemEl.querySelector("small"); if (pequeno) pequeno.textContent = "en preparación";
        return;
      }
      st.quiere = check.checked; sincroniza(st); ajustaLineas(st);
    });
  }
  /* Muestra pequeña para el menú: un cuadrito del color, una línea o el ícono real */
  function crearMuestra(def, entrada) {
    var m = entrada ? entrada.marcador : def.marcador;
    if (m) {
      var cont = el("span", { class: "muestra-ico" });
      if (m.circulos) { var c0 = m.circulos[0], o = el("span", { class: "mk-c" }); o.style.width = o.style.height = "14px"; o.style.background = c0.fill; o.style.border = "1px solid #fff"; o.style.boxShadow = "0 0 0 1px " + c0.fill; cont.appendChild(o); }
      else { var im = el("img", { src: m.svg, alt: "" }); cont.appendChild(im); }
      return cont;
    }
    var e = entrada ? entrada.estilo : (def.estilo || {});
    if (Array.isArray(e)) e = e[e.length - 1];
    e = e || {};
    var sw = el("span", { class: "muestra" });
    if (def.linea) { sw.className = "muestra linea"; sw.style.borderTopColor = e.color || "#4D9BE8"; sw.style.borderTopWidth = Math.min(4, Math.max(2, (e.weight || 2) / 2)) + "px"; return sw; }
    sw.style.borderColor = e.color || "#666";
    var fondo = e.m || e.fillColor || "transparent";
    if (e.patron) { sw.style.backgroundColor = fondo; sw.classList.add("rayado"); }
    else sw.style.background = (e.fillOpacity || 0) > 0.05 ? fondo : "transparent";
    return sw;
  }

  /* ---------------- Denuncias de la comunidad ---------------- */
  var reportes = [];       // { p, marker }
  var activas = new Set(CATS.map(function (c) { return c.id; }));
  var busqueda = { q: "", cats: new Set(), muni: "" };
  var cluster = L.markerClusterGroup({ maxClusterRadius: 45, showCoverageOnHover: false, pane: "capa3" });
  cluster.addTo(map);
  var cuentas = {};        // id categoría -> {n, span}

  function visible(p) {
    var ok = (p.tipos || []).some(function (t) { return activas.has(t); });
    if (busqueda.muni && p.municipio !== busqueda.muni) return false;
    return ok && Lg.coincideReporte(p, busqueda.q, busqueda.cats);
  }
  function refrescar() {
    cluster.clearLayers();
    var v = reportes.filter(function (r) { return visible(r.p); }).map(function (r) { return r.marker; });
    cluster.addLayers(v);
    return v.length;
  }

  function cargarReportes() {
    return cargarJSON("data/reportes_publicos.geojson").then(function (g) {
      if (!g || !g.features) return;
      g.features.forEach(function (f) {
        if (!f.geometry || f.geometry.type !== "Point") return;
        var p = f.properties || {}, c = catPorId[(p.tipos || [])[0]] || catPorId.otro;
        var ll = [f.geometry.coordinates[1], f.geometry.coordinates[0]];
        var m = L.marker(ll, { icon: pin(c.icono, c.color, p.ubicacion === "generalizada"), title: p.tipos_texto || "Denuncia", keyboard: true });
        m.bindPopup(function () { return fichaReporte(p); }, opcionesPopup());
        reportes.push({ p: p, marker: m, ll: ll });
        (p.tipos || []).forEach(function (t) { if (cuentas[t]) cuentas[t].n++; });
      });
      Object.keys(cuentas).forEach(function (id) { cuentas[id].span.textContent = cuentas[id].n; });
      var sel = $("muni"), vistos = {};
      reportes.forEach(function (r) { if (r.p.municipio) vistos[r.p.municipio] = 1; });
      Object.keys(vistos).sort().forEach(function (m) { sel.appendChild(el("option", { value: m, text: m })); });
    });
  }

  /* ---------------- Menú de capas ---------------- */
  function construirMenu() {
    var cont = $("menu-capas");
    [1, 2, 3].forEach(function (g) {
      var G = window.GRUPOS[g];
      var det = el("details", { class: "grupo" }); det.open = (g === 1);
      det.appendChild(el("summary", { text: G.nombre }));
      det.appendChild(el("p", { class: "nota", text: G.nota }));
      var lista = el("div", { class: "lista" });


      window.CAPAS.filter(function (d) { return d.grupo === g; }).forEach(function (def) {
        estado[def.id] = { def: def };
        if (def.sub) lista.appendChild(el("div", { class: "subtitulo", text: def.sub }));
        var chk = el("input", { type: "checkbox" });
        var muestra = def.por ? el("span", { class: "muestra-vacia" }) : crearMuestra(def);
        var item = el("div", { class: "item" }, [el("label", {}, [chk, muestra, el("span", { text: def.nombre })]), el("small", {})]);
        chk.addEventListener("change", function () { encender(def, chk.checked, item, chk); });
        lista.appendChild(item);
        if (def.por || def.leyenda) {
          var ley = el("div", { class: "leyenda" });
          var visto = {};
          var entradas = def.por ? Object.keys(def.por.mapa).map(function (k) { return def.por.mapa[k]; }) : def.leyenda;
          entradas.forEach(function (ent) {
            if (visto[ent.etiqueta]) return; visto[ent.etiqueta] = 1;
            ley.appendChild(el("span", { class: "ley-item" }, [crearMuestra(def, ent), el("span", { text: ent.etiqueta })]));
          });
          lista.appendChild(ley);
        }
        if (def.encendida) { chk.checked = true; encender(def, true, item, chk); }
      });

      if (g === 3) {
        lista.appendChild(el("div", { class: "subtitulo", text: "Denuncias de la comunidad (filtro por ícono)" }));
        var bt = el("div", { class: "fila-botones" });
        var bTodas = el("button", { type: "button", class: "btn claro", text: "Todas" });
        var bNinguna = el("button", { type: "button", class: "btn claro", text: "Ninguna" });
        bt.appendChild(bTodas); bt.appendChild(bNinguna); lista.appendChild(bt);
        var checks = {};
        CATS.forEach(function (c) {
          var inp = el("input", { type: "checkbox" }); inp.checked = activas.has(c.id); checks[c.id] = inp;
          var span = el("span", { class: "cuenta", text: "0" }); cuentas[c.id] = { n: 0, span: span };
          inp.addEventListener("change", function () { if (inp.checked) activas.add(c.id); else activas.delete(c.id); refrescar(); });
          lista.appendChild(el("div", { class: "item" }, [el("label", {}, [inp, chip(c), el("span", { text: c.nombre })]), span]));
        });
        function marcarTodas(v) { CATS.forEach(function (c) { checks[c.id].checked = v; if (v) activas.add(c.id); else activas.delete(c.id); }); refrescar(); }
        bTodas.addEventListener("click", function () { marcarTodas(true); });
        bNinguna.addEventListener("click", function () { marcarTodas(false); });
        menu.checks = checks;
      }
      det.appendChild(lista); cont.appendChild(det);
    });
  }
  var menu = {};

  /* ---------------- Búsqueda ---------------- */
  function mensaje(t) { $("msg").textContent = t; }

  function buscarTitulos(q) {
    var defs = window.CAPAS.filter(function (d) { return d.ficha === "titulo"; });
    return Promise.all(defs.map(cargarCapa)).then(function (sts) {
      var hallados = [];
      sts.forEach(function (s) {
        if (!s.listo) return;
        s.layer.eachLayer(function (l) { if (Lg.coincideTitulo(l.feature.properties, q)) hallados.push({ l: l, s: s }); });
      });
      return hallados;
    });
  }

  function hacerBusqueda(q) {
    q = q.trim();
    if (!q) { limpiarBusqueda(); return; }
    busqueda.q = q; busqueda.cats = Lg.categoriasDeBusqueda(q, SIN, CATS);
    var n = refrescar();
    buscarTitulos(q).then(function (h) {
      var partes = [];
      if (h.length) {
        var primero = h[0];
        if (!map.hasLayer(primero.s.layer)) primero.s.layer.addTo(map);
        map.fitBounds(primero.l.getBounds(), { maxZoom: 15 });
        setTimeout(function () { primero.l.openPopup(); }, 450);   // después de que termine el movimiento del mapa
        partes.push(h.length + " título(s) minero(s)");
      }
      partes.push(n + " denuncia(s)");
      mensaje("Resultados: " + partes.join(" y ") + ".");
      if (!h.length && n) {
        var pts = reportes.filter(function (r) { return visible(r.p); }).map(function (r) { return r.ll; });
        if (pts.length) map.fitBounds(L.latLngBounds(pts), { maxZoom: 15, padding: [30, 30] });
      }
      if (!h.length && !n) mensaje("No encontramos nada con \"" + q + "\". Prueba con otra palabra.");
    });
  }
  function limpiarBusqueda() { busqueda.q = ""; busqueda.cats = new Set(); busqueda.muni = ""; $("muni").value = ""; $("q").value = ""; refrescar(); mensaje(""); }

  $("form-buscar").addEventListener("submit", function (e) { e.preventDefault(); hacerBusqueda($("q").value); if (window.innerWidth <= 760) cerrarPanel(); });
  $("btn-limpiar").addEventListener("click", limpiarBusqueda);
  $("muni").addEventListener("change", function () {
    busqueda.muni = $("muni").value; var n = refrescar();
    mensaje(busqueda.muni ? n + " denuncia(s) en " + busqueda.muni + "." : "");
    var pts = reportes.filter(function (r) { return visible(r.p); }).map(function (r) { return r.ll; });
    if (busqueda.muni && pts.length) map.fitBounds(L.latLngBounds(pts), { maxZoom: 14, padding: [30, 30] });
  });

  /* ---------------- Cerca de mí ---------------- */
  var marcaUsuario = null;
  $("btn-cerca").addEventListener("click", function () {
    if (!navigator.geolocation) { mensaje("Tu navegador no permite usar la ubicación."); return; }
    mensaje("Buscando tu ubicación…");
    navigator.geolocation.getCurrentPosition(function (pos) {
      var lat = pos.coords.latitude, lon = pos.coords.longitude;
      if (marcaUsuario) map.removeLayer(marcaUsuario);
      marcaUsuario = L.marker([lat, lon], { icon: L.divIcon({ html: el("div", { class: "pin-usuario" }), className: "pin-wrap", iconSize: [16, 16] }), title: "Tu ubicación" }).addTo(map);
      var mejor = null;
      reportes.forEach(function (r) {
        if (!visible(r.p)) return;
        var d = Lg.distanciaM(lat, lon, r.ll[0], r.ll[1]);
        if (!mejor || d < mejor.d) mejor = { d: d, r: r };
      });
      if (mejor && mejor.d < 50000) {
        map.fitBounds(L.latLngBounds([[lat, lon], mejor.r.ll]), { maxZoom: 16, padding: [40, 40] });
        mensaje("La denuncia más cercana está a " + Lg.formatoDist(mejor.d) + ".");
      } else { map.setView([lat, lon], 13); mensaje(mejor ? "No hay denuncias a menos de 50 km." : "No hay denuncias visibles."); }
      if (window.innerWidth <= 760) cerrarPanel();
    }, function () { mensaje("No pudimos obtener tu ubicación. Revisa el permiso del navegador."); }, { enableHighAccuracy: true, timeout: 15000 });
  });

  /* ---------------- Pestañas y panel (celular) ---------------- */
  function abrirPanel() { $("panel").classList.add("abierto"); $("btn-panel").classList.add("abierto"); }
  function cerrarPanel() { $("panel").classList.remove("abierto"); $("btn-panel").classList.remove("abierto"); }
  $("btn-panel").addEventListener("click", abrirPanel);
  $("cerrar-panel").addEventListener("click", cerrarPanel);
  if (window.innerWidth <= 760) cerrarPanel();

  function mostrarVista(v) {
    ["geovisor", "denuncia", "informe"].forEach(function (x) { $("vista-" + x).hidden = (x !== v); });
    Array.prototype.forEach.call(document.querySelectorAll(".tab"), function (b) { b.setAttribute("aria-selected", b.dataset.vista === v ? "true" : "false"); });
    if (v === "geovisor") setTimeout(function () { map.invalidateSize(); }, 50);
    if (v === "informe") renderInforme();
  }
  Array.prototype.forEach.call(document.querySelectorAll(".tab"), function (b) { b.addEventListener("click", function () { mostrarVista(b.dataset.vista); }); });

  /* ---------------- Denuncia (enlace al formulario) ---------------- */
  var urlKobo = Lg.urlSegura(C.KOBO_FORM_URL);
  var a = $("enlace-kobo");
  if (urlKobo) a.href = urlKobo; else { a.setAttribute("aria-disabled", "true"); $("nota-kobo").hidden = false; }
  var correo = $("enlace-correo"); correo.textContent = C.CORREO; correo.href = "mailto:" + C.CORREO;

  /* ---------------- Informe ---------------- */
  var titulosGeom = null;
  function renderInforme() {
    var cont = $("informe"); cont.textContent = "";
    cont.appendChild(el("h1", { text: "Informe de denuncias" }));
    cont.appendChild(el("p", { text: "Resumen de las denuncias que la comunidad ha enviado y que el equipo revisó y aprobó para publicar." }));
    var total = reportes.length;
    var t = el("div", { class: "numero total" }, [el("b", { text: String(total) }), el("span", { text: "denuncias publicadas" })]);
    cont.appendChild(el("div", { class: "numeros" }, [t]));

    cont.appendChild(el("h2", { text: "Por tipo de afectación" }));
    var g = el("div", { class: "numeros" });
    CATS.forEach(function (c) {
      var n = reportes.filter(function (r) { return (r.p.tipos || []).indexOf(c.id) !== -1; }).length;
      var enl = el("a", { class: "numero", href: "#" }, [chip(c), el("b", { text: String(n) }), el("span", { text: c.nombre })]);
      enl.addEventListener("click", function (e) {
        e.preventDefault(); activas.clear(); activas.add(c.id);
        Object.keys(menu.checks).forEach(function (k) { menu.checks[k].checked = (k === c.id); });
        refrescar(); mostrarVista("geovisor");
      });
      g.appendChild(enl);
    });
    cont.appendChild(g);

    function barras(titulo, mapa, clase) {
      cont.appendChild(el("h2", { text: titulo }));
      var keys = Object.keys(mapa).sort(); if (!keys.length) { cont.appendChild(el("p", { class: "nota-pie", text: "Aún no hay datos." })); return; }
      var max = Math.max.apply(null, keys.map(function (k) { return mapa[k]; }));
      var box = el("div", { class: "barras" });
      keys.forEach(function (k) {
        var b = el("div", { class: "b " + (clase || "") }); b.style.width = Math.max(4, Math.round(100 * mapa[k] / max)) + "%";
        box.appendChild(el("span", { text: k })); box.appendChild(el("div", {}, [b])); box.appendChild(el("b", { text: String(mapa[k]) }));
      });
      cont.appendChild(box);
    }
    var porMuni = {}, porMes = {};
    reportes.forEach(function (r) {
      var m = r.p.municipio || "Sin dato"; porMuni[m] = (porMuni[m] || 0) + 1;
      if (r.p.fecha) { var k = r.p.fecha.slice(0, 7); porMes[k] = (porMes[k] || 0) + 1; }
    });
    barras("Por municipio", porMuni); barras("Por mes (fecha del hecho)", porMes, "v");

    var defT = window.CAPAS.filter(function (d) { return d.ficha === "titulo"; })[0];
    cargarCapa(defT).then(function (s) {
      if (!s.listo) return;
      var dentro = reportes.filter(function (r) {
        if (r.p.ubicacion !== "exacta") return false;
        return s.datos.features.some(function (f) { return Lg.puntoEnGeometria(r.ll[1], r.ll[0], f.geometry); });
      }).length;
      var exactas = reportes.filter(function (r) { return r.p.ubicacion === "exacta"; }).length;
      cont.appendChild(el("h2", { text: "Denuncias y títulos mineros" }));
      cont.appendChild(el("p", { text: dentro + " de " + exactas + " denuncias con ubicación exacta están dentro de un título minero vigente." }));
    });
    cont.appendChild(el("p", { class: "nota-pie", text: "Solo se cuentan las denuncias aprobadas y autorizadas para publicar. Las de ubicación aproximada o reservada no se usan en el cruce con títulos." }));
  }

  /* ---------------- Arranque ---------------- */
  construirMenu();
  cargarReportes().then(function () {
    var params = new URLSearchParams(location.search), cat = params.get("cat");
    if (cat && catPorId[cat]) {
      activas.clear(); activas.add(cat);
      Object.keys(menu.checks).forEach(function (k) { menu.checks[k].checked = (k === cat); });
    }
    refrescar();
    if (params.get("vista") === "informe" || params.get("vista") === "denuncia") mostrarVista(params.get("vista"));
  });
})();
