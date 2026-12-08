import { build, context } from 'esbuild';
import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { uiRoot } from './prepare-ui.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const outdir = resolve(root, 'dist');
const options = {
  absWorkingDir: root,
  entryPoints: ['src/main.tsx'],
  entryNames: 'assets/[name]-[hash]',
  outdir,
  bundle: true,
  format: 'esm',
  target: 'es2022',
  jsx: 'automatic',
  minify: true,
  metafile: true,
  external: ['/fonts/*'],
  alias: { 'erxes-ui': uiRoot },
  define: { 'process.env.NODE_ENV': '"production"' },
};

const escape = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

await mkdir(outdir, { recursive: true });
await cp(resolve(root, 'public'), outdir, { recursive: true });
const entry = Object.entries((await build(options)).metafile.outputs)
  .find(([, metadata]) => metadata.entryPoint === 'src/main.tsx');
if (!entry?.[1].cssBundle) throw new Error('Missing storefront entry or stylesheet');

const asset = (path) => '/' + path.slice('dist/'.length);
const template = await readFile(resolve(root, 'index.html'), 'utf8');
const base = template.replace('__STYLESHEET__', asset(entry[1].cssBundle)).replace('__SCRIPT__', asset(entry[0]));
const data = JSON.parse(await readFile(resolve(root, 'data/catalog.json'), 'utf8'));
const defaultDescription = 'Setsen Edumall · Монгол хүүхдийн тоглоом, сургалтын хэрэглэгдэхүүн';
const site = process.env.SETSEN_SITE_URL ?? 'https://setsen-edumall.vercel.app';

const routes = [
  ['/index', 'Бяцхан ертөнцөд том нээлтүүд', defaultDescription],
  ['/products', 'Бүх бүтээгдэхүүн', defaultDescription],
  ['/checkout', 'Таны сагс', 'Setsen Edumall-ийн сагс, хүргэлт, төлбөр'],
  ['/wishlist', 'Хадгалсан бараа', 'Таны хадгалсан тоглоомууд'],
  ['/404', 'Хуудас олдсонгүй', defaultDescription],
  ['/articles/songolt-nas', 'Насанд тохирсон тоглоом сонгох', defaultDescription],
  ['/articles/montessori-arga', 'Монтессори тоглоомын ач холбогдол', defaultDescription],
  ['/articles/setgekhui', 'Сэтгэхүй хөгжүүлэх тоглоомууд', defaultDescription],
  ['/articles/mongol-togloom', 'Монгол уламжлалт тоглоомын үнэ цэнэ', defaultDescription],
  ...data.products.map((item) => [`/products/${item.id}`, item.name, item.description.replace(/\s+/g, ' ').slice(0, 155) || item.name]),
];

await mkdir(resolve(outdir, 'products'), { recursive: true });
await mkdir(resolve(outdir, 'articles'), { recursive: true });
for (const [path, title, description] of routes) {
  const canonical = path === '/index' ? '/' : path;
  const html = base.replaceAll('__TITLE__', () => escape(title + ' · Setsen Edumall'))
    .replaceAll('__DESCRIPTION__', () => escape(description))
    .replaceAll('__CANONICAL__', () => escape(site + canonical));
  await writeFile(resolve(outdir, `.${path}.html`), html);
}

const indexed = routes.map(([path]) => path === '/index' ? '/' : path)
  .filter((path) => !['/404', '/checkout', '/wishlist'].includes(path));
await writeFile(resolve(outdir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${indexed.map((path) => `<url><loc>${escape(site + path)}</loc></url>`).join('')}</urlset>\n`);
await writeFile(resolve(outdir, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`);

if (process.argv.includes('--serve')) {
  const server = await context(options);
  const { host, port } = await server.serve({ servedir: outdir, host: '127.0.0.1', port: 4196, fallback: resolve(outdir, 'index.html') });
  process.stdout.write(`Setsen Edumall at http://${host}:${port}\n`);
}
