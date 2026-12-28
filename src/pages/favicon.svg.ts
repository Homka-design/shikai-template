import { settings } from '../lib/client';
import { palette } from '../lib/theme';
// Иконка вкладки: первая буква названия на основном цвете.
export const GET = () => {
  const c = palette(settings.colors);
  const letter = [...settings.brand.replace(/[^\p{L}\p{N}]/gu, '')][0]?.toUpperCase() ?? '';
  return new Response(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="8" fill="${c.accent}"/><text x="32" y="46" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="40" fill="${c['on-accent']}">${letter}</text></svg>`, { headers: { 'Content-Type': 'image/svg+xml' } });
};
