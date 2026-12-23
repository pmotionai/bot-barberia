const axios = require('axios');
const config = require('./config');

const client = axios.create({
  baseURL: 'https://graph.facebook.com/v20.0',
  headers: {
    Authorization: `Bearer ${config.whatsapp.accessToken}`,
    'Content-Type': 'application/json',
  },
});

async function sendPayload(phoneNumberId, payload) {
  try {
    await client.post(`/${phoneNumberId}/messages`, payload);
  } catch (err) {
    const details = err.response?.data || err.message;
    console.error('Error enviando mensaje de WhatsApp:', JSON.stringify(details));
    throw err;
  }
}

async function sendTextMessage(phoneNumberId, to, body) {
  return sendPayload(phoneNumberId, {
    messaging_product: 'whatsapp',
    to,
    type: 'text',
    text: { body },
  });
}

/**
 * Envia un mensaje de lista desplegable ("interactive" / "list").
 * spec: { body, buttonText, sections: [{ title, rows: [{id, title, description?}] }] }
 */
async function sendListMessage(phoneNumberId, to, spec) {
  return sendPayload(phoneNumberId, {
    messaging_product: 'whatsapp',
    to,
    type: 'interactive',
    interactive: {
      type: 'list',
      body: { text: spec.body },
      action: {
        button: spec.buttonText,
        sections: spec.sections,
      },
    },
  });
}

/**
 * Envia un mensaje con botones de respuesta rapida ("interactive" /
 * "button"). WhatsApp permite un maximo de 3 botones por mensaje.
 * spec: { body, buttons: [{id, title}] }
 */
async function sendButtonMessage(phoneNumberId, to, spec) {
  return sendPayload(phoneNumberId, {
    messaging_product: 'whatsapp',
    to,
    type: 'interactive',
    interactive: {
      type: 'button',
      body: { text: spec.body },
      action: {
        buttons: spec.buttons.slice(0, 3).map((b) => ({
          type: 'reply',
          reply: { id: b.id, title: b.title },
        })),
      },
    },
  });
}

/** Envia el mensaje descrito por `spec` (kind: 'text' | 'list' | 'buttons'). */
async function sendMessage(phoneNumberId, to, spec) {
  if (spec.kind === 'list') return sendListMessage(phoneNumberId, to, spec);
  if (spec.kind === 'buttons') return sendButtonMessage(phoneNumberId, to, spec);
  return sendTextMessage(phoneNumberId, to, spec.text);
}

/** Al arrancar, deja en el log si Meta sigue aceptando el acceso y que numero es. */
async function comprobarNumeros(ids) {
  for (const id of ids) {
    try {
      const { data } = await client.get(`/${id}`, {
        params: { fields: 'display_phone_number,verified_name,quality_rating,status,platform_type,code_verification_status' },
      });
      console.log(`WhatsApp OK: ${data.display_phone_number} (${data.verified_name}), calidad ${data.quality_rating}, estado ${data.status}, plataforma ${data.platform_type}, codigo ${data.code_verification_status}`);
    } catch (err) {
      const e = err.response?.data?.error;
      console.error(`WhatsApp SIN ACCESO (${id}): ${e ? `${e.code} ${e.message}` : err.message}`);
    }
  }
}

/**
 * Diagnostico y primer mensaje: DEMO_ABRIR_CHAT="idCuenta:telefono" deja en el log las apps
 * suscritas y las plantillas, y manda hello_world a ese telefono para abrirle el chat.
 * Se envia en cada arranque: quitar la variable despues de usarla.
 */
async function abrirChat(phoneNumberId, valor) {
  const [cuenta, telefono] = valor.split(':');
  const motivo = (err) => JSON.stringify(err.response?.data?.error || err.message);
  // Un numero recien pedido hay que activarlo (PIN de 6 cifras en WHATSAPP_PIN) y suscribir la app a su cuenta.
  if (process.env.WHATSAPP_PIN) {
    try {
      await client.post(`/${phoneNumberId}/register`, { messaging_product: 'whatsapp', pin: process.env.WHATSAPP_PIN });
      console.log('WhatsApp numero activado');
    } catch (err) { console.error('WhatsApp activar numero, error:', motivo(err)); }
  }
  try {
    await client.post(`/${cuenta}/subscribed_apps`);
    console.log('WhatsApp app suscrita a la cuenta');
  } catch (err) { console.error('WhatsApp suscribir app, error:', motivo(err)); }
  try {
    const { data } = await client.get(`/${cuenta}/subscribed_apps`);
    console.log('WhatsApp apps suscritas:', (data.data || []).map((a) => a.whatsapp_business_api_data?.name).join(', ') || 'ninguna');
  } catch (err) { console.error('WhatsApp apps suscritas, error:', motivo(err)); }
  try {
    const { data } = await client.get(`/${cuenta}/message_templates`, { params: { fields: 'name,language,status' } });
    console.log('WhatsApp plantillas:', (data.data || []).map((t) => `${t.name}/${t.language}/${t.status}`).join(', ') || 'ninguna');
  } catch (err) { console.error('WhatsApp plantillas, error:', motivo(err)); }
  if (!telefono) return;
  try {
    await client.post(`/${phoneNumberId}/messages`, {
      messaging_product: 'whatsapp', to: telefono, type: 'template',
      template: { name: 'hello_world', language: { code: 'en_US' } },
    });
    console.log('WhatsApp primer mensaje aceptado por Meta');
  } catch (err) { console.error('WhatsApp primer mensaje, error:', motivo(err)); }
}

module.exports = { abrirChat, comprobarNumeros, sendTextMessage, sendListMessage, sendButtonMessage, sendMessage };
