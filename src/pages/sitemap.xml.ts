import type { APIRoute } from 'astro';
import { langs, pathOf } from '../lib/client';
export const GET: APIRoute = ({ site }) =>
  new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${langs.map((l) => `<url><loc>${new URL(pathOf(l), site)}</loc></url>`).join('')}</urlset>`, { headers: { 'Content-Type': 'application/xml' } });
