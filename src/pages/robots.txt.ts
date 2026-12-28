import type { APIRoute } from 'astro';
import { settings } from '../lib/client';
export const GET: APIRoute = ({ site }) =>
  new Response(settings.indexing && !settings.demo ? `User-agent: *\nAllow: /\nSitemap: ${new URL('/sitemap.xml', site)}\n` : 'User-agent: *\nDisallow: /\n');
