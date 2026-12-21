import fs from 'node:fs';
import path from 'node:path';

const types = path.resolve('dist/types');
for (const name of [
  'foundations/canonical/master-tokens/generated/color-resolver.d.mts',
  'foundations/canonical/output/contrast-review/results.json',
  'foundations/interaction-contrast.json',
]) {
  const target = path.join(types, name);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(path.join('src', name), target);
}

// Consumers have neither our paths mapping nor our TypeScript source extensions.
for (const file of fs.readdirSync(types, { recursive: true })) {
  if (!file.endsWith('.d.ts')) continue;
  const output = path.join(types, file);
  const dir = path.dirname(output);
  const text = fs.readFileSync(output, 'utf8')
    .replace(/^import ['"][^'"]+\.css['"];\r?\n/gm, '')
    .replace(/(\bfrom\s+|\bimport\()(['"])([@.][^'"]+)\2/g, (match, prefix, quote, spec) => {
      if (!/^(?:@|\.\.?)\//.test(spec) || /\.(json|mjs|js)$/.test(spec)) return match;
      const base = (spec.startsWith('@/') ? path.join(types, spec.slice(2)) : path.resolve(dir, spec))
        .replace(/\.tsx?$/, '');
      const entry = fs.existsSync(base + '.d.ts') ? base : path.join(base, 'index');
      if (!fs.existsSync(entry + '.d.ts')) throw Error('Missing declaration for ' + spec + ' in ' + file);
      const relative = path.relative(dir, entry).split(path.sep).join('/');
      return prefix + quote + (relative.startsWith('.') ? '' : './') + relative + '.js' + quote;
    });
  fs.writeFileSync(output, text);
}

// Preserve the standalone sidebar stylesheet and its existing cascade order.
const sidebar = fs.readFileSync('src/styles/sidebar.css', 'utf8')
  .replace(/@import "([^"]+)";/g, (_, file) => fs.readFileSync(path.resolve('src/styles', file), 'utf8'));
fs.writeFileSync('dist/sidebar.css', sidebar);
