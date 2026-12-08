/* CAPAS DEL MAPA (las que vienen de QGIS).
 * Cada capa es un archivo GeoJSON dentro de mapa/data/. Si el archivo no existe todavía,
 * la capa aparece en el menú como "en preparación" y no rompe nada.
 *
 * grupo: 1 = Cartografía base | 2 = Zonas de protección | 3 = Minería y afectaciones
 * encendida: true/false = si arranca prendida.
 * estilo (líneas y polígonos): color, weight (grosor en píxeles), fillColor, fillOpacity, dashArray.
 * icono (capas de puntos): emoji o ruta de archivo, por ejemplo "iconos/acueducto.svg".
 * Los colores y grosores son PROVISIONALES: se reemplazan con la tabla de estilos del cliente.
 */
window.GRUPOS = {
  1: { nombre: "1. Cartografía base", nota: "Encendida desde el inicio; se puede apagar." },
  2: { nombre: "2. Zonas de protección", nota: "Apagada; se puede encender." },
  3: { nombre: "3. Minería y afectaciones", nota: "Títulos, solicitudes y denuncias de la comunidad." }
};

window.CAPAS = [
  /* ---- Grupo 1: Cartografía base ---- */
  { id: "cuerpos_agua", grupo: 1, nombre: "Cuerpos de agua (lagunas, manantiales, nacederos)", archivo: "data/capas/cuerpos_agua.geojson",
    encendida: true, estilo: { color: "#2B7A9B", weight: 1.5, fillColor: "#7FC4DE", fillOpacity: 0.55 }, icono: "💧" },
  { id: "veredas", grupo: 1, nombre: "Veredas", archivo: "data/veredas.geojson",
    encendida: true, estilo: { color: "#7A6A55", weight: 1, fillColor: "#7A6A55", fillOpacity: 0.03, dashArray: "4 3" } },
  { id: "rios", grupo: 1, nombre: "Ríos y quebradas", archivo: "data/cursos_agua.geojson",
    encendida: true, estilo: { color: "#2B7A9B", weight: 2, fillOpacity: 0 } },
  { id: "equipamientos", grupo: 1, nombre: "Equipamientos", archivo: "data/capas/equipamientos.geojson",
    encendida: false, estilo: { color: "#555", weight: 1 }, icono: "🏫" },

  /* ---- Grupo 2: Zonas de protección ---- */
  { id: "recarga_hidrica", grupo: 2, nombre: "Zonas de recarga hídrica", archivo: "data/capas/recarga_hidrica.geojson",
    encendida: false, estilo: { color: "#2E8B8B", weight: 1.5, fillColor: "#5FC2C2", fillOpacity: 0.3 } },
  { id: "acuiferos", grupo: 2, nombre: "Acuíferos", archivo: "data/capas/acuiferos.geojson",
    encendida: false, estilo: { color: "#3B6FB6", weight: 1.5, fillColor: "#8DB3E6", fillOpacity: 0.3 } },
  { id: "paramo_pisba", grupo: 2, nombre: "Páramo de Pisba 2022", archivo: "data/paramo_pisba.geojson",
    encendida: false, estilo: { color: "#3F7D4E", weight: 2, fillColor: "#B4CF7B", fillOpacity: 0.3 } },
  { id: "ronda_hidrica", grupo: 2, nombre: "Ronda hídrica y de nacimientos", archivo: "data/capas/ronda_hidrica.geojson",
    encendida: false, estilo: { color: "#1B7FA8", weight: 1.5, fillColor: "#7FC4DE", fillOpacity: 0.25, dashArray: "5 3" } },
  { id: "acueductos", grupo: 2, nombre: "Acueductos comunitarios", archivo: "data/capas/acueductos.geojson",
    encendida: false, estilo: { color: "#0F4C8A", weight: 3 }, icono: "🚰" },

  /* ---- Grupo 3: Minería (las denuncias de Kobo se agregan solas, abajo) ---- */
  { id: "titulos_vigentes", grupo: 3, nombre: "Títulos mineros vigentes", archivo: "data/titulos.geojson", ficha: "titulo",
    encendida: true, estilo: { color: "#B4532A", weight: 2, fillColor: "#B4532A", fillOpacity: 0.22 } },
  { id: "solicitudes", grupo: 3, nombre: "Solicitudes vigentes", archivo: "data/capas/solicitudes_vigentes.geojson", ficha: "titulo",
    encendida: false, estilo: { color: "#A9791F", weight: 2, fillColor: "#E0B54D", fillOpacity: 0.2, dashArray: "6 4" } }
];

/* Nombres bonitos para la ficha de los títulos (clave del archivo → texto). */
window.ETIQUETAS = {
  expediente: "Expediente", placa: "Expediente", codigo: "Código", titulo: "Título", titular: "Titular", material: "Material",
  estado: "Estado", licencia: "Licencia ambiental", eia: "EIA", pma: "PMA", pto: "PTO", paramo: "Traslape con páramo",
  area_ha: "Área (ha)", municipio: "Municipio", nombre: "Nombre", fecha: "Fecha"
};
