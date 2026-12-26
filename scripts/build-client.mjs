// Bundles every component and layout client entry (src/**/*.client.ts) into a classic IIFE script under public/js/,
// mirroring the src/ folder layout. Shared code in src/behaviors/ is bundled into each entry that imports it.
// Files are IIFEs (not ES modules) so they still run when the page is opened with file://.
import { build } from 'esbuild';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';

const entryPoints = readdirSync('src', { recursive: true })
    .filter((file) => file.endsWith('.client.ts'))
    .map((file) => join('src', file));

await build({
    entryPoints,
    outbase: 'src',
    outdir: 'public/js',
    bundle: true,
    format: 'iife',
    target: 'es2020',
    logLevel: 'info',
});
