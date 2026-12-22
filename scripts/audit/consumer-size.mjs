import { build } from 'vite';
import { gzipSync } from 'node:zlib';
import path from 'node:path';
import assert from 'node:assert/strict';

for (const [entry, name] of Object.entries({
  index: 'Button', button: 'Button', input: 'Input', select: 'Select'
})) {
  const file = path.resolve('dist', entry + '.js').replaceAll('\\', '/');
  const result = await build({
    configFile: false,
    logLevel: 'error',
    plugins: [{
      name: 'consumer-size',
      resolveId(id) { if (id === 'consumer') return id; },
      load(id) {
        if (id === 'consumer') return 'export { ' + name + ' } from ' + JSON.stringify(file);
      },
    }],
    build: {
      write: false,
      minify: 'esbuild',
      rollupOptions: {
        input: 'consumer',
        external: /^react(?:-dom)?(?:\/|$)/,
        preserveEntrySignatures: 'strict',
      },
    },
  });
  const chunks = result.output.filter(item => item.type === 'chunk');
  assert(chunks.some(chunk => chunk.exports.includes(name)));
  const bytes = Buffer.from(chunks.map(chunk => chunk.code).join(''));
  console.log(entry, name, bytes.length, 'JS bytes,', gzipSync(bytes).length, 'gzip bytes');
}
