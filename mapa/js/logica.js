/* LÓGICA PURA (sin pantalla): búsqueda, distancias, validaciones de enlaces y fotos.
 * Se prueba aparte con Node, por eso no toca el documento (DOM). */
(function (root) {
  "use strict";

  function norm(s) {
    return String(s == null ? "" : s).toLowerCase().normalize("NFD")
      .replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
  }

  /* ---- Búsqueda tolerante a errores de ortografía ----
   * Quita tildes y mayúsculas, junta letras que suenan igual (b/v, s/c/z, ll/y, h muda, g/j, qu/k),
   * ignora el plural y acepta diferencias pequeñas ("turbya", "derumbe", "vocamina"). */
  var STOP = { de: 1, del: 1, la: 1, las: 1, el: 1, los: 1, en: 1, un: 1, una: 1, por: 1, con: 1, y: 1, o: 1, a: 1, al: 1, se: 1, que: 1, es: 1, hay: 1, mi: 1, su: 1, para: 1, no: 1, lo: 1, me: 1 };

  function fon(w) {
    w = norm(w).replace(/\s/g, "");
    w = w.replace(/ch/g, "x").replace(/ll/g, "y").replace(/g([ei])/g, "j$1").replace(/gu([ei])/g, "g$1")
      .replace(/qu/g, "k").replace(/c([ei])/g, "s$1").replace(/c/g, "k").replace(/z/g, "s")
      .replace(/v/g, "b").replace(/h/g, "").replace(/w/g, "u").replace(/(.)\1+/g, "$1");
    if (w.length > 3) w = w.replace(/e?s$/, "");
    return w;
  }
  function lev(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    var prev = [], i, j;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      var cur = [i], menor = i;
      for (j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (cur[j] < menor) menor = cur[j];
      }
      if (menor > max) return max + 1;
      prev = cur;
    }
    return prev[b.length];
  }
  function parecidas(a, b) {
    var fa = fon(a), fb = fon(b);
    if (fa === fb) return true;
    if (Math.min(fa.length, fb.length) >= 6 && (fa.indexOf(fb) === 0 || fb.indexOf(fa) === 0)) return true;   // palabra cortada: "contamin"
    var m = Math.max(fa.length, fb.length), lim = m >= 8 ? 2 : (m >= 5 ? 1 : (m === 4 && fa[0] === fb[0] ? 1 : 0));   // palabras cortas: solo si empiezan igual
    return lim > 0 && lev(fa, fb, lim) <= lim;
  }
  function palabras(t) { return norm(t).split(" ").filter(function (w) { return w && !STOP[w]; }); }

  /* Categorías que la búsqueda "adivina" por sinónimos o por el nombre de la categoría. */
  function categoriasDeBusqueda(q, SIN, CATS) {
    var qt = palabras(q), out = new Set();
    if (!qt.length) return out;
    Object.keys(SIN || {}).forEach(function (k) {
      var kt = palabras(k);
      if (kt.length && kt.every(function (w) { return qt.some(function (x) { return parecidas(x, w); }); }))
        SIN[k].forEach(function (id) { out.add(id); });
    });
    (CATS || []).forEach(function (c) {
      palabras(c.nombre).forEach(function (w) {
        if (w.length >= 5 && qt.some(function (x) { return parecidas(x, w); })) out.add(c.id);
      });
    });
    return out;
  }

  function coincideReporte(p, q, cats) {
    var nq = norm(q);
    if (!nq) return true;
    var texto = norm([p.descripcion, p.tipos_texto, p.vereda, p.municipio, p.tipo_otro, p.titulo_asociado].join(" "));
    if (texto.indexOf(nq) !== -1) return true;
    if (cats && cats.size && (p.tipos || []).some(function (t) { return cats.has(t); })) return true;
    var qt = palabras(q).filter(function (w) { return w.length >= 2; });
    if (!qt.length) return false;
    var tt = texto.split(" ").filter(Boolean);
    return qt.every(function (w) { return tt.some(function (x) { return parecidas(w, x); }); });
  }

  /* Búsqueda por número de expediente / título / titular. Ignora espacios y guiones: "hdh 151" = "HDH-151". */
  function coincideTitulo(props, q) {
    var nq = norm(q).replace(/\s/g, "");
    if (nq.length < 3 || !props) return false;
    return Object.keys(props).slice(0, 40).some(function (k) {
      var v = props[k];
      return (typeof v === "string" || typeof v === "number") && norm(v).replace(/\s/g, "").indexOf(nq) !== -1;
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

  var API = { norm: norm, parecidas: parecidas, categoriasDeBusqueda: categoriasDeBusqueda, coincideReporte: coincideReporte,
    coincideTitulo: coincideTitulo, distanciaM: distanciaM, formatoDist: formatoDist, urlSegura: urlSegura,
    rutaFotoSegura: rutaFotoSegura, iconoEsArchivo: iconoEsArchivo, tamanoIcono: tamanoIcono,
    puntoEnGeometria: puntoEnGeometria };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else root.Logica = API;
})(typeof window !== "undefined" ? window : this);
