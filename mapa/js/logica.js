/* LÓGICA PURA (sin pantalla): búsqueda, distancias, validaciones de enlaces y fotos.
 * Se prueba aparte con Node, por eso no toca el documento (DOM). */
(function (root) {
  "use strict";

  function norm(s) {
    return String(s == null ? "" : s).toLowerCase().normalize("NFD")
      .replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
  }

  /* Categorías que la búsqueda "adivina" por sinónimos o por el nombre de la categoría. */
  function categoriasDeBusqueda(q, SIN, CATS) {
    var nq = " " + norm(q) + " ", out = new Set();
    Object.keys(SIN || {}).forEach(function (k) {
      if (nq.indexOf(" " + norm(k) + " ") !== -1) SIN[k].forEach(function (id) { out.add(id); });
    });
    (CATS || []).forEach(function (c) {
      var nn = norm(c.nombre);
      nq.trim().split(" ").forEach(function (w) { if (w.length >= 5 && nn.indexOf(w) !== -1) out.add(c.id); });
    });
    return out;
  }

  function coincideReporte(p, q, cats) {
    var nq = norm(q);
    if (!nq) return true;
    var texto = norm([p.descripcion, p.tipos_texto, p.vereda, p.municipio, p.tipo_otro, p.titulo_asociado].join(" "));
    if (texto.indexOf(nq) !== -1) return true;
    if (cats && cats.size && (p.tipos || []).some(function (t) { return cats.has(t); })) return true;
    var toks = nq.split(" ").filter(function (w) { return w.length >= 3; });
    return toks.length > 0 && toks.every(function (w) { return texto.indexOf(w) !== -1; });
  }

  /* Búsqueda por número de expediente / título / nombre en las propiedades de un título. */
  function coincideTitulo(props, q) {
    var nq = norm(q);
    if (nq.length < 3 || !props) return false;
    return Object.keys(props).slice(0, 40).some(function (k) {
      var v = props[k];
      return (typeof v === "string" || typeof v === "number") && norm(v).indexOf(nq) !== -1;
    });
  }

  function distanciaM(lat1, lon1, lat2, lon2) {
    var R = 6371000, r = Math.PI / 180;
    var a = Math.sin((lat2 - lat1) * r / 2) * Math.sin((lat2 - lat1) * r / 2) +
      Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin((lon2 - lon1) * r / 2) * Math.sin((lon2 - lon1) * r / 2);
    return 2 * R * Math.asin(Math.sqrt(a));
  }
  function formatoDist(m) { return m < 1000 ? Math.round(m) + " m" : (m / 1000).toFixed(1).replace(".", ",") + " km"; }

  function urlSegura(u) {
    try { var x = new URL(String(u)); return (x.protocol === "https:" || x.protocol === "http:") ? x.href : null; }
    catch (e) { return null; }
  }
  function rutaFotoSegura(p) { return typeof p === "string" && /^data\/fotos\/[A-Za-z0-9_-]+\.jpg$/.test(p) ? p : null; }
  function iconoEsArchivo(i) { return typeof i === "string" && /^[A-Za-z0-9_\-\/]+\.(svg|png)$/i.test(i) && i.indexOf("..") === -1; }

  /* Tamaño del ícono según el zoom: crece poco y nunca pasa del máximo (así no tapa la pantalla). */
  function tamanoIcono(zoom, min, max) {
    min = min || 16; max = max || 30;
    var t = 14 + (zoom - 9) * 2;
    return Math.max(min, Math.min(max, Math.round(t)));
  }

  /* ¿El punto cae dentro de este polígono (GeoJSON Polygon o MultiPolygon)? */
  function puntoEnGeometria(lon, lat, g) {
    if (!g) return false;
    function enAnillo(r) {
      var d = false;
      for (var i = 0, j = r.length - 1; i < r.length; j = i++) {
        var xi = r[i][0], yi = r[i][1], xj = r[j][0], yj = r[j][1];
        if (((yi > lat) !== (yj > lat)) && (lon < (xj - xi) * (lat - yi) / (yj - yi) + xi)) d = !d;
      }
      return d;
    }
    function enPoli(rings) {
      if (!rings.length || !enAnillo(rings[0])) return false;
      for (var k = 1; k < rings.length; k++) if (enAnillo(rings[k])) return false;
      return true;
    }
    if (g.type === "Polygon") return enPoli(g.coordinates);
    if (g.type === "MultiPolygon") return g.coordinates.some(enPoli);
    return false;
  }

  var API = { norm: norm, categoriasDeBusqueda: categoriasDeBusqueda, coincideReporte: coincideReporte,
    coincideTitulo: coincideTitulo, distanciaM: distanciaM, formatoDist: formatoDist, urlSegura: urlSegura,
    rutaFotoSegura: rutaFotoSegura, iconoEsArchivo: iconoEsArchivo, tamanoIcono: tamanoIcono,
    puntoEnGeometria: puntoEnGeometria };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else root.Logica = API;
})(typeof window !== "undefined" ? window : this);
