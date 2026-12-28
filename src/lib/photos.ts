import type { ImageMetadata } from 'astro';
const images = import.meta.glob<ImageMetadata>('@client/photos/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP}', { eager: true, import: 'default' });
const svgs = import.meta.glob<string>('@client/photos/*.svg', { eager: true, import: 'default', query: '?url' });
const byName = <T,>(all: Record<string, T>, name: string) => Object.entries(all).find(([p]) => p.split('/').pop() === name)?.[1];

export function photo(name: string): ImageMetadata {
  const found = byName(images, name);
  if (!found) throw new Error(`Нет фото «${name}» в папке photos.`);
  return found;
}
export const logoUrl = (name: string) => byName(svgs, name) ?? photo(name).src;

/** Раскладывает фото по рядам так, чтобы каждый ряд заполнял ширину без обрезки. */
export function rows<T extends { ratio: number }>(items: T[], target = 2.8): T[][] {
  const best: { cost: number; from: number }[] = [{ cost: 0, from: 0 }];
  for (let end = 1; end <= items.length; end++) {
    best[end] = { cost: Infinity, from: 0 };
    for (let from = 0; from < end; from++) {
      const sum = items.slice(from, end).reduce((s, i) => s + i.ratio, 0);
      const cost = best[from].cost + (sum - target) ** 2;
      if (cost < best[end].cost) best[end] = { cost, from };
    }
  }
  const out: T[][] = [];
  for (let end = items.length; end > 0; end = best[end].from) out.unshift(items.slice(best[end].from, end));
  return out;
}
