// Показывает chat_id тех, кто написал боту. Клиент нажимает «Старт» у бота, потом запускаем:
// TELEGRAM_BOT_TOKEN=... node scripts/telegram-chat-id.mjs
const token = process.env.TELEGRAM_BOT_TOKEN;
if (!token) { console.error('Не задан TELEGRAM_BOT_TOKEN'); process.exit(1); }
const r = await (await fetch(`https://api.telegram.org/bot${token}/getUpdates`)).json();
if (!r.ok) { console.error('Telegram ответил:', r.description); process.exit(1); }
const chats = new Map(r.result.map((u) => u.message?.chat ?? u.my_chat_member?.chat).filter(Boolean).map((c) => [c.id, c]));
if (!chats.size) console.log('Пока никто не писал боту. Попросите клиента нажать «Старт» и запустите снова.');
for (const c of chats.values()) console.log(c.id, c.title || [c.first_name, c.last_name].filter(Boolean).join(' '), c.username ? '@' + c.username : '');
