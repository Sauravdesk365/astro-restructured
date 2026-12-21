// AWS Lambda (Function URL or API Gateway) replacing the WordPress admin-ajax form
// endpoint used by Elementor Pro forms. Verifies reCAPTCHA v2, then emails the
// submission through Amazon SES. Responds in Elementor's shape: { success, data }.
//
// Environment:
//   RECAPTCHA_SECRET   reCAPTCHA v2 secret for site key 6LcNMTYaAAAAAAiA6YN5gxnouPABLOfw1JaxMvET
//   MAIL_TO            comma-separated recipients
//   MAIL_FROM          verified SES sender
//   ALLOWED_ORIGIN     e.g. https://www.desk365.io
import { SESv2Client, SendEmailCommand } from '@aws-sdk/client-sesv2';

const ses = new SESv2Client({});
const cors = {
  'access-control-allow-origin': process.env.ALLOWED_ORIGIN || 'https://www.desk365.io',
  'access-control-allow-methods': 'POST, OPTIONS',
  'content-type': 'application/json',
};
const reply = (statusCode, body) => ({ statusCode, headers: cors, body: JSON.stringify(body) });

function parseMultipart(body, contentType) {
  const boundary = contentType.match(/boundary=(.+)$/)?.[1];
  const fields = {};
  if (!boundary) return Object.fromEntries(new URLSearchParams(body));
  for (const part of body.split(`--${boundary}`)) {
    const m = part.match(/name="([^"]+)"\r\n\r\n([\s\S]*)\r\n$/);
    if (m) fields[m[1]] = m[2];
  }
  return fields;
}

export const handler = async (event) => {
  if (event.requestContext?.http?.method === 'OPTIONS') return reply(204, {});
  const raw = event.isBase64Encoded ? Buffer.from(event.body, 'base64').toString('utf8') : event.body || '';
  const fields = parseMultipart(raw, event.headers?.['content-type'] || '');

  const captcha = fields['g-recaptcha-response'];
  if (process.env.RECAPTCHA_SECRET) {
    const res = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      body: new URLSearchParams({ secret: process.env.RECAPTCHA_SECRET, response: captcha || '' }),
    }).then((r) => r.json());
    if (!res.success) return reply(400, { success: false, data: { message: 'Invalid form, reCAPTCHA validation failed.' } });
  }

  const formFields = Object.entries(fields).filter(([k]) => k.startsWith('form_fields['));
  const text = [
    ...formFields.map(([k, v]) => `${k.slice(12, -1)}: ${v}`),
    '',
    `Page: ${fields.referer_title || ''} (${fields.referrer || ''})`,
  ].join('\n');
  await ses.send(
    new SendEmailCommand({
      FromEmailAddress: process.env.MAIL_FROM,
      Destination: { ToAddresses: process.env.MAIL_TO.split(',') },
      Content: { Simple: { Subject: { Data: `New message from "${fields.referer_title || 'Desk365'}"` }, Body: { Text: { Data: text } } } },
    }),
  );
  return reply(200, { success: true, data: { message: 'Your submission was successful.' } });
};
