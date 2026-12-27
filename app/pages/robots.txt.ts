import type { APIRoute } from 'astro';
import { isIndexingCheck } from '~/constants/common/indexing';

export const GET: APIRoute = ({ site }) => {
  const rules = ['User-agent: *', 'Allow: /'];
  if (isIndexingCheck) {
    rules.push(`Sitemap: ${new URL('/sitemap.xml', site)}`);
  }
  return new Response(rules.join('\n') + '\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
