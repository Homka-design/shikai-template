// Стандартные надписи шаблона. Под клиента не меняются: своё слово задаётся в поле ui файла с текстами.
const ru = {
  langName: 'Рус', menu: 'Меню', close: 'Закрыть', prev: 'Предыдущее фото', next: 'Следующее фото',
  services: 'Услуги и цены', steps: 'Как работаем', works: 'Примеры работ', reviews: 'Отзывы', faq: 'Вопросы', contacts: 'Контакты',
  order: 'Оставить заявку', choose: 'Заказать', call: 'Позвонить', whatsapp: 'WhatsApp', allWorks: 'Показать все работы',
  phone: 'Телефон', address: 'Адрес', hours: 'Часы работы', map: 'Открыть в 2ГИС', mapTitle: 'Карта', source: 'Отзыв:',
  formTitle: 'Оставьте заявку', formLead: 'Перезвоним, ответим на вопросы и назовём цену.',
  name: 'Имя', phoneField: 'Телефон', service: 'Услуга', serviceEmpty: 'Пока не знаю', message: 'Комментарий',
  send: 'Отправить заявку', sendWa: 'Отправить в WhatsApp',
  sending: 'Отправляем…', sent: 'Заявка отправлена. Скоро перезвоним.', sentWa: 'Открыли WhatsApp с текстом заявки. Осталось нажать «Отправить».',
  needName: 'Напишите имя.', needPhone: 'Проверьте номер: нужно не меньше 10 цифр.',
  failed: 'Заявка не ушла. Отправьте её в WhatsApp, текст уже готов.',
  consent: 'Отправляя заявку, вы соглашаетесь на обработку имени и телефона, чтобы мы могли с вами связаться.',
  waHello: 'Здравствуйте! Пишу с сайта', demo: 'Демо-сайт. Компания, цены и отзывы выдуманы.',
};
export type Ui = typeof ru;
const kz: Ui = {
  langName: 'Қаз', menu: 'Мәзір', close: 'Жабу', prev: 'Алдыңғы фото', next: 'Келесі фото',
  services: 'Қызметтер мен бағалар', steps: 'Қалай жұмыс істейміз', works: 'Жұмыс үлгілері', reviews: 'Пікірлер', faq: 'Сұрақтар', contacts: 'Байланыс',
  order: 'Өтінім қалдыру', choose: 'Тапсырыс беру', call: 'Қоңырау шалу', whatsapp: 'WhatsApp', allWorks: 'Барлық жұмысты көрсету',
  phone: 'Телефон', address: 'Мекенжай', hours: 'Жұмыс уақыты', map: '2ГИС-те ашу', mapTitle: 'Карта', source: 'Пікір:',
  formTitle: 'Өтінім қалдырыңыз', formLead: 'Қайта қоңырау шалып, сұрақтарға жауап береміз және бағасын айтамыз.',
  name: 'Атыңыз', phoneField: 'Телефон', service: 'Қызмет', serviceEmpty: 'Әзірге білмеймін', message: 'Түсініктеме',
  send: 'Өтінімді жіберу', sendWa: 'WhatsApp арқылы жіберу',
  sending: 'Жіберіп жатырмыз…', sent: 'Өтінім жіберілді. Жақында қоңырау шаламыз.', sentWa: 'WhatsApp өтінім мәтінімен ашылды. «Жіберу» түймесін басыңыз.',
  needName: 'Атыңызды жазыңыз.', needPhone: 'Нөмірді тексеріңіз: кемінде 10 сан керек.',
  failed: 'Өтінім жіберілмеді. Оны WhatsApp арқылы жіберіңіз, мәтіні дайын.',
  consent: 'Өтінім жіберу арқылы сізбен байланысу үшін атыңыз бен телефоныңызды өңдеуге келісесіз.',
  waHello: 'Сәлеметсіз бе! Сайттан жазып тұрмын:', demo: 'Демо-сайт. Компания, бағалар мен пікірлер ойдан шығарылған.',
};
const en: Ui = {
  langName: 'Eng', menu: 'Menu', close: 'Close', prev: 'Previous photo', next: 'Next photo',
  services: 'Services and prices', steps: 'How we work', works: 'Our work', reviews: 'Reviews', faq: 'Questions', contacts: 'Contacts',
  order: 'Request a call', choose: 'Order', call: 'Call', whatsapp: 'WhatsApp', allWorks: 'Show all work',
  phone: 'Phone', address: 'Address', hours: 'Opening hours', map: 'Open in 2GIS', mapTitle: 'Map', source: 'Review from',
  formTitle: 'Request a call', formLead: 'We will call back, answer your questions and name the price.',
  name: 'Name', phoneField: 'Phone', service: 'Service', serviceEmpty: 'Not sure yet', message: 'Comment',
  send: 'Send request', sendWa: 'Send via WhatsApp',
  sending: 'Sending…', sent: 'Request sent. We will call you soon.', sentWa: 'WhatsApp is open with your request. Press Send there.',
  needName: 'Enter your name.', needPhone: 'Check the number: at least 10 digits are needed.',
  failed: 'The request was not sent. Send it via WhatsApp, the text is ready.',
  consent: 'By sending the request you agree that we use your name and phone number to contact you.',
  waHello: 'Hello! I am writing from the website of', demo: 'Demo site. The company, prices and reviews are fictional.',
};
export const ui = { ru, kz, en };
/** Код языка для браузера и поисковиков: адрес /kz/, а язык по стандарту kk. */
export const htmlLang = { ru: 'ru', kz: 'kk', en: 'en' };
export type Lang = keyof typeof ui;
