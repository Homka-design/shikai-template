// Проверка данных клиента перед сборкой. Ошибки останавливают сборку, предупреждения нет.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';

const dir = path.resolve(process.env.CLIENT_DIR || 'client');
const errors = [], warnings = [];
const err = (m) => errors.push(m), warn = (m) => warnings.push(m);
const load = async (f) => {
  try { return await import(pathToFileURL(path.join(dir, f)).href); }
  catch (e) { console.error(`\n✗ Не читается файл ${f}: ${e.message}\n  Чаще всего потеряна запятая или кавычка.\n`); process.exit(1); }
};

const data = await load('client.ts');
const s = data.settings;
const files = fs.existsSync(path.join(dir, 'photos')) ? fs.readdirSync(path.join(dir, 'photos')).filter((f) => !f.startsWith('.')) : [];
const used = new Set();

for (const f of files.filter((f) => /\.(heic|heif)$/i.test(f))) err(`Фото ${f} в формате iPhone (HEIC). Сохраните его как JPG.`);
const checkPhoto = async (name, where, minWidth) => {
  if (!name || used.has(name)) return;
  used.add(name);
  if (!files.includes(name)) {
    const near = files.find((f) => f.toLowerCase() === name.toLowerCase());
    return err(`${where}: нет файла photos/${name}.${near ? ` Есть ${near}, проверьте большие и маленькие буквы.` : ''}`);
  }
  if (/\.svg$/i.test(name)) { if (minWidth) err(`${where}: ${name} это SVG, для фото нужен JPG, PNG или WEBP.`); return; }
  if (!/\.(jpe?g|png|webp|avif)$/i.test(name)) return err(`${where}: формат ${name} не подходит, нужен JPG, PNG или WEBP.`);
  try {
    const { width } = await sharp(path.join(dir, 'photos', name)).metadata();
    if (width < minWidth) warn(`${where}: ${name} шириной ${width} px, может выглядеть мутно. Лучше от ${minWidth} px.`);
  } catch { err(`${where}: файл ${name} повреждён или это не картинка.`); }
};

const digits = (v) => String(v || '').replace(/\D/g, '');
if (!s.brand?.trim()) err('client.ts: не заполнено название (brand).');
if (!/^[78]\d{10}$/.test(digits(s.phone))) err(`client.ts: телефон «${s.phone}» должен быть вида +7 700 000 00 00.`);
if (s.whatsapp && !/^[78]\d{10}$/.test(digits(s.whatsapp))) err(`client.ts: WhatsApp «${s.whatsapp}» должен быть вида +7 700 000 00 00.`);
for (const [k, v] of Object.entries(s.colors)) if (!/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v)) err(`client.ts: цвет ${k} «${v}» должен быть вида #b4532a.`);
if (!errors.length) {
  const { contrast } = await import('../src/lib/theme.ts');
  if (contrast(s.colors.background, s.colors.text) < 7) err('client.ts: текст плохо читается на фоне. Сделайте text темнее или background светлее.');
}
for (const l of s.links || []) if (!/^https?:\/\//.test(l.url)) err(`client.ts: ссылка ${l.name} должна начинаться с https://`);
if (s.mapUrl && !/^https?:\/\//.test(s.mapUrl)) err('client.ts: mapUrl должна начинаться с https://');
if (s.map) {
  const [lat, lon] = String(s.map.coords).split(',').map(Number);
  if (!(lat > 40 && lat < 56 && lon > 46 && lon < 88)) err(`client.ts: координаты карты «${s.map.coords}» не в Казахстане. Сначала широта, потом долгота: '43.2380, 76.9450'.`);
}
if (s.domain && /^https?:|\/|\s/.test(s.domain)) err('client.ts: domain пишется без https и слешей, например company.kz');
if (!['server', 'whatsapp'].includes(s.form)) err("client.ts: form бывает 'server' или 'whatsapp'.");
if (!s.languages?.length) err('client.ts: укажите хотя бы один язык.');
if (s.yandexMetrikaId && !/^\d+$/.test(s.yandexMetrikaId)) err('client.ts: в номере Метрики только цифры.');
await checkPhoto(s.logo, 'Логотип', 0);
await checkPhoto(s.heroPhoto, 'Первый экран', 1200);
await checkPhoto(s.secondPhoto, 'Второе фото', 500);

let first;
for (const lang of s.languages || []) {
  const f = `client.ts, ${lang}`;
  const t = data[lang];
  if (!t) { err(`client.ts: язык ${lang} включён, но блока текстов ${lang} нет.`); continue; }
  for (const k of ['seoTitle', 'seoDescription', 'title', 'lead', 'address']) if (!t[k]?.trim()) err(`${f}: не заполнено поле ${k}.`);
  if (t.seoTitle?.length > 65) warn(`${f}: seoTitle ${t.seoTitle.length} знаков, поиск обрежет после 60.`);
  if (t.seoDescription?.length > 170) warn(`${f}: seoDescription ${t.seoDescription.length} знаков, поиск обрежет после 160.`);
  if (t.title?.length > 70) warn(`${f}: заголовок title длинный (${t.title.length} знаков), на телефоне займёт весь экран.`);
  if (!t.services?.length) err(`${f}: нужна хотя бы одна услуга.`);
  t.services?.forEach((x, i) => { if (!x.name || !x.price) err(`${f}: у услуги №${i + 1} нет названия или цены.`); });
  t.facts?.forEach((x, i) => { if (!x.big || !x.text) err(`${f}: факт №${i + 1} заполнен не полностью.`); });
  t.steps?.forEach((x, i) => { if (!x.title || !x.text) err(`${f}: шаг №${i + 1} заполнен не полностью.`); });
  t.reviews?.forEach((x, i) => { if (!x.name || !x.text) err(`${f}: у отзыва №${i + 1} нет имени или текста.`); else if (x.text.length > 320) warn(`${f}: отзыв №${i + 1} длиннее 320 знаков, лучше взять из него главное.`); });
  t.faq?.forEach((x, i) => { if (!x.q || !x.a) err(`${f}: вопрос №${i + 1} заполнен не полностью.`); });
  for (const [i, x] of (t.works || []).entries()) {
    if (!x.title || !x.photo) err(`${f}: у работы №${i + 1} нет подписи или фото.`);
    await checkPhoto(x.photo, `${f}, работа №${i + 1}`, 800);
  }
  if (!t.works?.length) warn(`${f}: работ нет, блок «Примеры работ» скрыт.`);
  if (!t.reviews?.length) warn(`${f}: отзывов нет, блок «Отзывы» скрыт.`);
  if (!t.faq?.length) warn(`${f}: вопросов нет, блок «Вопросы» скрыт.`);
  if (first) for (const k of ['facts', 'services', 'steps', 'works', 'reviews', 'faq']) if ((t[k]?.length || 0) !== (first[k]?.length || 0)) warn(`${f}: в ${k} ${t[k]?.length || 0} пунктов, а в первом языке ${first[k]?.length || 0}.`);
  first ??= t;
  if (!s.demo && JSON.stringify([s, t]).match(/Ровный шов|rovn|Белый день|700 000 00 0|705 125 39 99|000000000000/)) err(`${f}: остались данные из демо-примера (название, номер или ИИН).`);
}

const extra = files.filter((f) => !used.has(f) && !/\.hei[cf]$/i.test(f));
if (extra.length) warn(`Фото не используются на сайте: ${extra.join(', ')}.`);
if (s.demo) warn('Включён demo: на сайте плашка «Демо-сайт», из поиска он закрыт. Для клиента поставьте false.');
else if (!s.indexing) warn('indexing: false, сайт закрыт от Google и Яндекса. При запуске поставьте true.');
if (s.form === 'server' && process.env.VERCEL) {
  const e = process.env;
  if (!(e.TELEGRAM_BOT_TOKEN && e.TELEGRAM_CHAT_ID) && !(e.RESEND_API_KEY && e.LEAD_EMAIL_FROM && e.LEAD_EMAIL_TO)) warn('Не заданы переменные для заявок: форма предложит WhatsApp вместо отправки.');
}

console.log(`\nПроверка данных клиента: ${s.brand}`);
for (const m of warnings) console.log('  • ' + m);
for (const m of errors) console.log('  ✗ ' + m);
if (errors.length) { console.log(`\nОшибок: ${errors.length}. Исправьте их и запустите снова.\n`); process.exit(1); }
console.log('  ✓ Ошибок нет\n');
