// Asistente de demostracion para empresas de reformas. Respuestas fijas (sin IA):
// saluda, contesta lo basico y recoge obra, pueblo, medidas, cambios y fotos.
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
    hola: (e, n) => `¡Hola${n ? `, ${n}` : ''}! Soy el asistente de ${e}. 👋`,
    encantado: 'Claro que sí, te ayudamos.',
    obra: '¿Qué quieres reformar: baño, cocina, la casa entera u otra cosa?',
    pueblo: '¿En qué pueblo es?',
    medidas: '¿Sabes las medidas, aunque sean aproximadas? Si no, no pasa nada.',
    detalle: (o) => `¿Qué te gustaría cambiar${o ? ` (${o})` : ''}?`,
    fotos: '¿Me mandas unas fotos de cómo está ahora? Si no las tienes a mano, dímelo y seguimos.',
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
    campos: ['Nombre', 'Obra', 'Pueblo', 'Medidas', 'Qué quiere', 'Fotos', 'Siguiente paso'],
    sin: 'no lo ha dicho', nose: 'no las sabe', paso: 'proponerle visita', nofotos: 'las enviará más adelante', otraObra: 'otra',
    reinicio: 'Conversación borrada. Escribe «hola» para empezar de nuevo.',
  },
  ca: {
    hola: (e, n) => `Hola${n ? `, ${n}` : ''}! Soc l'assistent de ${e}. 👋`,
    encantado: "I tant, t'ajudem.",
    obra: 'Què vols reformar: bany, cuina, tota la casa o una altra cosa?',
    pueblo: 'A quin poble és?',
    medidas: 'Saps les mides, encara que siguin aproximades? Si no, cap problema.',
    detalle: (o) => `Què t'agradaria canviar${o ? ` (${o})` : ''}?`,
    fotos: "M'envies unes fotos de com està ara? Si no les tens a mà, digue-m'ho i continuem.",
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
    campos: ['Nom', 'Obra', 'Poble', 'Mides', 'Què vol', 'Fotos', 'Següent pas'],
    sin: 'no ho ha dit', nose: 'no les sap', paso: 'proposar-li visita', nofotos: 'les enviarà més endavant', otraObra: 'una altra',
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

function buscarMedidas(t, preguntado) {
  const m = t.match(/\d+([.,]\d+)?\s*(m|metros?|metres?|cm)?\s*(x|por|per)\s*\d+([.,]\d+)?(\s*(m2|m|metros?|metres?|cm)\b)?/)
    || t.match(/\d+([.,]\d+)?\s*(m2|m²|metros?( cuadrados)?|metres?( quadrats)?|mts?|m)(?![a-z])/);
  if (m) return m[0].trim();
  if (preguntado) {
    const n = t.match(/^(?:unos?|uns|como|mas o menos|aprox\.?|sobre)?\s*(\d+([.,]\d+)?)\s*(?:o asi|aprox\.?|mas o menos)?$/);
    if (n) return `${n[1]} m²`;
  }
  return null;
}

function buscarNombre(original) {
  const m = original.match(/\b(?:me llamo|em dic|mi nombre es|soy|soc)\s+(?:el |la |en )?([A-ZÀ-Ú][a-zà-ÿ]+|[a-zà-ÿ]{3,})/i);
  if (!m) return null;
  if (/^(de|del|un|una|el|la|cliente|vecino|vecina|propietario|propietaria|nuevo|yo|muy|clienta|autonomo)$/i.test(llano(m[1]))) return null;
  return mayus(m[1].toLowerCase());
}

const nueva = (lang) => ({ lang, d: { fotos: 0 }, preguntado: null, saludado: false, fin: false, intentos: {} });
const sesiones = new Map();

function siguiente(s) {
  const d = s.d;
  if (!d.obra) return 'obra';
  if (!d.pueblo) return 'pueblo';
  if (!d.medidas) return 'medidas';
  if (!d.detalle) return 'detalle';
  if (!d.fotos && !d.sinFotos) return 'fotos';
  return null;
}

function ficha(s) {
  const t = T[s.lang];
  const d = s.d;
  const v = [d.nombre || t.sin, mayus(d.obra), d.pueblo, d.medidas, d.detalle, d.fotos ? String(d.fotos) : t.nofotos, t.paso];
  return `📋 *${t.ficha}*\n\n${t.campos.map((c, i) => `*${c}:* ${v[i]}`).join('\n')}`;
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
  if (!d.obra && t) {
    const sinCiudad = t.replace(/\b(en|a|de) terrassa\b/g, '');
    const hall = OBRAS.filter(([re]) => re.test(sinCiudad));
    const halladas = (hall[0] === OBRAS[0] ? [hall[0]] : hall).map((o) => (s.lang === 'ca' ? o[2] : o[1]));
    if (halladas.length) { d.obra = halladas.slice(0, 3).join(s.lang === 'ca' ? ' i ' : ' y '); apuntado.push(d.obra); }
  }
  if (!d.pueblo && t) { d.pueblo = buscarPueblo(t, pre === 'pueblo', original); if (d.pueblo) apuntado.push(d.pueblo); }
  if (!d.medidas && t) { d.medidas = buscarMedidas(t, pre === 'medidas'); if (d.medidas) apuntado.push(d.medidas); }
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
  if (dudas.length && pre === 'detalle' && !d.detalle && resto.length > 8) d.detalle = resto.slice(0, 200);
  if (!d.detalle && pre !== 'detalle' && /\b(cambiar|canviar|quitar|treure|poner|posar|tirar|renovar|ampliar)\b/.test(t) && t.split(' ').length >= 4) d.detalle = resto.slice(0, 200) || null;
  const negativa = /\b(no|ni idea|luego|despues|mas tarde|ahora no|despres|mes tard|manana|dema)\b/.test(t);
  let entendido = apuntado.length > 0 || dudas.length > 0 || nFotos > 0 || !s.saludado || /\b(reforma|obra|hola|buenas|bon dia|vale|ok|si)/.test(t);
  if (t && !dudas.length) {
    if (pre === 'medidas' && !d.medidas && negativa) { d.medidas = L.nose; entendido = true; }
    else if (pre === 'detalle' && !d.detalle) { d.detalle = original.replace(/\s+/g, ' ').slice(0, 200); entendido = true; }
    else if (pre === 'fotos' && !d.fotos) { d.sinFotos = true; entendido = true; }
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
  partes.push(q === 'detalle' ? L.detalle(d.obra) : L[q]);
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
