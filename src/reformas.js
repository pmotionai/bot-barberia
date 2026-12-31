// Asistente de demostracion para empresas de reformas. Respuestas fijas (sin IA):
// saluda, contesta lo basico y recoge obra, pueblo, medidas y referencia de como lo quiere.
// No da precios ni pone hora de visita. Se activa con DEMO_REFORMAS_NOMBRE.
const ESPERA_MS = Number(process.env.DEMO_REFORMAS_ESPERA_MS || 2500);

const PUEBLOS = [
  'Alella', 'El Masnou', 'Teià', 'Premià de Dalt', 'Premià de Mar', 'Vilassar de Dalt', 'Vilassar de Mar',
  'Cabrils', 'Cabrera de Mar', 'Argentona', 'Mataró', 'Sant Andreu de Llavaneres', 'Sant Vicenç de Montalt',
  "Caldes d'Estrac", 'Arenys de Mar', 'Arenys de Munt', 'Canet de Mar', 'Sant Pol de Mar', 'Sant Cebrià de Vallalta',
  'Sant Iscle de Vallalta', 'Calella', 'Pineda de Mar', 'Santa Susanna', 'Malgrat de Mar', 'Palafolls', 'Tordera',
  'Blanes', 'Lloret de Mar', 'Barcelona', 'Badalona', 'Terrassa', 'Sabadell', 'Granollers', 'Girona',
];
const ALIAS = {
  masnou: 'El Masnou', premia: 'Premià', vilassar: 'Vilassar', cabrera: 'Cabrera de Mar', llavaneres: 'Sant Andreu de Llavaneres',
  caldetes: "Caldes d'Estrac", caldetas: "Caldes d'Estrac", arenys: 'Arenys', canet: 'Canet de Mar', 'sant pol': 'Sant Pol de Mar',
  'san pol': 'Sant Pol de Mar', pineda: 'Pineda de Mar', malgrat: 'Malgrat de Mar', lloret: 'Lloret de Mar',
};
const OBRAS = [
  [/\b(integral|piso entero|casa entera|toda la casa|todo el piso|tot el pis|tota la casa|piso completo)\b/, 'reforma integral', 'reforma integral'],
  [/\b(banos?|lavabos?|banys?|aseos?|duchas?|dutxa|baneras?|banyera|plato de ducha)\b/, 'baño', 'bany'],
  [/\b(cocinas?|cuinas?|encimera)\b/, 'cocina', 'cuina'],
  [/\b(suelos?|parquet|terra|pavimento)\b/, 'suelo', 'terra'],
  [/\b(terrazas?|terrassa|balcon|balco)\b/, 'terraza', 'terrassa'],
  [/\b(pintar|pintura)\b/, 'pintura', 'pintura'],
  [/\b(ventanas?|finestres|finestra)\b/, 'ventanas', 'finestres'],
  [/\b(local|tienda|botiga|oficina)\b/, 'local', 'local'],
  [/\b(comedor|salon|menjador|sala)\b/, 'comedor', 'menjador'],
  [/\b(habitacion(es)?|dormitorio|habitacio(ns)?)\b/, 'habitación', 'habitació'],
];

const llano = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’]/g, "'");
const mayus = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const T = {
  es: {
    hola: (e, n) => `¡Hola${n ? `, ${n}` : ''}! Soy el asistente automático de ${e}. 👋`,
    encantado: 'Claro que sí, te ayudamos.',
    obra: '¿Qué quieres reformar: baño, cocina, la casa entera u otra cosa?',
    nombre: '¿Cómo te llamas?',
    encantadoDe: (n) => `Encantado, ${n}.`,
    pueblo: '¿En qué pueblo es?',
    medidas: '¿Sabes las medidas aproximadas? Si no, no pasa nada.',
    medidasSi: 'Dime, ¿cuánto hace de largo y de ancho, más o menos?',
    ancho: '¿Y de ancho?', largo: '¿Y de largo?',
    nopasa: 'Vale, no pasa nada.',
    dim: { largo: 'de largo', ancho: 'de ancho', alto: 'de alto' },
    referencia: (o) => `¿Tienes alguna referencia de cómo te gustaría ${o || 'que quedara'}? Puede ser una foto, un enlace o me lo cuentas.`,
    referenciaSi: '¡Genial! Mándamela por aquí, o cuéntamelo en una frase.',
    fotoOk: (n) => (n > 1 ? `Recibidas las ${n} fotos, gracias.` : 'Recibida la foto, gracias.'),
    apunto: (l) => `Apuntado: ${l}.`,
    precio: 'El precio no te lo puedo decir yo: depende de cada obra. Te lo pasan por escrito después de la visita.',
    visitaFin: 'La visita la propone el equipo, que lleva la agenda. Ya tiene tus datos y te escribe por aquí.',
    visita: 'La visita la propone el equipo, que lleva la agenda. En cuanto tenga tus datos se los paso.',
    plazo: 'Los plazos te los confirma el equipo cuando vea la obra.',
    persona: (e) => `Claro. Aviso al equipo de ${e} y te escriben por aquí. Si me dejas los datos, lo tendrán todo preparado.`,
    robot: (e) => `Soy un asistente automático de ${e}. Recojo los datos y luego te atiende una persona del equipo.`,
    audio: 'Aquí todavía no puedo escuchar audios. ¿Me lo escribes en una frase?',
    otro: 'Esa duda se la paso al equipo para que te la contesten bien.',
    noentiendo: 'Perdona, no te he entendido bien.',
    fin: (n, e) => `Perfecto${n ? `, ${n}` : ''}. Ya lo tiene el equipo de ${e}. Te escriben ellos por aquí para proponerte la visita.`,
    despues: (e) => `Anotado, se lo paso también al equipo de ${e}.`,
    gracias: '¡A ti! Cualquier cosa, escríbeme por aquí.',
    ficha: 'DEMO · Esto es lo que recibiría la empresa',
    campos: ['Nombre', 'Obra', 'Pueblo', 'Medidas', 'Qué quiere', 'Referencia', 'Fotos', 'Siguiente paso'],
    sin: 'no lo ha dicho', nose: 'no las sabe', paso: 'proponerle visita', refNo: 'no tiene', refLuego: 'la enviará más adelante', refFoto: 'ha enviado foto',
    reinicio: 'Conversación borrada. Escribe «hola» para empezar de nuevo.',
  },
  ca: {
    hola: (e, n) => `Hola${n ? `, ${n}` : ''}! Soc l'assistent automàtic de ${e}. 👋`,
    encantado: "I tant, t'ajudem.",
    obra: 'Què vols reformar: bany, cuina, tota la casa o una altra cosa?',
    nombre: 'Com et dius?',
    encantadoDe: (n) => `Encantat, ${n}.`,
    pueblo: 'A quin poble és?',
    medidas: 'Saps les mides aproximades? Si no, cap problema.',
    medidasSi: "Digue'm, quant fa de llarg i d'ample, més o menys?",
    ancho: "I d'ample?", largo: 'I de llarg?',
    nopasa: 'Cap problema.',
    dim: { largo: 'de llarg', ancho: "d'ample", alto: "d'alt" },
    referencia: (o) => `Tens alguna referència de com t'agradaria ${o || 'que quedés'}? Pot ser una foto, un enllaç o m'ho expliques.`,
    referenciaSi: "Genial! Envia-me-la per aquí, o explica-m'ho en una frase.",
    fotoOk: (n) => (n > 1 ? `Rebudes les ${n} fotos, gràcies.` : 'Rebuda la foto, gràcies.'),
    apunto: (l) => `Apuntat: ${l}.`,
    precio: 'El preu no te\'l puc dir jo: depèn de cada obra. Te\'l passen per escrit després de la visita.',
    visitaFin: "La visita la proposa l'equip, que porta l'agenda. Ja té les teves dades i t'escriu per aquí.",
    visita: "La visita la proposa l'equip, que porta l'agenda. Quan tingui les teves dades, els les passo.",
    plazo: "Els terminis te'ls confirma l'equip quan vegi l'obra.",
    persona: (e) => `És clar. Aviso l'equip de ${e} i t'escriuen per aquí. Si em deixes les dades, ho tindran tot a punt.`,
    robot: (e) => `Soc un assistent automàtic de ${e}. Recullo les dades i després t'atén una persona de l'equip.`,
    audio: "Aquí encara no puc escoltar àudios. M'ho escrius en una frase?",
    otro: "Aquest dubte el passo a l'equip perquè te'l contestin bé.",
    noentiendo: "Perdona, no t'he entès bé.",
    fin: (n, e) => `Perfecte${n ? `, ${n}` : ''}. Ja ho té l'equip de ${e}. T'escriuen ells per aquí per proposar-te la visita.`,
    despues: (e) => `Anotat, ho passo també a l'equip de ${e}.`,
    gracias: 'A tu! Qualsevol cosa, escriu-me per aquí.',
    ficha: "DEMO · Això és el que rebria l'empresa",
    campos: ['Nom', 'Obra', 'Poble', 'Mides', 'Què vol', 'Referència', 'Fotos', 'Següent pas'],
    sin: 'no ho ha dit', nose: 'no les sap', paso: 'proposar-li visita', refNo: 'no en té', refLuego: "l'enviarà més endavant", refFoto: 'ha enviat foto',
    reinicio: 'Conversa esborrada. Escriu «hola» per tornar a començar.',
  },
};

function detectarIdioma(t, actual) {
  if (/\b(vull|voldria|soc|bon dia|bona tarda|bany|cuina|gracies|quant|poble|amb|tinc|mides|estic|fer una|puc)\b/.test(t)) return 'ca';
  if (/\b(quiero|quisiera|soy|buenos dias|buenas|bano|cocina|gracias|cuanto|pueblo|con|tengo|medidas|estoy|hacer|puedo)\b/.test(t)) return 'es';
  return actual;
}

function buscarPueblo(t, preguntado, original) {
  const todos = [...PUEBLOS].sort((a, b) => b.length - a.length);
  for (const p of todos) if (new RegExp(`\\b${llano(p)}\\b`).test(t)) return p;
  for (const [k, v] of Object.entries(ALIAS)) if (new RegExp(`\\b${k}\\b`).test(t)) return v;
  const m = original.match(/\b(?:soy de|soc de|vivo en|visc a|vivim a|vivimos en|estoy en|estic a|es en|és a)\s+((?:(?:el|la|les|los|sant|santa|san|l')\s*)?[A-ZÀ-Ú][\wÀ-ÿ'·-]*(?:\s+(?:de|d'|del)?\s*[A-ZÀ-Ú][\wÀ-ÿ'·-]*)*)/i);
  const lugar = original.match(/\b(?:en|a)\s+((?:Sant|Santa|San|La|El|L')?\s*[A-ZÀ-Ú][a-zà-ÿ'·-]+(?:\s+(?:de|del)\s+[A-ZÀ-Ú][a-zà-ÿ'·-]+)*)/);
  if (lugar && !m) return lugar[1].trim();
  if (m && !/^(un|una|mi|la obra|casa|piso|obra)\b/i.test(m[1]) && /[A-ZÀ-Ú]/.test(m[1])) return m[1].trim().replace(/\s+(y|i|quiero|vull|con|para)\b.*$/i, '');
  if (preguntado && t.split(/\s+/).length <= 4 && /^[a-z' ·.-]+$/.test(t) && !/\b(no|si|hola|vale|ok|gracias|reforma|cuando|cuanto|que|un|una|tirar|cambiar|poner|quitar|quiero|vull)\b/.test(t)) {
    return original.trim().replace(/^(en|a|es en|és a|de|soy de|soc de)\s+/i, '').replace(/[.!]+$/, '').replace(/^./, (c) => c.toUpperCase());
  }
  return null;
}

const CON_ARTICULO = {
  baño: 'el baño', cocina: 'la cocina', suelo: 'el suelo', terraza: 'la terraza', local: 'el local', comedor: 'el comedor', 'habitación': 'la habitación',
  bany: 'el bany', cuina: 'la cuina', terra: 'el terra', terrassa: 'la terrassa', menjador: 'el menjador', 'habitació': "l'habitació",
};

const NUMEROS = {
  dos: 2, tres: 3, cuatro: 4, quatre: 4, cinco: 5, cinc: 5, seis: 6, sis: 6, siete: 7, set: 7, ocho: 8, vuit: 8, nueve: 9, nou: 9, diez: 10, deu: 10,
  once: 11, onze: 11, doce: 12, dotze: 12, trece: 13, tretze: 13, catorce: 14, catorze: 14, quince: 15, quinze: 15, dieciseis: 16, dieciocho: 18, veinte: 20, vint: 20,
  veinticinco: 25, treinta: 30, trenta: 30, cuarenta: 40, quaranta: 40, cincuenta: 50, cinquanta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90, cien: 100,
};
const coma = (n) => String(Math.round(n * 100) / 100).replace('.', ',');

/** Lee largo, ancho, alto y m2 en cualquier orden. crudo = una cifra suelta con unidad ("6 metros"). resto = quedan cifras sin leer. */
function leerMedidas(t, preguntado) {
  const N = "(\\d+(?:[.,']\\d+)?)";
  const U = '\\s*(cm|centimetros?|centimetres?|metros?|metres?|mts?|m)?(?![a-wyz0-9²])';
  const DIM = '(largo|larg[oa]ria|longitud|llarg|llargada|ancho|anchura|ample|amplada|fondo|fons|alto|altura|alt|alcada)\\b';
  const cual = (x) => (/^(alt|alc)/.test(x) ? 'alto' : /^(lar|lon|lla)/.test(x) ? 'largo' : 'ancho');
  let r = t.replace(/\b[a-z]+\b/g, (x) => (Object.hasOwn(NUMEROS, x) ? NUMEROS[x] : x))
    .replace(/(\d+)\s*(m|metros?|metres?)?\s+(?:y medio|y media|i mig|i mitja)\b/g, '$1,5 $2')
    .replace(/(\d)\s*m\s*(\d{2})\b(?!\s*(x|por|per|cm))/g, '$1,$2 m');
  const d = {};
  const valor = (n, u) => { const v = parseFloat(n.replace(/[,']/, '.')); return /^c/.test(u || '') || (!u && v >= 50) ? v / 100 : v; };
  const pon = (k, v) => { if (d[k]) d[k === 'largo' ? 'ancho' : 'largo'] ??= v; else d[k] = v; };

  r = r.replace(new RegExp(`${N}\\s*(?:m2|m²|mts?2|(?:metros?|metres?|m) (?:cuadrad|quadrat)[a-z]*)`, 'g'), (_, n) => { d.area = (d.area || 0) + parseFloat(n.replace(/[,']/, '.')); return ' # '; });
  const cifra = r.search(/\d/);
  const etiqueta = r.search(new RegExp(`\\b${DIM}`));
  if (etiqueta >= 0 && cifra >= 0) {
    if (etiqueta < cifra) r = r.replace(new RegExp(`\\b${DIM}(?:\\s*(?::|=|de|son|es|hace|fa|mide|tiene|te|unos|uns|como|aprox\\.?|mas o menos))*\\s*${N}${U}`, 'g'), (_, k, n, u) => { pon(cual(k), valor(n, u)); return ' # '; });
    else r = r.replace(new RegExp(`${N}${U}\\s*(?:mas o menos |aprox\\.? )?(?:de |d')?\\s*${DIM}`, 'g'), (_, n, u, k) => { pon(cual(k), valor(n, u)); return ' # '; });
  }
  const sep = preguntado ? '\\s*(?:x|\\*|por|per|y|i|,|\\s)\\s*(?:unos |uns )?' : '\\s*(?:x|\\*|por|per)\\s*';
  if (!d.largo && !d.ancho) {
    r = r.replace(new RegExp(`${N}${U}${sep}${N}${U}(?:\\s*(?:x|\\*|por|per)\\s*${N}${U})?`), (_, a, ua, b, ub, c, uc) => {
      d.largo = valor(a, ua || ub); d.ancho = valor(b, ub || ua); if (c) d.alto = valor(c, uc || ub); d.par = true; return ' # ';
    });
  }
  if (!d.largo && !d.ancho && !d.area) {
    r = r.replace(new RegExp(`${N}\\s*(cm|metros?|metres?|mts?|m)(?![a-z0-9²])`), (m) => { d.crudo = m.trim(); return ' # '; });
    if (!d.crudo && preguntado) r = r.replace(new RegExp(N), (n) => { d.suelto = parseFloat(n.replace(/[,']/, '.')); return ' # '; });
  }
  d.resto = /\d/.test(r);
  return d.largo || d.ancho || d.alto || d.area || d.crudo || d.suelto ? d : null;
}

function escribirMedidas(m, L) {
  const lados = m.par
    ? [m.largo, m.ancho].map(coma).join(' × ') + ' m'
    : ['largo', 'ancho'].filter((k) => m[k]).map((k) => `${coma(m[k])} m ${L.dim[k]}`).join(' × ');
  const sup = m.area ? `${coma(m.area)} m²` : m.largo && m.ancho ? `${coma(m.largo * m.ancho)} m²` : '';
  const base = lados ? lados + (sup ? ` (${sup})` : '') : sup || m.crudo || '';
  return [base, m.alto ? `${coma(m.alto)} m ${L.dim.alto}` : ''].filter(Boolean).join(', ');
}

/** Suma lo que acaba de decir a lo que ya habia. Devuelve true si ha cambiado algo. */
function apuntarMedidas(d, t, original, pre, L) {
  const lado = pre === 'ancho' || pre === 'largo' ? pre : null;
  const n = leerMedidas(t, pre === 'medidas' || Boolean(lado));
  if (!n) return false;
  const m = d.m || {};
  const antes = d.medidas;
  const unico = n.suelto || (n.crudo ? parseFloat(n.crudo.replace(',', '.')) / (/cm/.test(n.crudo) ? 100 : 1) : 0);
  if (lado && unico) m[lado] = unico;
  else if (n.par || n.area) Object.assign(m, { largo: n.largo, ancho: n.ancho, area: n.area, par: n.par, crudo: null }, n.alto ? { alto: n.alto } : {});
  else if (n.largo || n.ancho || n.alto) {
    // "3 metros" y, en otro mensaje, "y 5 de ancho": son los dos lados.
    if (m.crudo && !/cm/.test(m.crudo) && Boolean(n.largo) !== Boolean(n.ancho)) m[n.largo ? 'ancho' : 'largo'] = parseFloat(m.crudo.replace(',', '.'));
    for (const k of ['largo', 'ancho', 'alto']) if (n[k]) m[k] = n[k];
    m.par = false; m.crudo = null; m.area = null;
  } else if (n.crudo) { if (d.medidas) return false; m.crudo = n.crudo; } else if (n.suelto) m.area = n.suelto;
  d.m = m;
  // Si ha dado mas cifras de las que se entienden, se guarda la frase entera: no se pierde nada.
  d.medidas = n.resto && pre === 'medidas' ? original.replace(/\s+/g, ' ').slice(0, 160) : escribirMedidas(m, L);
  if (n.resto) d.ladoNo = true;
  return d.medidas !== antes;
}

function buscarNombre(original) {
  const m = original.match(/\b(?:me llamo|em dic|mi nombre es|soy|soc)\s+(?:el |la |en )?([A-ZÀ-Ú][a-zà-ÿ]+|[a-zà-ÿ]{3,})/i);
  if (!m) return null;
  if (/^(de|del|un|una|el|la|cliente|vecino|vecina|propietario|propietaria|nuevo|yo|muy|clienta|autonomo)$/i.test(llano(m[1]))) return null;
  return mayus(m[1].toLowerCase());
}

/** Respuesta a "¿Cómo te llamas?": "Marta", "Marta López", "soy la Marta", "Marta, de Calella". */
function nombreContestado(original) {
  const limpio = original.replace(/\s+/g, ' ').trim()
    .replace(/^(?:(?:hola|si|sí|vale|ok|claro|pues|bueno|buenas)[,.!]*\s+)*/i, '')
    .replace(/^(?:me llamo|mi nombre es|yo soy|soy|em dic|soc|jo soc|es|és)\s+/i, '').replace(/^(?:el|la|en)\s+/i, '');
  const palabras = limpio.split(/[,.!\n]| (?:y|i|de|del|quiero|vull|para|per) /i)[0].trim().split(' ');
  if (palabras.length > 3 || !palabras.every((p) => /^[a-zà-ÿ'·-]{2,}$/i.test(p))) return null;
  if (/^(no|si|hola|vale|ok|claro|bano|cocina|casa|reforma|para|luego|prefiero|gracias|que|cuanto|cuando|de|en)$/.test(llano(palabras[0]))) return null;
  return palabras.map((p) => mayus(p.toLowerCase())).join(' ');
}

const nueva = (lang) => ({ lang, d: { fotos: 0 }, preguntado: null, saludado: false, fin: false, intentos: {} });
const sesiones = new Map();

function siguiente(s) {
  const d = s.d;
  if (!d.obra) return 'obra';
  if (!d.nombre && !d.nombreNo) return 'nombre';
  if (!d.pueblo) return 'pueblo';
  if (!d.medidas) return 'medidas';
  if (d.m && !d.m.area && !d.ladoNo && Boolean(d.m.largo) !== Boolean(d.m.ancho)) return d.m.largo ? 'ancho' : 'largo';
  if (!d.referencia) return 'referencia';
  return null;
}

function ficha(s) {
  const t = T[s.lang];
  const d = s.d;
  const v = [d.nombre || t.sin, mayus(d.obra), d.pueblo, d.medidas, d.detalle, d.referencia, d.fotos ? String(d.fotos) : null, t.paso];
  return `📋 *${t.ficha}*\n\n${t.campos.map((c, i) => (v[i] ? `*${c}:* ${v[i]}` : null)).filter(Boolean).join('\n')}`;
}

/** Recibe los mensajes seguidos de una persona y devuelve los textos de respuesta. */
function responder(clave, mensajes, empresa) {
  const textos = mensajes.filter((m) => m.tipo === 'text').map((m) => m.texto.trim()).filter(Boolean);
  const original = textos.join('\n');
  const t = llano(original).replace(/\s+/g, ' ').trim();
  const nFotos = mensajes.filter((m) => m.tipo === 'image').length;
  const audio = mensajes.some((m) => m.tipo === 'audio');

  if (/^(reiniciar|reset|empezar de nuevo)$/.test(t)) {
    const lang = sesiones.get(clave)?.lang || 'es';
    sesiones.delete(clave);
    return [T[lang].reinicio];
  }
  if (!sesiones.has(clave)) sesiones.set(clave, nueva('es'));
  const s = sesiones.get(clave);
  s.lang = t ? detectarIdioma(t, s.lang) : s.lang;
  const L = T[s.lang];
  const d = s.d;
  const pre = s.preguntado;
  const apuntado = [];
  const partes = [];

  // Datos
  d.nombre = d.nombre || buscarNombre(original);
  if (pre === 'nombre' && t) {
    if (!/\?/.test(original)) d.nombre = nombreContestado(original) || d.nombre;
    if (d.nombre) partes.push(L.encantadoDe(d.nombre));
    else if (/^(no|prefiero no)\b/.test(t) || s.intentos.nombre >= 2) { d.nombreNo = true; partes.push(L.nopasa); }
  }
  if (!d.obra && t) {
    const sinCiudad = t.replace(/\b(en|a|de) terrassa\b/g, '');
    const hall = OBRAS.filter(([re]) => re.test(sinCiudad));
    const halladas = (hall[0] === OBRAS[0] ? [hall[0]] : hall).map((o) => (s.lang === 'ca' ? o[2] : o[1]));
    if (halladas.length) { d.obra = halladas.slice(0, 3).join(s.lang === 'ca' ? ' i ' : ' y '); apuntado.push(d.obra); }
  }
  if (d.pueblo && pre !== 'pueblo' && /\b(no|perdona?|perdon|en realidad|mejor dicho|equivocado|equivocat)\b/.test(t)) {
    const otro = PUEBLOS.find((p) => p !== d.pueblo && new RegExp(`\\b${llano(p)}\\b`).test(t));
    if (otro) { d.pueblo = otro; apuntado.push(otro); }
  }
  if (!d.pueblo && t) { d.pueblo = buscarPueblo(t, pre === 'pueblo', original); if (d.pueblo) apuntado.push(d.pueblo); }
  if (t && !s.fin && pre !== 'referencia' && apuntarMedidas(d, t, original, pre, L)) apuntado.push(d.medidas);
  else if (t && !s.fin && pre === 'referencia' && /\d\s*(m|metros?|metres?)?\s*(de|d')?\s*(largo|ancho|alto|llarg|ample|alt)\b/.test(t) && apuntarMedidas(d, t, original, null, L)) apuntado.push(d.medidas);
  if (nFotos) { d.fotos += nFotos; partes.push(L.fotoOk(nFotos)); }

  // Dudas
  const dudas = [];
  if (/\b(precio|preu|cuanto (cuesta|vale|sale|costaria|seria|me)|quant (costa|val|em)|presupuesto aproximado|orientativo|caro)\b/.test(t)) dudas.push(L.precio);
  if (/\b(cuando (podeis|podriais|venis|puede|vendriais|vendra)|quan (podeu|veniu)|visita|cita|venir a ver|que dia)\b/.test(t)) dudas.push(s.fin ? L.visitaFin : L.visita);
  if (/\b(cuanto (tarda\w*|dura\w*|tiempo)|quant (trigueu|dura|temps)|plazos?|cuando empez\w+)\b/.test(t)) dudas.push(L.plazo);
  if (/\b(hablar con|parlar amb|una persona|que me llame|llamadme|truqueu)\b/.test(t)) dudas.push(L.persona(empresa));
  if (/\b(eres (un |una )?(robot|bot|maquina|ia|persona)|ets (un |una )?(robot|bot|maquina|ia|persona))\b/.test(t)) dudas.push(L.robot(empresa));
  if (audio) dudas.push(L.audio);
  if (!dudas.length && /\?/.test(original) && !apuntado.length && s.saludado) dudas.push(L.otro);

  // Respuestas a la ultima pregunta
  const resto = original.split(/(?<=[.?!\n,])/).filter((f) => !/\?|¿/.test(f)).join(' ').replace(/\s+/g, ' ').trim();
  if (dudas.length && pre === 'referencia' && !d.referencia && resto.length > 8) d.referencia = resto.slice(0, 200);
  if (!d.detalle && pre !== 'referencia' && /\b(cambiar|canviar|quitar|treure|poner|posar|tirar|renovar|ampliar)\b/.test(t) && t.split(' ').length >= 5) d.detalle = resto.slice(0, 200) || null;
  const afirma = /^(si|claro|vale|ok|tengo|tinc|por supuesto|es clar)\b/.test(t) && t.split(' ').length <= 4;
  let otraPregunta = null;
  if (pre === 'referencia' && nFotos && !d.referencia) d.referencia = textos.length ? original.replace(/\s+/g, ' ').slice(0, 200) : L.refFoto;
  const negativa = /\b(no|ni idea|luego|despues|mas tarde|ahora no|despres|mes tard|manana|dema)\b/.test(t);
  let entendido = partes.length > 0 || apuntado.length > 0 || dudas.length > 0 || nFotos > 0 || !s.saludado || /\b(reforma|obra|hola|buenas|bon dia|vale|ok|si)/.test(t);
  if (t && !dudas.length) {
    const corta = t.split(' ').length <= 8 && !/\b(pero|algo|estilo|estil|como|com)\b/.test(t);
    if (pre === 'medidas' && !d.medidas && negativa) { d.medidas = L.nose; partes.push(L.nopasa); entendido = true; }
    else if (pre === 'medidas' && !d.medidas && afirma) { otraPregunta = L.medidasSi; entendido = true; }
    else if ((pre === 'ancho' || pre === 'largo') && !d.m[pre]) { d.ladoNo = true; partes.push(L.nopasa); entendido = true; }
    else if (pre === 'referencia' && !d.referencia && !nFotos && !apuntado.length) {
      entendido = true;
      if (corta && /\b(ahora|ara)\b/.test(t) && !/\bno\b/.test(t)) otraPregunta = L.referenciaSi;
      else if (corta && /\b(luego|despues|mas tarde|manana|despres|mes tard|dema)\b/.test(t)) { d.referencia = L.refLuego; partes.push(L.nopasa); }
      else if (corta && /^(pues |de momento |la verdad es que )?(no|ninguna|ningun|nada|cap|ni idea|todavia no|aun no|encara no)\b/.test(t)) { d.referencia = L.refNo; partes.push(L.nopasa); }
      else if (afirma) otraPregunta = L.referenciaSi;
      else d.referencia = original.replace(/\s+/g, ' ').slice(0, 200);
    }
    else if (pre === 'obra' && !d.obra && s.intentos.obra >= 2) { d.obra = original.slice(0, 80); entendido = true; }
    else if (pre === 'pueblo' && !d.pueblo && s.intentos.pueblo >= 2) { d.pueblo = original.slice(0, 60); entendido = true; }
    else if (pre === 'medidas' && !d.medidas && s.intentos.medidas >= 2) { d.medidas = original.slice(0, 60); entendido = true; }
  }

  if (s.fin) {
    if (dudas.length) return [dudas.join('\n\n')];
    if (nFotos) return [`${partes.join(' ')} ${L.despues(empresa)}`];
    if (/\b(gracias|gracies|perfecto|perfecte|vale|ok|genial|adios|adeu)\b/.test(t)) return [L.gracias];
    return [L.despues(empresa)];
  }

  if (!s.saludado) {
    partes.unshift(L.hola(empresa, d.nombre));
    if (d.obra || /\breforma/.test(t)) partes.push(L.encantado);
    s.saludado = true;
  }
  if (apuntado.length) partes.push(L.apunto(apuntado.join(', ')));
  partes.push(...dudas);
  if (!entendido) partes.push(L.noentiendo);

  const q = siguiente(s);
  if (!q) {
    s.fin = true;
    s.preguntado = null;
    partes.push(L.fin(d.nombre, empresa));
    return [partes.join('\n\n'), ficha(s)];
  }
  s.preguntado = q;
  s.intentos[q] = (s.intentos[q] || 0) + 1;
  partes.push(otraPregunta || (q === 'referencia' ? L.referencia(CON_ARTICULO[d.obra]) : L[q]));
  return [partes.join('\n\n')];
}

// Junta los mensajes que llegan seguidos (varias fotos, frases partidas) y contesta una vez.
const colas = new Map();
const vistos = new Set();
function recibir(message, empresa, enviar) {
  if (message.id) {
    if (vistos.has(message.id)) return;
    vistos.add(message.id);
    if (vistos.size > 2000) vistos.delete(vistos.values().next().value);
  }
  const tipo = message.type === 'interactive' ? 'text' : message.type;
  const texto = message.text?.body || message[message.type]?.caption || '';
  const cola = colas.get(message.from) || { mensajes: [], timer: null };
  colas.set(message.from, cola);
  if (tipo === 'image' && texto) cola.mensajes.push({ tipo: 'text', texto });
  cola.mensajes.push({ tipo, texto });
  clearTimeout(cola.timer);
  cola.timer = setTimeout(async () => {
    colas.delete(message.from);
    try {
      for (const text of responder(message.from, cola.mensajes, empresa)) await enviar({ kind: 'text', text });
    } catch (err) {
      console.error('Error en la demo de reformas:', err.message);
    }
  }, ESPERA_MS);
}

module.exports = { responder, recibir };
