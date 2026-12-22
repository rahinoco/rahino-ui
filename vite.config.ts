import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

const root = path.dirname(fileURLToPath(import.meta.url));

// Keep the distributed cascade independent of Rollup's entry and shared chunk order.
const styleOrder = [
  'components/Tooltip/Tooltip.css',
  'components/SpotlightGradient/SpotlightGradient.css',
  'components/ChartSpotlight/ChartSpotlight.css',
  'components/Card/Card.css',
  'components/MetricCard/metric-card.css',
  'charts/charts.css',
  'styles/index.css',
  'components/Chart/Chart.css',
  'components/ActionMenu/ActionMenu.css',
  'components/FilterCard/FilterCard.css',
];
const orderedStyles = new Set(styleOrder.map(file => path.resolve(root, 'src', file)));
const packageEntries = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).exports;
const componentEntries = Object.fromEntries(
  Object.entries<{ types?: string }>(packageEntries)
    .filter(([, entry]) => entry.types?.startsWith('./dist/types/components/'))
    .map(([id, entry]) => [id.slice(2), path.resolve(root, entry.types!.replace('./dist/types/', 'src/').replace('.d.ts', '.ts'))]),
);

function copyFontBuild() {
  return {
    name: 'copy-font-build',
    closeBundle() {
      const fromDir = path.resolve(root, 'src/styles/fonts');
      const toDir = path.resolve(root, 'dist/fonts');
      fs.mkdirSync(toDir, { recursive: true });
      for (const name of fs.readdirSync(fromDir)) {
        if (!name.endsWith('.woff2')) continue;
        fs.copyFileSync(path.join(fromDir, name), path.join(toDir, name));
      }
      fs.copyFileSync(path.resolve(root, 'src/charts/LICENSE-Bklit'), path.resolve(root, 'dist/LICENSE-Bklit'));
      fs.copyFileSync(path.resolve(root, 'src/styles/fonts.css'), path.resolve(root, 'dist/fonts.css'));
    },
  };
}

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'rahino-library-styles',
      enforce: 'pre',
      transform(code, id) {
        if (id.endsWith('/src/index.ts')) {
          return styleOrder.map(file => `import './${file}';`).join('\n') + '\n' + code;
        }
        if (/\/src\/(components|charts)\/.*\.tsx?$/.test(id)) {
          return code.replace(/^import ['"]([^'"]+\.css)['"];?/gm, (line, css) =>
            orderedStyles.has(path.resolve(path.dirname(id), css)) ? '' : line);
        }
      },
    },
    tailwindcss(),
    copyFontBuild(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(root, 'src'),
    },
  },
  build: {
    lib: {
      entry: {
        index: path.resolve(root, 'src/index.ts'),
        ...componentEntries,
        docs: path.resolve(root, 'src/documentation/index.ts'),
        inventory: path.resolve(root, 'src/registry/catalog.ts'),
        foundations: path.resolve(root, 'src/foundations/index.ts'),
        'color-resolver': path.resolve(root, 'src/foundations/canonical/master-tokens/generated/color-resolver.mjs'),
        'charts-v2': path.resolve(root, 'src/charts/index.ts'),
      },
      name: 'RahinoUI',
      formats: ['es'],
      cssFileName: 'styles',
      fileName: (_format, entryName) => `${entryName}.js`,
    },
    rollupOptions: {
      external: /^react(?:-dom)?(?:\/|$)/,
    },
    sourcemap: false,
  },
});
