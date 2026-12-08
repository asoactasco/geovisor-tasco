/* Portada: correo de contacto y contadores de denuncias por tipo (todo se escribe con textContent). */
(function () {
  "use strict";
  var C = window.CONFIG, CATS = window.CATEGORIAS, Lg = window.Logica;
  var a = document.getElementById("correo");
  a.textContent = C.CORREO; a.href = "mailto:" + C.CORREO;

  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  var cont = document.getElementById("contadores");

  function pintar(cuentas, ok) {
    cont.textContent = "";
    CATS.forEach(function (c) {
      var enl = el("a", "contador"); enl.href = "mapa/mapa.html?cat=" + encodeURIComponent(c.id);
      var ch = el("span", "chip"); ch.style.background = c.color;
      if (Lg.iconoEsArchivo(c.icono)) { var im = el("img"); im.src = "mapa/" + c.icono; im.alt = ""; ch.appendChild(im); } else ch.textContent = c.icono;
      enl.appendChild(ch); enl.appendChild(el("b", "", ok ? String(cuentas[c.id] || 0) : "–")); enl.appendChild(el("span", "t", c.nombre));
      cont.appendChild(enl);
    });
  }
  pintar({}, false);
  fetch("mapa/data/reportes_publicos.geojson").then(function (r) { return r.ok ? r.json() : null; }).then(function (g) {
    if (!g || !g.features) return;
    var cuentas = {};
    g.features.forEach(function (f) { ((f.properties || {}).tipos || []).forEach(function (t) { cuentas[t] = (cuentas[t] || 0) + 1; }); });
    pintar(cuentas, true);
  }).catch(function () {});
})();
