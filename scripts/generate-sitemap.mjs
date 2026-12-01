#!/usr/bin/env node
/**
 * Writes `public/sitemap.xml` and `public/robots.txt` from the site's own
 * content.
 *
 * The site is rendered in the browser, so a crawler only finds a page by
 * following a link to it or by being handed the address. Generating the list
 * from `content/*.json` means it cannot drift: add a service in the content
 * manager and the next build lists its page.
 *
 * Runs as part of `npm run build`.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ORIGIN = 'https://delightvision.in';

const read = (name) =>
  JSON.parse(fs.readFileSync(path.join(root, 'content', name), 'utf8'));

const services = read('services.json');
const packages = read('packages.json');

/* Mirrors the rules in src/sections/Services.tsx: a service with decoration
   designs leads to the Decorations page, one made up of individual services
   gets a page of its own, and anything else opens a dialog with no address. */
const paths = ['/'];

if (services.some((service) => (service.designs ?? []).length > 0)) {
  paths.push('/decorations');
}

for (const service of services) {
  if ((service.subServices ?? []).length > 0) {
    paths.push(`/services/${encodeURIComponent(service.id)}`);
  }
}

for (const pkg of packages) {
  paths.push(`/packages/${encodeURIComponent(pkg.id)}`);
  for (const tier of pkg.priceTiers ?? []) {
    const name = typeof tier.name === 'string' ? tier.name : tier.name?.en;
    if (name) paths.push(`/packages/${encodeURIComponent(pkg.id)}/${encodeURIComponent(name)}`);
  }
}

const unique = [...new Set(paths)];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${unique
  .map(
    (p) =>
      /* No <lastmod>: it is optional, and setting it to the build date
         would claim every page changed today and make the file differ on
         every build. */
      `  <url>\n    <loc>${ORIGIN}${p}</loc>\n  </url>`
  )
  .join('\n')}
</urlset>
`;

const robots = `User-agent: *
Allow: /

Sitemap: ${ORIGIN}/sitemap.xml
`;

const publicDir = path.join(root, 'public');
fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemap, 'utf8');
fs.writeFileSync(path.join(publicDir, 'robots.txt'), robots, 'utf8');

console.log(`sitemap.xml: ${unique.length} pages`);
for (const p of unique) console.log(`   ${p}`);
