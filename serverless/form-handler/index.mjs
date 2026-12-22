// AWS Lambda (Function URL or API Gateway) replacing the WordPress admin-ajax form
// endpoint used by Elementor Pro forms. Verifies reCAPTCHA v2, then emails the
// submission through Amazon SES. Responds in Elementor's shape: { success, data }.
//
// Environment (all required; the handler refuses submissions if one is missing):
//   RECAPTCHA_SECRET   reCAPTCHA v2 secret for site key 6LcNMTYaAAAAAAiA6YN5gxnouPABLOfw1JaxMvET
//   MAIL_TO            comma-separated recipients
//   MAIL_FROM          verified SES sender
//   ALLOWED_ORIGIN     e.g. https://www.desk365.io (comma-separated for several)
import { SESv2Client, SendEmailCommand } from '@aws-sdk/client-sesv2';

const ses = new SESv2Client({});
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGIN || 'https://www.desk365.io').split(',').map((o) => o.trim());
const ALLOWED_HOSTS = ALLOWED_ORIGINS.map((o) => new URL(o).hostname);
const MAX_BODY = 32 * 1024;
const MAX_FIELDS = 20;
const MAX_VALUE = 5000;
const FIELD_ID = /^[\w-]{1,64}$/;

const reply = (statusCode, body, origin) => ({
  statusCode,
  headers: {
    'access-control-allow-origin': ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0],
    'access-control-allow-methods': 'POST, OPTIONS',
    vary: 'Origin',
    'content-type': 'application/json',
  },
  body: JSON.stringify(body),
});
const fail = (statusCode, message, origin) => reply(statusCode, { success: false, data: { message } }, origin);

// Control characters (except tab/newline) are dropped; CR/LF are removed from one-line values
// such as the subject so they can't inject headers.
const clean = (v, max = MAX_VALUE) => String(v).replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, '').slice(0, max);
const oneLine = (v, max) => clean(v, max).replace(/[\r\n\t]+/g, ' ').trim();

function parseBody(body, contentType) {
  const boundary = contentType.match(/boundary=(?:"([^"]+)"|([^;]+))/i);
  if (!boundary) return Object.fromEntries(new URLSearchParams(body));
  const fields = {};
  for (const part of body.split(`--${boundary[1] || boundary[2]}`)) {
    // Text fields only; file parts (with a filename) are ignored.
    const m = part.match(/^\r\nContent-Disposition: form-data; name="([^"]+)"\r\n\r\n([\s\S]*)\r\n$/i);
    if (m) fields[m[1]] = m[2];
  }
  return fields;
}

export const handler = async (event) => {
  const headers = Object.fromEntries(Object.entries(event.headers || {}).map(([k, v]) => [k.toLowerCase(), v]));
  const origin = headers.origin || '';
  const method = event.requestContext?.http?.method || event.httpMethod;
  if (method === 'OPTIONS') return reply(204, {}, origin);
  if (method !== 'POST') return fail(405, 'Method not allowed.', origin);
  if (!ALLOWED_ORIGINS.includes(origin)) return fail(403, 'Forbidden.', origin);
  const { RECAPTCHA_SECRET, MAIL_TO, MAIL_FROM } = process.env;
  if (!RECAPTCHA_SECRET || !MAIL_TO || !MAIL_FROM) {
    console.error('form-handler: RECAPTCHA_SECRET, MAIL_TO and MAIL_FROM must be set');
    return fail(500, 'Your submission failed because of an error.', origin);
  }

  const raw = event.isBase64Encoded ? Buffer.from(event.body || '', 'base64').toString('utf8') : event.body || '';
  if (Buffer.byteLength(raw) > MAX_BODY) return fail(413, 'Your submission is too large.', origin);
  const fields = parseBody(raw, headers['content-type'] || '');

  const captcha = await fetch('https://www.google.com/recaptcha/api/siteverify', {
    method: 'POST',
    body: new URLSearchParams({ secret: RECAPTCHA_SECRET, response: fields['g-recaptcha-response'] || '' }),
  })
    .then((r) => r.json())
    .catch(() => ({ success: false }));
  if (!captcha.success || !ALLOWED_HOSTS.includes(captcha.hostname)) {
    return fail(400, 'Invalid form, reCAPTCHA validation failed.', origin);
  }

  const formFields = Object.entries(fields)
    .map(([k, v]) => [k.match(/^form_fields\[(.+)\]$/)?.[1], v])
    .filter(([id]) => id && FIELD_ID.test(id));
  if (!formFields.length || formFields.length > MAX_FIELDS) return fail(400, "There's something wrong. The form is invalid.", origin);

  const title = oneLine(fields.referer_title || 'Desk365', 120);
  const text = [...formFields.map(([id, v]) => `${id}: ${clean(v)}`), '', `Page: ${title} (${oneLine(fields.referrer || '', 500)})`].join('\n');
  try {
    await ses.send(
      new SendEmailCommand({
        FromEmailAddress: MAIL_FROM,
        Destination: { ToAddresses: MAIL_TO.split(',').map((a) => a.trim()) },
        Content: { Simple: { Subject: { Data: `New message from "${title}"` }, Body: { Text: { Data: text } } } },
      }),
    );
  } catch (err) {
    console.error('form-handler: SES send failed', err);
    return fail(500, 'Your submission failed because of an error.', origin);
  }
  return reply(200, { success: true, data: { message: 'Your submission was successful.' } }, origin);
};
