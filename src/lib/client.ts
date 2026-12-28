import * as data from '@client/client';
import type { Settings, Texts } from '../types';
import { ui, type Lang, type Ui } from './ui.ts';

export const settings: Settings = data.settings;
export const langs = settings.languages as Lang[];
export const pathOf = (lang: Lang) => (lang === langs[0] ? '/' : `/${lang}/`);

export function textsOf(lang: Lang): Texts & { ui: Ui } {
  const texts = (data as unknown as Partial<Record<Lang, Texts>>)[lang];
  if (!texts) throw new Error(`В client.ts нет блока текстов ${lang}`);
  return { ...texts, ui: { ...ui[lang], ...texts.ui } };
}

const digits = (s: string) => s.replace(/\D/g, '').replace(/^8(?=\d{10}$)/, '7');
export const tel = `tel:+${digits(settings.phone)}`;
export const waNumber = digits(settings.whatsapp || settings.phone);
export const waLink = (text: string) => `https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`;

/** Неразрывные пробелы в числах и единицах, чтобы цена не рвалась между строками. */
export const nb = (s: string) => s.replace(/(\d) (?=\d{3})/g, '$1\u00a0').replace(/(\d) (?=[₸%а-яёәіңғүұқөһ])/gi, '$1\u00a0').replace(/\b(от|до) (?=\d)/g, '$1\u00a0').replace(/(^|\s)([а-яёәіңғүұқөһ]{1,2}) /gi, '$1$2\u00a0');

const [lat, lon] = (settings.map?.coords ?? '').split(',').map((v) => Number(v.trim()));
export const mapEmbed = settings.map
  ? `https://yandex.ru/map-widget/v1/?ll=${lon}%2C${lat}&z=${settings.map.zoom ?? 16}${settings.map.pin ? `&pt=${lon}%2C${lat}%2Cpm2rdm` : ''}`
  : '';
/** Карточка в 2ГИС, а если её нет, но есть метка офиса, то маршрут до неё. */
export const mapLink = settings.mapUrl || (settings.map?.pin ? `https://2gis.kz/directions/points/%7C${lon}%2C${lat}` : '');
