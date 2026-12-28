export interface Settings {
  brand: string;
  legal?: string;
  logo?: string;
  heroPhoto?: string;
  secondPhoto?: string;
  phone: string;
  whatsapp?: string;
  links?: { name: string; url: string }[];
  mapUrl?: string;
  map?: { coords: string; zoom?: number; pin?: boolean } | null;
  colors: { accent: string; background: string; text: string };
  languages: ('ru' | 'kz' | 'en')[];
  form: 'server' | 'whatsapp';
  domain?: string;
  indexing: boolean;
  demo?: boolean;
  yandexMetrikaId?: string;
  googleAnalyticsId?: string;
}

export interface Texts {
  seoTitle: string;
  seoDescription: string;
  title: string;
  lead: string;
  facts?: { big: string; text: string }[];
  promo?: string;
  services: { name: string; price: string; desc?: string }[];
  steps?: { title: string; text: string }[];
  works?: { photo: string; title: string; details?: string }[];
  reviews?: { name: string; text: string; source?: string; url?: string }[];
  faq?: { q: string; a: string }[];
  address: string;
  hours?: string;
  /** Свои надписи вместо стандартных из src/lib/ui.ts, например { order: 'Вызвать замерщика' } */
  ui?: Partial<import('./lib/ui').Ui>;
}
