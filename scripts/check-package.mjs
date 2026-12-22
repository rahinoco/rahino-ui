import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { build } from 'vite';
import ts from 'typescript';

// Run after build. Exercise the archive without workspace aliases or Tailwind plugins.
fs.mkdirSync('tmp-verify', { recursive: true });
const root = fs.mkdtempSync(path.resolve('tmp-verify/package-'));
try {
  const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  const dest = path.join(root, 'node_modules', pkg.name);
  fs.mkdirSync(dest, { recursive: true });
  const archive = process.argv[2] ? path.resolve(process.argv[2]) : execFileSync(process.execPath, [process.env.npm_execpath, 'pack', '--silent', '--ignore-scripts', '--pack-destination', root], { encoding: 'utf8' }).trim();
  execFileSync('tar', ['-xf', path.resolve(root, archive), '--strip-components', '1', '-C', dest]);
  const packed = JSON.parse(fs.readFileSync(path.join(dest, 'package.json'), 'utf8'));
  assert.equal(packed.name, pkg.name);
  assert.equal(packed.version, pkg.version);
  assert.deepEqual(packed.exports, pkg.exports);
  assert.equal(packed.private, false);
  assert.deepEqual(packed.publishConfig, { access: 'public', registry: 'https://registry.npmjs.org/' });
  assert.deepEqual(packed.repository, pkg.repository);
  fs.writeFileSync(path.join(root, 'package.json'), '{"name":"rds-consumer","type":"module"}');
  fs.writeFileSync(path.join(root, 'tsconfig.json'), '{}');
  const imports = [];
  for (const [key, entry] of Object.entries(pkg.exports)) {
    const id = pkg.name + key.slice(1);
    for (const file of typeof entry === 'string' ? [entry] : Object.values(entry)) {
      assert(fs.existsSync(path.join(dest, file)), file);
    }
    imports.push(typeof entry === 'string' ? "import '" + id + "';" : "export * as api" + imports.length + " from '" + id + "';");
  }
  const input = path.join(root, 'consumer.ts');
  fs.writeFileSync(input, imports.join('\n'));
  const program = ts.createProgram([input], {
    strict: true, noEmit: true, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022,
    moduleResolution: ts.ModuleResolutionKind.Bundler, resolveJsonModule: true, types: ['react','react-dom'],
  });
  const errors = ts.getPreEmitDiagnostics(program);
  if (errors.length) throw Error(ts.formatDiagnostics(errors.slice(0, 15), {
    getCanonicalFileName: s => s, getCurrentDirectory: process.cwd, getNewLine: () => '\n',
  }));
  const result = await build({ root, configFile: false, logLevel: 'error',
    build: { write: false, lib: { entry: input, formats: ['es'] } } });
  const css = [result].flat().flatMap(bundle => bundle.output)
    .filter(x => x.fileName.endsWith('.css')).map(x => x.source).join('');
  for (const selector of ['.rds-button', '.rds-input', 'IRANYekanX', '.flex{']) assert(css.includes(selector), selector);
  assert(!/@(?:source|theme|import)\b/.test(css));
  console.log('PASS: all package exports, strict consumer types, compiled CSS and fonts');
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}
