import fs from 'node:fs';
import ts from 'typescript';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

const pkg = JSON.parse(fs.readFileSync('package.json'));
const entries = Object.entries(pkg.exports);
const files = entries.flatMap(([,entry]) => entry.types ?? []);
const program = ts.createProgram(files, {
  module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler,
  skipLibCheck: true, resolveJsonModule: true, strict: true
});
const check = program.getTypeChecker();
const api = {};
const sizes = {};
for (const [name, entry] of entries) {
  const bytes = fs.readFileSync(entry.import ?? entry);
  sizes[name] = { bytes: bytes.length, gzip: gzipSync(bytes).length };
  api[name] = [];
  if (!entry.types) continue;
  const source = program.getSourceFile(entry.types);
  assert(source, entry.types);
  const symbol = check.getSymbolAtLocation(source);
  assert(symbol, entry.types);
  api[name] = check.getExportsOfModule(symbol).map(item => {
    const target = item.flags & ts.SymbolFlags.Alias ? check.getAliasedSymbol(item) : item;
    assert(target.declarations?.length, item.name);
    return (target.flags & ts.SymbolFlags.Value ? 'value ' : 'type ') + item.name;
  }).sort();
}
const css = fs.readFileSync('dist/styles.css','utf8');
const tokens = [...new Set(css.match(/--rds-[\w-]+(?=:)/g))].sort();
const snapshot = { api, tokens, sizes };
const file = 'docs/architecture/api-baseline.json';
if (process.argv.includes('--record')) {
  fs.mkdirSync('docs/architecture', { recursive: true });
  fs.writeFileSync(file, JSON.stringify(snapshot, null, 2) + '\n', { flag: 'wx' });
} else {
  const baseline = JSON.parse(fs.readFileSync(file));
  const moved = JSON.parse(fs.readFileSync('docs/architecture/api-migrations.json'));
  for (const [name, path] of Object.entries(moved)) {
    assert(baseline.api['.'].includes(name) && api[path]?.includes(name), 'Invalid migration ' + name);
    assert(!api['.'].includes(name), 'Unexpected root export ' + name);
  }
  for (const [key, names] of Object.entries(baseline.api)) {
    assert(api[key], 'Removed entry ' + key);
    assert.deepEqual(names.filter(n => !api[key].includes(n) && !(key === '.' && moved[n])), [], 'Removed exports in ' + key);
  }
  assert.deepEqual(baseline.tokens.filter(n => !tokens.includes(n)), [], 'Missing CSS variables');
}
for (const name of ['Button', 'Input', 'Select']) {
  assert(api['./' + name.toLowerCase()].includes('value ' + name), name);
}
assert.deepEqual(api['./charts'], api['./charts-v2']);
console.table(sizes);
console.log(api['.'].length, 'root exports,', tokens.length, 'CSS variables');
console.log('Stylesheet SHA256', createHash('sha256').update(css).digest('hex'));
