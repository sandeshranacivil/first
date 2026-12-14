/**
 * Contact form API — Node.js.
 *
 *   GET  /api/contact  -> { enabled: true|false }   (is email sending configured?)
 *   POST /api/contact  -> validates the message and emails it to CONTACT_TO
 *
 * On Vercel every file in /api becomes a serverless Node.js function automatically.
 * During `npm run dev` / `npm run preview` the same file is served by api.plugin.ts.
 * Settings come from environment variables — see .env.example.
 */
import nodemailer from 'nodemailer';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const LIMIT = 5;                 // messages per IP per hour (best effort — memory is per instance)
const hits = new Map();
const env = (key, fallback = '') => process.env[key] || fallback;
const isConfigured = () => Boolean(env('SMTP_USER') && env('SMTP_PASS') && env('CONTACT_TO'));

let transporter;
function mailer() {
  transporter ??= nodemailer.createTransport({
    host: env('SMTP_HOST', 'smtp.gmail.com'),
    port: Number(env('SMTP_PORT', '465')),
    secure: env('SMTP_SECURE', env('SMTP_PORT', '465') === '465' ? 'true' : 'false') === 'true',
    auth: { user: env('SMTP_USER'), pass: env('SMTP_PASS') },
  });
  return transporter;
}

function send(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(data));
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;          // Vercel parses JSON for us
  if (typeof req.body === 'string') return JSON.parse(req.body || '{}');
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 20_000) throw new Error('Body too large');
  }
  return raw ? JSON.parse(raw) : {};
}

const clean = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export default async function handler(req, res) {
  if (req.method === 'GET') return send(res, 200, { enabled: isConfigured() });
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return send(res, 405, { error: 'Method not allowed' });
  }
  if (!isConfigured()) return send(res, 503, { error: 'The contact form is not set up yet. Please send an email instead.' });

  let body;
  try { body = await readBody(req); } catch { return send(res, 400, { error: 'Invalid request.' }); }

  if (clean(body.website, 200)) return send(res, 200, { ok: true });     // honeypot: silently drop bots

  const name = clean(body.name, 100).replace(/["<>\r\n]/g, '');
  const email = clean(body.email, 200);
  const subject = clean(body.subject, 200).replace(/[\r\n]/g, ' ');
  const message = clean(body.message, 5000);

  const fields = {};
  if (name.length < 2) fields.name = 'Please enter your name.';
  if (!EMAIL_RE.test(email)) fields.email = 'Please enter a valid email address.';
  if (message.length < 10) fields.message = 'Message should be at least 10 characters.';
  if (Object.keys(fields).length) return send(res, 422, { error: 'Please check the form.', fields });

  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 3_600_000);
  if (recent.length >= LIMIT) return send(res, 429, { error: 'Too many messages — please try again later.' });

  try {
    await mailer().sendMail({
      from: env('SMTP_FROM') || `"${name} via portfolio" <${env('SMTP_USER')}>`,
      to: env('CONTACT_TO'),
      replyTo: `"${name}" <${email}>`,
      subject: `[Portfolio] ${subject || 'New message'} — ${name}`,
      text: `${message}\n\n— ${name} <${email}>`,
    });
    recent.push(now);
    hits.set(ip, recent);
    return send(res, 200, { ok: true });
  } catch (err) {
    console.error('[contact] sending failed:', err.message);
    return send(res, 502, { error: "Your message couldn't be sent right now. Please email me directly." });
  }
}
