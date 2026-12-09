/* CATEGORÍAS Y SINÓNIMOS
 *
 * - "id" debe ser IGUAL al valor del formulario de Kobo (hoja "choices", lista tipo_afectacion).
 * - "pestana" decide en cuál pestaña aparece el botón: "mineria" o "agua".
 * - "icono" es PROVISIONAL (emoji). Cuando el cliente entregue los íconos del taller,
 *   se cambian aquí (ver GUIA al final de este archivo).
 * - Los SINÓNIMOS de abajo son una propuesta inicial: reemplácelos con la lista real
 *   que use la comunidad. Escriba las palabras en minúscula y SIN tildes.
 * - Si el formulario cambia (se agrega o quita un tipo), hay que cambiarlo aquí
 *   y también en la lista TIPOS de scripts/anonimizar.py.
 */
window.CATEGORIAS = [
  /* ---- Pestaña "Minería y suelo" ---- */
  { id: "mineria_activa",               nombre: "Bocamina nueva o activa",        pestana: "mineria", icono: "⛏️", color: "#B4532A" },
  { id: "bocamina_huerfana",            nombre: "Bocamina huérfana",              pestana: "mineria", icono: "🕳️", color: "#6B4A3A" },
  { id: "bocamina_sin_cierre_adecuado", nombre: "Bocamina sin cierre adecuado",   pestana: "mineria", icono: "🚧", color: "#A9791F" },
  { id: "escombreras",                  nombre: "Escombreras o botaderos",        pestana: "mineria", icono: "🧱", color: "#5B6B6A" },
  { id: "pto_desecho_minero",           nombre: "Punto de desechos de minería",   pestana: "mineria", icono: "🗑️", color: "#4B4B5E" },
  { id: "grietas_vivienda",             nombre: "Grietas en vivienda o terreno",  pestana: "mineria", icono: "🏚️", color: "#8A5A2B" },
  { id: "deslizamiento",                nombre: "Deslizamientos",                 pestana: "mineria", icono: "⛰️", color: "#7A5C2E" },
  { id: "tala_paramo_subparamo",        nombre: "Tala en páramo o subpáramo",     pestana: "mineria", icono: "🌲", color: "#2F6B3E" },
  { id: "cultivos_maderables",          nombre: "Cultivos de eucalipto o pino",   pestana: "mineria", icono: "🌳", color: "#3F7D4E" },
  { id: "suelo_acido",                  nombre: "Suelos ácidos",                  pestana: "mineria", icono: "⚗️", color: "#B8741A" },
  { id: "ruido_explosiones",            nombre: "Explosiones o vibraciones",      pestana: "mineria", icono: "💥", color: "#9C3D3D" },
  { id: "otro",                         nombre: "Otro",                           pestana: "mineria", icono: "📍", color: "#5B6B6A" },
  /* ---- Pestaña "Agua" ---- */
  { id: "contaminacion_agua",           nombre: "Agua contaminada",               pestana: "agua",    icono: "🧪", color: "#6A4C93" },
  { id: "secamiento_nacimiento",        nombre: "Nacimiento seco",                pestana: "agua",    icono: "💧", color: "#1B7FA8" },
  { id: "drenajes_acidos",              nombre: "Drenajes ácidos",                pestana: "agua",    icono: "⚠️", color: "#C2641F" }
];

window.SINONIMOS = {
  /* --- Lista de la comunidad (tarjeta escrita a mano) --- */
  "aguas turbias": ["contaminacion_agua"], "aguas contaminadas": ["contaminacion_agua"],
  "bajas de ph": ["drenajes_acidos", "contaminacion_agua"], "ph bajo": ["drenajes_acidos", "contaminacion_agua"], "ph": ["drenajes_acidos", "contaminacion_agua"],
  "metales pesados": ["contaminacion_agua", "drenajes_acidos"], "aguas con metales pesados": ["contaminacion_agua", "drenajes_acidos"],
  "aguas acidas": ["drenajes_acidos"], "acida": ["drenajes_acidos", "suelo_acido"],
  "no apta para consumo": ["contaminacion_agua"], "agua no apta": ["contaminacion_agua"], "no sirve para tomar": ["contaminacion_agua"],
  "aguas podridas": ["contaminacion_agua"], "podrida": ["contaminacion_agua"], "aguas negras": ["contaminacion_agua"], "agua negra": ["contaminacion_agua"],
  "hueco": ["mineria_activa", "bocamina_huerfana", "bocamina_sin_cierre_adecuado"],
  "mina vieja": ["bocamina_huerfana"], "mina abandonada": ["bocamina_huerfana"], "abandonada": ["bocamina_huerfana"],
  "bocamina": ["mineria_activa", "bocamina_huerfana", "bocamina_sin_cierre_adecuado"],
  "socavon": ["mineria_activa", "bocamina_huerfana", "bocamina_sin_cierre_adecuado"],
  "tunel": ["mineria_activa", "bocamina_huerfana"], "boquete": ["mineria_activa", "bocamina_huerfana"],
  "mina nueva": ["mineria_activa"], "mina": ["mineria_activa", "bocamina_huerfana", "bocamina_sin_cierre_adecuado"],
  "mal tapada": ["bocamina_sin_cierre_adecuado"], "tapon": ["bocamina_sin_cierre_adecuado"], "cierre": ["bocamina_sin_cierre_adecuado"],
  "escombro": ["escombreras"], "botadero": ["escombreras"], "montana de piedra": ["escombreras"],
  "basura de la mina": ["pto_desecho_minero"], "desecho": ["pto_desecho_minero"], "residuos": ["pto_desecho_minero"],
  "grieta": ["grietas_vivienda"], "rajadura": ["grietas_vivienda"], "casa rajada": ["grietas_vivienda"],
  "hundimiento": ["grietas_vivienda"], "se esta hundiendo": ["grietas_vivienda"],
  "derrumbe": ["deslizamiento"], "deslizamiento": ["deslizamiento"], "se cayo la loma": ["deslizamiento"],
  "tala": ["tala_paramo_subparamo"], "tumbaron": ["tala_paramo_subparamo"], "frailejon": ["tala_paramo_subparamo"],
  "eucalipto": ["cultivos_maderables"], "pino": ["cultivos_maderables"], "arboles": ["cultivos_maderables", "tala_paramo_subparamo"],
  "tierra mala": ["suelo_acido"], "suelo acido": ["suelo_acido"], "no crece nada": ["suelo_acido"],
  "explosion": ["ruido_explosiones"], "dinamita": ["ruido_explosiones"], "retumba": ["ruido_explosiones"],
  "vibracion": ["ruido_explosiones"], "ruido": ["ruido_explosiones"], "temblor": ["ruido_explosiones"],
  "se seco": ["secamiento_nacimiento"], "sin agua": ["secamiento_nacimiento"], "nacimiento": ["secamiento_nacimiento"],
  "ojo de agua": ["secamiento_nacimiento"], "manantial": ["secamiento_nacimiento"], "seco": ["secamiento_nacimiento"],
  "agua sucia": ["contaminacion_agua"], "agua turbia": ["contaminacion_agua"], "agua contaminada": ["contaminacion_agua"],
  "contaminacion": ["contaminacion_agua"], "aceite": ["contaminacion_agua"], "olor": ["contaminacion_agua"],
  "lodo": ["contaminacion_agua"], "barro": ["contaminacion_agua"], "sedimento": ["contaminacion_agua"],
  "agua amarilla": ["drenajes_acidos"], "agua naranja": ["drenajes_acidos"], "agua roja": ["drenajes_acidos"], "acido": ["drenajes_acidos", "suelo_acido"]
};

/* GUÍA: cómo poner los íconos del taller cuando el cliente los entregue
 *  1. Guarde cada ícono como iconos/<id>.svg (ejemplo: iconos/mineria_activa.svg).
 *  2. En esta lista, en cada categoría, cambie  icono: "⛏️"  por  icono: "iconos/mineria_activa.svg".
 *  3. El mapa detecta solo si el ícono es un archivo (termina en .svg o .png) o un emoji.
 */
