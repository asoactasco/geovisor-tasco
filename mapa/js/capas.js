/* CAPAS DEL MAPA, con los estilos de QGIS de la cliente (colores, grosores, rayados, íconos).
 * Cada capa es un archivo dentro de mapa/data/. Si el archivo no existe, la capa aparece
 * en el menú como "en preparación" y no rompe nada.
 *
 * grupo: 1 = Cartografía base | 2 = Zonas de protección | 3 = Minería y afectaciones
 * encendida: true/false = si arranca prendida.      minZoom: la capa solo se ve al acercar el mapa (igual que en QGIS, 1:100.000).
 * estilo: color (borde/línea), weight (px), opacity, fillColor, fillOpacity, dashArray, patron (rayado de PATRONES)
 * por: pinta cada objeto según un campo:  { campo, mapa: { valor: { etiqueta, estilo | [estilo, estilo] , marcador } }, ocultarOtros }
 * marcador (puntos): { svg: "iconos/x.svg", ancho: px }  o  { circulos: [{d, fill, borde, bw}], op }
 * etiqueta: { campo, px, color, minZoom }  = texto fijo junto al objeto (como las etiquetas de QGIS)
 * campos: qué datos se ven en la ficha, como [campo, "Etiqueta"].
 */
window.GRUPOS = {
  1: { nombre: "1. Cartografía base", nota: "Encendida desde el inicio; se puede apagar." },
  2: { nombre: "2. Zonas de protección", nota: "Apagada; se puede encender." },
  3: { nombre: "3. Minería y afectaciones", nota: "Títulos, solicitudes y denuncias de la comunidad." }
};

/* Rayados (los que QGIS dibuja con "patrón de líneas" y "puntos"). tam = tamaño del cuadrito en px, giro = ángulo. */
window.PATRONES = {
  carbon:   { tam: 5, fondo: "#273747", puntos: { color: "#fff", r: 0.75 } },
  arenas:   { tam: 4, fondo: "#FFF891", fondoOp: 0.5, giro: 45, lineas: { color: "#B58A00", ancho: 0.8 } },
  calizas:  { tam: 3, fondo: "#FF4C00", giro: 45, lineas: { color: "#B53A00", ancho: 0.8 } },
  hierro:   { tam: 4, fondo: "#439AA9", puntos: { color: "#fff", r: 0.9 } },
  multi:    { tam: 5, fondo: "#D50000", puntos: { color: "#fff", r: 0.75 } },
  otros:    { tam: 3, giro: 45, lineas: { color: "#8A9AA9", ancho: 0.8 } },
  solicitud:{ tam: 2.5, fondo: "#FFFFFF", fondoOp: 0.4, giro: 45, lineas: { color: "#8A9AA9", ancho: 0.7 } },
  recarga:  { tam: 3.8, giro: 45, lineas: { color: "#30C6D0", ancho: 1 } },
  descarga: { tam: 3.8, giro: 45, lineas: { color: "#377EB8", ancho: 1 } }
};

/* mm de QGIS -> píxeles de pantalla */
function mm(x) { return Math.round(x * 3.78 * 10) / 10; }

window.CAPAS = [
  /* ---- Grupo 1: Cartografía base ----
     Municipios y veredas NO se muestran en el mapa (decisión de la cliente).
     El archivo data/veredas.geojson sí debe seguir existiendo: el robot lo usa para ubicar
     las denuncias "generalizadas" en el centro de su vereda. */
  { id: "lagunas", grupo: 1, sub: "Cuerpos de agua", nombre: "Lagunas", archivo: "data/capas/lagunas.geojson", encendida: true,
    estilo: { color: "#5A70FF", weight: 0.6, fillColor: "#D6EDFF", fillOpacity: 1 },
    etiqueta: { campo: "nombre", px: 11, color: "#0070FF", minZoom: 13 }, campos: [["nombre", "Nombre"]] },
  { id: "nacederos", grupo: 1, nombre: "Nacederos", archivo: "data/capas/nacederos.geojson", encendida: true,
    marcador: { circulos: [{ d: 15, fill: "#61C5D7", borde: "#fff", bw: 0.8 }, { d: 7.6, fill: "#09D3D6" }], op: 0.7 },
    campos: [["municipio", "Municipio"]] },
  { id: "rios", grupo: 1, nombre: "Ríos y quebradas", archivo: "data/cursos_agua.geojson", encendida: false, linea: true,
    estilo: { fillOpacity: 0, lineCap: "butt" },
    por: { campo: "regla", mapa: {
      "1": { etiqueta: "Quebrada", estilo: { color: "#4D9BE8", weight: mm(0.76) } },
      "2": { etiqueta: "Quebrada", estilo: { color: "#4D9BE8", weight: mm(0.76) } },
      "3": { etiqueta: "Río", estilo: [{ color: "#FFFFFF", weight: mm(3.78) }, { color: "#4D9BE8", weight: mm(1.89) }] } }, ocultarOtros: true },
    leyenda: [{ etiqueta: "Quebrada", estilo: { color: "#4D9BE8", weight: 2 } }, { etiqueta: "Río", estilo: { color: "#4D9BE8", weight: 4 } }],
    campos: [["nombre", "Nombre"]] },
  { id: "rio_chicamocha", grupo: 1, nombre: "Río Chicamocha", archivo: "data/capas/rio_chicamocha.geojson", encendida: true,
    estilo: { color: "#5A70FF", weight: 0.6, fillColor: "#D6EDFF", fillOpacity: 1 }, campos: [["nombre", "Nombre"]] },
  { id: "cancha", grupo: 1, sub: "Equipamientos (se ven al acercar el mapa)", nombre: "Canchas", archivo: "data/capas/cancha.geojson", encendida: true, minZoom: 13,
    marcador: { svg: "iconos/cancha.svg", ancho: 17 }, etiqueta: { campo: "nombre", px: 9, color: "#000", minZoom: 13 }, campos: [["nombre", "Nombre"]] },
  { id: "capilla_iglesia", grupo: 1, nombre: "Capillas e iglesias", archivo: "data/capas/capilla_iglesia.geojson", encendida: true, minZoom: 13,
    marcador: { svg: "iconos/iglesia.svg", ancho: 19 }, campos: [["nombre", "Nombre"]] },
  { id: "escuela_colegio", grupo: 1, nombre: "Escuelas y colegios", archivo: "data/capas/escuela_colegio.geojson", encendida: true, minZoom: 13,
    marcador: { svg: "iconos/escuela.svg", ancho: 19 }, etiqueta: { campo: "nombre", px: 9, color: "#000", minZoom: 13 }, campos: [["nombre", "Nombre"]] },
  { id: "salon_comunal", grupo: 1, nombre: "Salones comunales", archivo: "data/capas/salon_comunal.geojson", encendida: true, minZoom: 13,
    marcador: { svg: "iconos/salon_comunal.svg", ancho: 19 }, etiqueta: { campo: "nombre", px: 9, color: "#000", minZoom: 13 }, campos: [["nombre", "Nombre"]] },

  /* ---- Grupo 2: Zonas de protección ---- */
  { id: "paramo_pisba", grupo: 2, nombre: "Páramo de Pisba 2022", archivo: "data/paramo_pisba.geojson", encendida: false,
    estilo: { color: "#FB9A99", weight: mm(1.51), fillColor: "#FB9A99", fillOpacity: 0.3 }, campos: [["nombre", "Zona"]] },
  { id: "pnn_pisba", grupo: 2, nombre: "PNN Pisba", archivo: "data/capas/pnn_pisba.geojson", encendida: false,
    estilo: { color: "#BC0057", weight: mm(0.98), fillColor: "#BC0057", fillOpacity: 0.25 }, campos: [["nombre", "Área protegida"]] },
  { id: "ronda_hidrica", grupo: 2, nombre: "Ronda hídrica y de nacimientos", archivo: "data/capas/ronda_hidrica.geojson", encendida: false,
    estilo: { color: "#404040", opacity: 0.5, weight: mm(0.38), fillColor: "#CBFFEC", fillOpacity: 0.5 }, campos: [["nombre", "Zona"]] },
  { id: "recarga_hidrica", grupo: 2, nombre: "Zonas de recarga y descarga", archivo: "data/capas/recarga_hidrica.geojson", encendida: false,
    estilo: { fillOpacity: 1 },
    por: { campo: "tipo", mapa: {
      "20101": { etiqueta: "Zona de recarga hídrica", estilo: { patron: "recarga", color: "#4ABBE9", weight: mm(0.38), fillOpacity: 1, m: "#30C6D0" } },
      "20102": { etiqueta: "Zona de descarga", estilo: { patron: "descarga", color: "#E41A1C", weight: mm(1.13), fillOpacity: 1, m: "#377EB8" } } } },
    campos: [["nombre", "Nombre"], ["codigo", "Código"]] },
  { id: "acuiferos", grupo: 2, nombre: "Acuíferos", archivo: "data/capas/acuiferos.geojson", encendida: false,
    por: { campo: "etiqueta", ocultarOtros: true, mapa: {
      "Acuífero semiconfinado, A2": { etiqueta: "Semiconfinado A2", estilo: { fillColor: "#9ABCC9", fillOpacity: 1, color: "#575757", weight: mm(0.98), dashArray: "1 5", lineCap: "round" } },
      "Acuífero confinado, B4": { etiqueta: "Confinado B4", estilo: { fillColor: "#4787B3", fillOpacity: 1, color: "#808080", weight: mm(1.89) } },
      "Acuífero confinado, A3": { etiqueta: "Confinado A3", estilo: { fillColor: "#305D79", fillOpacity: 1, color: "#808080", weight: mm(1.89) } },
      "Acuífero confinado, B3": { etiqueta: "Confinado B3", estilo: { fillColor: "#80A3B9", fillOpacity: 1, color: "#808080", weight: mm(1.89) } } } },
    campos: [["nombre", "Tipo"], ["codigo", "Código"]] },
  { id: "acueductos", grupo: 2, nombre: "Captaciones de agua", archivo: "data/capas/acueductos.geojson", encendida: false, minZoom: 13,
    por: { campo: "tipo", mapa: {
      "acueducto": { etiqueta: "Captación de acueducto", marcador: { svg: "iconos/captacion_acueducto.svg", ancho: 33 } },
      "distrito": { etiqueta: "Captación de distrito de riego", marcador: { svg: "iconos/captacion_dr.svg", ancho: 33 } },
      "otra": { etiqueta: "Otras captaciones", marcador: { svg: "iconos/captacion_x.svg", ancho: 30, texto: "?", textoColor: "#FF0000" } } } },
    etiqueta: { campo: "nombre", px: 11, color: "#000", minZoom: 13 }, campos: [["nombre", "Captación"]] },

  /* ---- Grupo 3: Minería (las denuncias de Kobo se agregan solas, abajo) ----
     Se usan los 51 títulos de Tasco, igual que el proyecto de QGIS de la cliente.
     Para mostrar los 360 de la región cambie "data/titulos.geojson" por "data/titulos_region.geojson". */
  { id: "titulos_vigentes", grupo: 3, nombre: "Títulos vigentes", archivo: "data/titulos.geojson", ficha: "titulo", encendida: true,
    por: { campo: "clase", mapa: {
      "1 Carbón": { etiqueta: "Carbón", estilo: { patron: "carbon", fillOpacity: 0.4, color: "#273747", opacity: 0.4, weight: mm(0.76), m: "#273747" } },
      "2 Arenas y materiales de construcción": { etiqueta: "Arenas y materiales de construcción", estilo: { patron: "arenas", fillOpacity: 1, color: "#FFB300", weight: mm(0.98), m: "#FFF891" } },
      "3 Calizas y rocas industriales": { etiqueta: "Calizas y rocas", estilo: { patron: "calizas", fillOpacity: 1, color: "#FF7F00", weight: mm(0.98), m: "#FF4C00" } },
      "4 Hierro": { etiqueta: "Hierro", estilo: { patron: "hierro", fillOpacity: 1, color: "#439AA9", weight: mm(0.98), m: "#439AA9" } },
      "5 Multimineral": { etiqueta: "Multimineral", estilo: { patron: "multi", fillOpacity: 0.5, color: "#A40000", weight: mm(0.98), m: "#D50000" } },
      "6 Otros": { etiqueta: "Otros", estilo: { patron: "otros", fillOpacity: 1, color: "#8A9AA9", weight: mm(0.98), m: "#8A9AA9" } } },
      defecto: { patron: "otros", fillOpacity: 1, color: "#8A9AA9", weight: mm(0.98) } },
    campos: [["expediente", "Expediente"], ["titular", "Titular"], ["material", "Material"], ["modalidad", "Modalidad"], ["etapa", "Etapa"],
      ["estado", "Estado"], ["pto_pti", "PTO / PTI"], ["municipios", "Municipios"], ["area_ha", "Área (ha)"], ["fecha_inicio", "Fecha de inicio"],
      ["fecha_terminacion", "Fecha de terminación"], ["paramo", "Traslape con páramo"]] },
  { id: "solicitudes", grupo: 3, nombre: "Solicitudes vigentes", archivo: "data/capas/solicitudes_vigentes.geojson", ficha: "titulo", encendida: false,
    estilo: { patron: "solicitud", fillOpacity: 1, color: "#8A9AA9", weight: mm(0.67) * 0.75, dashArray: "1 4", lineCap: "round", m: "#FFFFFF" },
    campos: [["expediente", "Expediente"], ["material", "Material"], ["modalidad", "Modalidad"], ["estado", "Estado"],
      ["municipios", "Municipios"], ["area_ha", "Área (ha)"], ["fecha_solicitud", "Fecha de solicitud"], ["paramo", "Traslape con páramo"]] }
];
