import {offerFor} from './assets/offers.mjs';

const recipient = 'bicicleteriah@gmail.com';
const reply = (ok, status) => Response.json({ok}, {status, headers: {'Cache-Control': 'no-store'}});

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/api/contratacion') return env.ASSETS.fetch(request);
    if (request.method !== 'POST') return reply(false, 405);
    if (request.headers.get('Origin') !== url.origin) return reply(false, 403);
    if (request.headers.get('Content-Type')?.split(';')[0] !== 'application/json') return reply(false, 415);
    if (!env.CONTACT_EMAIL || !env.CHECKOUT_LIMIT) return reply(false, 503);

    const {success} = await env.CHECKOUT_LIMIT.limit({key: request.headers.get('CF-Connecting-IP') || 'unknown'});
    if (!success) return reply(false, 429);

    let data;
    try {
      const reader = request.body.getReader();
      const decoder = new TextDecoder();
      let size = 0;
      let body = '';
      for (;;) {
        const {done, value} = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > 2048) {
          await reader.cancel();
          return reply(false, 413);
        }
        body += decoder.decode(value, {stream: true});
      }
      data = JSON.parse(body + decoder.decode());
    } catch {
      return reply(false, 400);
    }

    const {firstName, lastName, phone, branches, plan, option} = data ?? {};
    const validName = value => typeof value === 'string' && value.trim().length > 0 &&
      value.length <= 80 && !/[\x00-\x1f\x7f]/.test(value);
    const offer = typeof plan === 'string' && typeof option === 'string' && offerFor(plan, option);
    if (!offer || !Number.isSafeInteger(branches) || branches < 1 ||
        !validName(firstName) || !validName(lastName) || typeof phone !== 'string' ||
        phone.length > 32 || !/^\+?[0-9 ()-]+$/.test(phone) ||
        !/^\d{8,15}$/.test(phone.replace(/\D/g, ''))) return reply(false, 400);

    const selection = plan + (offer.ai ? ' + WhatsApp AI' : '') + (offer.annual ? ' anual' : ' mensual');
    try {
      await env.CONTACT_EMAIL.send({
        to: recipient,
        from: 'contrataciones@alta.hito.tech',
        subject: 'Solicitud de contratación HITO ' + selection,
        text: [
          'Nombre: ' + firstName.trim(),
          'Apellido: ' + lastName.trim(),
          'Teléfono: ' + phone.trim(),
          'Cantidad de sucursales: ' + branches,
          'Plan: ' + selection,
          'Importe por una sucursal: ARS ' + offer.amount,
          ...(branches > 1 ? ['Enviar un enlace aparte para las demás sucursales.'] : []),
          ...(branches > 2 ? ['Aplicar 30% de descuento desde la tercera sucursal.'] : []),
          '',
          'El cliente eligió continuar a Mercado Pago. La solicitud no confirma el pago.'
        ].join('\n')
      });
      return reply(true, 200);
    } catch {
      return reply(false, 503);
    }
  }
};
