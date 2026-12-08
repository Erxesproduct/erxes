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

await mkdir(outdir, { recursive: true });
await cp(resolve(root, 'public'), outdir, { recursive: true });
const entry = Object.entries((await build(options)).metafile.outputs)
  .find(([, metadata]) => metadata.entryPoint === 'src/main.tsx');
if (!entry?.[1].cssBundle) throw new Error('Missing storefront entry or stylesheet');

const asset = (path) => '/' + path.slice('dist/'.length);
const template = await readFile(resolve(root, 'index.html'), 'utf8');
await writeFile(resolve(outdir, 'index.html'), template
  .replace('__STYLE__', asset(entry[1].cssBundle))
  .replace('__SCRIPT__', asset(entry[0])));

if (process.argv.includes('--serve')) {
  const server = await context(options);
  const { host, port } = await server.serve({
    servedir: outdir, host: '127.0.0.1', port: 4195, fallback: resolve(outdir, 'index.html'),
  });
  process.stdout.write(`Espresso Mongolia storefront at http://${host}:${port}\n`);
}
