// Приём заявки: Vercel Function без зависимостей. Шлёт в Telegram и/или на почту.
// Ключи только в переменных окружения, список в .env.example.
const hits = new Map(); // ip → время последних заявок (живёт, пока функция не перезапустится)
const LIMIT = 5, WINDOW = 10 * 60 * 1000;
const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u0009\u000b-\u001f]/g, ' ').trim().slice(0, max);
// 8 701…, 701… и +7 701… приводим к одному виду, чтобы по номеру из заявки можно было сразу позвонить.
const phone = (v) => {
  const d = clean(v, 30).replace(/\D/g, '');
  if (/^7\d{9}$/.test(d)) return '+7' + d;
  if (/^[78]\d{10}$/.test(d)) return '+7' + d.slice(1);
  return clean(v, 30);
};

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  try { if (new URL(req.headers.origin).host !== req.headers.host) throw 0; } catch { return res.status(403).json({ error: 'origin' }); }

  const b = req.body && typeof req.body === 'object' ? req.body : {};
  // Ловушка для ботов: отвечаем «ок», но ничего не шлём.
  if (b.website || Number(b.took) < 1500) return res.status(200).json({ ok: true });

  const lead = { name: clean(b.name, 80), phone: phone(b.phone), service: clean(b.service, 120), message: clean(b.message, 1000), page: clean(b.page, 200) };
  if (!lead.name || lead.phone.replace(/\D/g, '').length < 10) return res.status(422).json({ error: 'fields' });

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'local';
  const recent = (hits.get(ip) || []).filter((t) => Date.now() - t < WINDOW);
  if (recent.length >= LIMIT) return res.status(429).json({ error: 'limit' });
  hits.set(ip, [...recent, Date.now()]);

  const text = ['Новая заявка с сайта', `Имя: ${lead.name}`, `Телефон: ${lead.phone}`, lead.service && `Услуга: ${lead.service}`, lead.message && `Комментарий: ${lead.message}`, lead.page && `Страница: ${lead.page}`].filter(Boolean).join('\n');

  const env = process.env;
  const jobs = [];
  const post = async (name, url, headers, body) => {
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body), signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error(`${name}: ${r.status} ${(await r.text()).slice(0, 200)}`);
  };
  if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID)
    for (const id of env.TELEGRAM_CHAT_ID.split(',').map((s) => s.trim()).filter(Boolean))
      jobs.push(post('telegram', `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {}, { chat_id: id, text, link_preview_options: { is_disabled: true } }));
  if (env.RESEND_API_KEY && env.LEAD_EMAIL_FROM && env.LEAD_EMAIL_TO)
    jobs.push(post('email', 'https://api.resend.com/emails', { Authorization: `Bearer ${env.RESEND_API_KEY}` }, { from: env.LEAD_EMAIL_FROM, to: env.LEAD_EMAIL_TO.split(',').map((s) => s.trim()), subject: `Заявка: ${lead.name}`, text }));
  if (!jobs.length) { console.error('Заявка не отправлена: не заданы переменные Telegram или почты'); return res.status(503).json({ error: 'config' }); }

  const results = await Promise.allSettled(jobs);
  results.forEach((r) => r.status === 'rejected' && console.error('Сбой отправки', r.reason?.message));
  // Если дошло хотя бы в одно место, заявка принята.
  return results.some((r) => r.status === 'fulfilled') ? res.status(200).json({ ok: true }) : res.status(502).json({ error: 'send' });
}
