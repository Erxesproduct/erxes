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
const defaultDescription = 'Тавтай морил үр минь · Жирэмсний тэмдэглэл, дурсамжийн ном, зургийн карт, Plandy Planner';
const site = process.env.TMUM_SITE_URL ?? 'https://tmum-store.vercel.app';

const routes = [
  ['/index', 'Дурсамж бүр үнэ цэнтэй', defaultDescription],
  ['/products', 'Бүх бүтээгдэхүүн', defaultDescription],
  ['/checkout', 'Таны сагс', 'Тавтай морил үр минь-ийн сагс, хүргэлт, төлбөр'],
  ['/wishlist', 'Хадгалсан бараа', 'Таны хадгалсан тоглоомууд'],
  ['/404', 'Хуудас олдсонгүй', defaultDescription],
  ...data.products.map((item) => [`/products/${item.id}`, item.name, item.description.replace(/\s+/g, ' ').slice(0, 155) || item.name,
    item.images.length ? `/art/${item.id}.webp` : undefined]),
];

await mkdir(resolve(outdir, 'products'), { recursive: true });
for (const [path, title, description, photo = '/art/hero.webp'] of routes) {
  const canonical = path === '/index' ? '/' : path;
  const html = base.replaceAll('__TITLE__', () => escape(title + ' · Тавтай морил үр минь'))
    .replaceAll('__DESCRIPTION__', () => escape(description))
    .replaceAll('__CANONICAL__', () => escape(site + canonical))
    .replaceAll('__SHARE_IMAGE__', () => escape(site + photo));
  await writeFile(resolve(outdir, `.${path}.html`), html);
}

const indexed = routes.map(([path]) => path === '/index' ? '/' : path)
  .filter((path) => !['/404', '/checkout', '/wishlist'].includes(path));
await writeFile(resolve(outdir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${indexed.map((path) => `<url><loc>${escape(site + path)}</loc></url>`).join('')}</urlset>\n`);
await writeFile(resolve(outdir, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`);

if (process.argv.includes('--serve')) {
  const server = await context(options);
  const { host, port } = await server.serve({ servedir: outdir, host: '127.0.0.1', port: 4197, fallback: resolve(outdir, 'index.html') });
  process.stdout.write(`Тавтай морил үр минь at http://${host}:${port}\n`);
}
