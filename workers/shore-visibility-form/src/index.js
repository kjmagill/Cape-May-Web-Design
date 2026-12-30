import { validateSubmission } from './validate.js';

// Shore Visibility form Worker. Free tier only: Workers + Turnstile + D1 + Resend.
// Secrets (wrangler secret put): TURNSTILE_SECRET_KEY, RESEND_API_KEY.
// Vars: ALLOWED_ORIGINS (comma list), NOTIFY_EMAIL, FROM_EMAIL.
// Binding: DB (D1). Raw rows auto-delete 90 days after report_sent_at (cron).
const json = (status, body, origin) => new Response(JSON.stringify(body), {
  status, headers: { 'content-type': 'application/json', ...(origin ? { 'access-control-allow-origin': origin, vary: 'Origin' } : {}) },
});
const hash = async text => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))].map(b => b.toString(16).padStart(2, '0')).join('');

async function sendEmail(env, to, subject, text) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from: env.FROM_EMAIL, to: [to], subject, text }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}`);
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') ?? '';
    const allowed = (env.ALLOWED_ORIGINS ?? '').split(',').map(s => s.trim()).filter(Boolean);
    const corsOrigin = allowed.includes(origin) ? origin : '';
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsOrigin ? {
      'access-control-allow-origin': corsOrigin, 'access-control-allow-methods': 'POST', 'access-control-allow-headers': 'content-type', vary: 'Origin' } : {} });
    if (request.method !== 'POST' || !corsOrigin) return json(403, { ok: false, error: 'Not allowed.' }, corsOrigin);
    let body;
    try { body = await request.json(); } catch { return json(400, { ok: false, error: 'Please check the form and try again.' }, corsOrigin); }
    const { data, errors, ok } = validateSubmission(body);
    if (data.honeypot) return json(200, { ok: true }, corsOrigin); // silent drop for bots
    if (!ok) return json(422, { ok: false, errors }, corsOrigin);
    // Turnstile, verified server-side before anything is stored or sent.
    const verify = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ secret: env.TURNSTILE_SECRET_KEY, response: body.turnstileToken ?? '', remoteip: request.headers.get('CF-Connecting-IP') ?? '' }),
    }).then(r => r.json()).catch(() => ({ success: false }));
    if (!verify.success) return json(403, { ok: false, error: 'The spam check did not pass. Please try again.' }, corsOrigin);
    const ipHash = await hash(request.headers.get('CF-Connecting-IP') ?? 'unknown');
    const recent = await env.DB.prepare(
      "SELECT COUNT(*) AS n FROM submissions WHERE (email = ? OR ip_hash = ?) AND created_at > datetime('now', '-1 day')"
    ).bind(data.email, ipHash).first();
    if ((recent?.n ?? 0) >= 3) return json(429, { ok: false, error: 'We already have your request. Your report lands within 2 business days.' }, corsOrigin);
    const id = crypto.randomUUID();
    await env.DB.prepare(
      'INSERT INTO submissions (id, business, town, website, no_website, business_type, service_term, email, phone, ip_hash) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    ).bind(id, data.business, data.town, data.noWebsite ? '' : data.website, data.noWebsite ? 1 : 0,
      data.businessType, data.serviceTerm, data.email, data.phone, ipHash).run();
    try {
      await sendEmail(env, env.NOTIFY_EMAIL, `Shore Visibility request: ${data.business} (${data.town})`,
        [`Business: ${data.business}`, `Town: ${data.town}`, `Website: ${data.noWebsite ? 'No website' : data.website}`,
         `Type: ${data.businessType}`, `Service term: ${data.serviceTerm || 'not given'}`,
         `Email: ${data.email}`, `Phone: ${data.phone || 'not given (email only)'}`, `Record: ${id}`].join('\n'));
      await sendEmail(env, data.email, 'Got it: your Shore Visibility Score is on the way',
        `Thanks for asking, ${data.business}. A real person at Cape May Web Design will check your Google listing, reviews, and website, and email your report within 2 business days.\n\nWe may follow up at most twice within 30 days. No newsletter, no spam, no selling your info. Your form answers are deleted 90 days after your report goes out.\n\nQuestions or corrections: reply to this email or write to kj@capemaywebdesign.com.\n\nKJ Magill, Cape May Web Design, (609) 300-6464`);
      await env.DB.prepare("UPDATE submissions SET status = 'emailed' WHERE id = ?").bind(id).run();
    } catch {
      // Lead is safe in D1 even if email fails. Owner gets an honest retry path.
      await env.DB.prepare("UPDATE submissions SET status = 'email_failed' WHERE id = ?").bind(id).run();
      return json(502, { ok: false, error: 'Your request was saved, but our email hit a snag. Please also write to kj@capemaywebdesign.com so nothing is lost.' }, corsOrigin);
    }
    return json(200, { ok: true }, corsOrigin);
  },
  async scheduled(_event, env) {
    // Raw form answers delete 90 days after the report was sent.
    await env.DB.prepare("DELETE FROM submissions WHERE report_sent_at IS NOT NULL AND report_sent_at < datetime('now', '-90 days')").run();
    // Safety net: requests never marked sent do not sit forever.
    await env.DB.prepare("DELETE FROM submissions WHERE report_sent_at IS NULL AND created_at < datetime('now', '-180 days')").run();
  },
};
